"use server";

import { db } from "@/lib/db";
import { compare, hash } from "bcryptjs";
import { randomInt, createHash } from "crypto";
import { headers } from "next/headers";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/lib/mail";
import {
  setSessionCookie,
  clearSessionCookie,
  getCurrentSession,
  invalidateUserSessions,
} from "@/lib/auth-session";
import { sanitizeEmail, sanitizeText } from "@/lib/sanitize";
import {
  checkRateLimit,
  checkLoginRateLimit,
  resetLoginRateLimit,
  getClientIp,
} from "@/lib/rate-limiter";

const BCRYPT_SALT_ROUNDS = 12;
const OTP_EXPIRY_MINUTES = 10;

/**
 * Computes a secure SHA-256 hash of an OTP before storing in the database.
 * Prevents plain-text OTP leaks from database access or dumps.
 */
function hashOtp(otp: string): string {
  return createHash("sha256").update(otp.trim()).digest("hex");
}

// 1. REGISTER USER
export async function registerUser(formData: FormData) {
  const firstName = sanitizeText(formData.get("firstName") as string, 100);
  const lastName = sanitizeText(formData.get("lastName") as string, 100);
  const email = sanitizeEmail(formData.get("email") as string);
  const password = formData.get("password") as string;

  if (!email || !password || !firstName) {
    return { success: false, message: "Please fill in all required fields." };
  }

  // Rate limiting registration by email
  const rateLimit = await checkRateLimit(`register_${email}`, { maxRequests: 5, windowSeconds: 300 });
  if (!rateLimit.success) {
    return { success: false, message: `Too many registration attempts. Please wait ${rateLimit.resetSeconds}s.` };
  }

  // Password strength enforcement
  if (password.length < 8) {
    return { success: false, message: "Password must be at least 8 characters long." };
  }

  // Check if user exists
  const existingUser = await db.user.findUnique({ where: { email } });

  if (existingUser) {
    if (existingUser.emailVerified) {
      return { success: false, message: "User already exists. Please login." };
    } else {
      // Clean up previous unverified attempt
      await db.user.delete({ where: { email } });
    }
  }

  // Hash Password with 12 rounds
  const hashedPassword = await hash(password, BCRYPT_SALT_ROUNDS);

  // Create User (Strictly CUSTOMER role; staff accounts can NEVER be created here)
  await db.user.create({
    data: {
      firstName,
      lastName: lastName || null,
      email,
      password: hashedPassword,
      role: "CUSTOMER",
      sessionVersion: 1,
    },
  });

  // Generate Cryptographically Strong 6-digit OTP using crypto.randomInt
  const otp = randomInt(100000, 1000000).toString();
  const tokenHash = hashOtp(otp);
  const expires = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  // Clean old tokens for this identifier
  await db.verificationToken.deleteMany({
    where: { identifier: email },
  });

  // Save Token Hash (Not plain text)
  await db.verificationToken.create({
    data: { identifier: email, token: tokenHash, expires },
  });

  // Send Email with cleartext OTP
  const mailResult = await sendVerificationEmail(email, otp);
  if (!mailResult.success) {
    console.error("Failed to send verification email:", mailResult.error);
    return {
      success: false,
      message: process.env.NODE_ENV === "production"
        ? "Unable to deliver verification email at this moment. Please try again later."
        : `Verification email failed: ${mailResult.error?.message || "Check SMTP settings."}`,
    };
  }

  return { success: true, message: "Verification code sent to your email." };
}

// 2. VERIFY OTP
export async function verifyOtp(rawEmail: string, rawOtp: string) {
  const email = sanitizeEmail(rawEmail);
  const otp = (rawOtp || "").trim();

  if (!email || !otp) {
    return { success: false, message: "Invalid email or verification code." };
  }

  // Rate limit OTP guesses per email to prevent brute-forcing
  const rateLimit = await checkRateLimit(`otp_verify_${email}`, { maxRequests: 5, windowSeconds: 300 });
  if (!rateLimit.success) {
    return { success: false, message: `Too many incorrect attempts. Please wait ${rateLimit.resetSeconds}s.` };
  }

  const tokenHash = hashOtp(otp);
  const record = await db.verificationToken.findFirst({
    where: { identifier: email, token: tokenHash },
  });

  if (!record) return { success: false, message: "Invalid verification code." };
  if (record.expires < new Date()) {
    await db.verificationToken.delete({ where: { id: record.id } });
    return { success: false, message: "Verification code has expired. Please request a new one." };
  }

  // Single-use: delete immediately
  await db.verificationToken.delete({ where: { id: record.id } });

  // Verify User
  const updatedUser = await db.user.update({
    where: { email },
    data: { emailVerified: new Date() },
  });

  // Automatically authenticate user upon verification
  await setSessionCookie(updatedUser.id, updatedUser.role as "ADMIN" | "CUSTOMER", updatedUser.sessionVersion);

  return { success: true, message: "Account verified and logged in!" };
}

export async function loginUser(formData: FormData): Promise<{
  success: boolean;
  message: string;
  role?: "ADMIN" | "CUSTOMER";
}> {
  const email = sanitizeEmail(formData.get("email") as string);
  const password = formData.get("password") as string;

  if (!email || !password) return { success: false, message: "Missing email or password." };

  const headersList = await headers();
  const ip = getClientIp(headersList);

  // Enterprise Multi-Tier Rate Limiting (IP + Account with progressive delay)
  const rateLimit = await checkLoginRateLimit({ ip, email });
  if (!rateLimit.success) {
    return {
      success: false,
      message: `Too many failed login attempts. Please try again in ${rateLimit.resetSeconds} seconds.`,
    };
  }

  // Apply progressive delay if needed
  if (rateLimit.delayMs && rateLimit.delayMs > 0) {
    await new Promise((r) => setTimeout(r, rateLimit.delayMs));
  }

  try {
    const user = await db.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      return { success: false, message: "Invalid email or password." };
    }

    if (!user.emailVerified) {
      return {
        success: false,
        message: "Email not verified. Please verify your email first.",
      };
    }

    let isValid = false;
    try {
      isValid = await compare(password, user.password);
    } catch (bcryptErr) {
      console.error("Password comparison failed for user:", email, bcryptErr);
      return { success: false, message: "Invalid email or password." };
    }

    if (!isValid) {
      return { success: false, message: "Invalid email or password." };
    }

    // Reset rate limiter on successful authentication
    await resetLoginRateLimit({ ip, email });

    // Set Cryptographically Signed Session Cookie with sessionVersion
    const sessionRole = (user.role as "ADMIN" | "CUSTOMER") || "CUSTOMER";
    await setSessionCookie(user.id, sessionRole, user.sessionVersion || 1);

    return {
      success: true,
      message: "Logged in successfully.",
      role: sessionRole,
    };
  } catch (error: unknown) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("Login Error:", errorStack || errorDetails);
    return {
      success: false,
      message: process.env.NODE_ENV === "production"
        ? "An unexpected error occurred during login. Please try again."
        : `Login error: ${errorDetails}`,
    };
  }
}

// 4. LOGOUT USER (Revokes Token Version)
export async function logoutUser() {
  const session = await getCurrentSession();
  if (session?.userId) {
    await invalidateUserSessions(session.userId);
  }
  await clearSessionCookie();
  return { success: true, message: "Logged out successfully." };
}

// 5. REQUEST RESET (Send Hashed OTP)
export async function forgotPassword(formData: FormData) {
  const email = sanitizeEmail(formData.get("email") as string);
  if (!email) return { success: false, message: "Please provide a valid email." };

  // Rate limit password resets per email
  const rateLimit = await checkRateLimit(`pwd_reset_${email}`, { maxRequests: 3, windowSeconds: 900 });
  if (!rateLimit.success) {
    return { success: false, message: `Please wait ${rateLimit.resetSeconds}s before requesting another reset code.` };
  }

  const user = await db.user.findUnique({ where: { email } });
  // Prevent user enumeration
  if (!user) {
    return { success: true, message: "If an account exists with this email, a reset code has been sent." };
  }

  // Generate Cryptographically Strong 6-digit OTP
  const otp = randomInt(100000, 1000000).toString();
  const tokenHash = hashOtp(otp);
  const expires = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await db.verificationToken.deleteMany({
    where: { identifier: email },
  });

  await db.verificationToken.create({
    data: { identifier: email, token: tokenHash, expires },
  });

  const mailResult = await sendPasswordResetEmail(email, otp);
  if (!mailResult.success) {
    console.error("Failed to send password reset email:", mailResult.error);
    return {
      success: false,
      message: process.env.NODE_ENV === "production"
        ? "Unable to deliver reset email at this moment. Please try again later."
        : `Email delivery failed: ${mailResult.error?.message || "Check SMTP settings."}`,
    };
  }

  return { success: true, message: "Reset code sent to email." };
}

// 6. CONFIRM RESET (Update Password & Invalidate Old Sessions)
export async function resetPassword(formData: FormData) {
  const email = sanitizeEmail(formData.get("email") as string);
  const otp = (formData.get("otp") as string || "").trim();
  const newPassword = formData.get("newPassword") as string;

  if (!email || !otp || !newPassword) {
    return { success: false, message: "All fields are required." };
  }

  if (newPassword.length < 8) {
    return { success: false, message: "New password must be at least 8 characters long." };
  }

  const tokenHash = hashOtp(otp);
  const record = await db.verificationToken.findFirst({
    where: { identifier: email, token: tokenHash },
  });

  if (!record) return { success: false, message: "Invalid or expired reset code." };
  if (record.expires < new Date()) {
    await db.verificationToken.delete({ where: { id: record.id } });
    return { success: false, message: "Reset code has expired." };
  }

  // Single-use: delete immediately
  await db.verificationToken.delete({ where: { id: record.id } });

  // Hash New Password with 12 rounds
  const hashedPassword = await hash(newPassword, BCRYPT_SALT_ROUNDS);

  // Update User and increment sessionVersion to invalidate all existing sessions
  await db.user.update({
    where: { email },
    data: {
      password: hashedPassword,
      sessionVersion: { increment: 1 },
    },
  });

  // Clear existing session cookies
  await clearSessionCookie();

  return { success: true, message: "Password updated successfully! Please sign in with your new password." };
}

// 7. RESEND VERIFICATION OTP (Rate-limited & enumeration-safe)
export async function resendVerificationOtp(rawEmail: string) {
  const email = sanitizeEmail(rawEmail);
  if (!email) return { success: false, message: "Please provide a valid email." };

  const rateLimit = await checkRateLimit(`resend_otp_${email}`, { maxRequests: 3, windowSeconds: 300 });
  if (!rateLimit.success) {
    return { success: false, message: `Please wait ${rateLimit.resetSeconds}s before requesting a new code.` };
  }

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    // Prevent account enumeration
    return { success: true, message: "If an account exists, a new verification code has been sent." };
  }

  if (user.emailVerified) {
    return { success: false, message: "Email is already verified. Please sign in." };
  }

  const otp = randomInt(100000, 1000000).toString();
  const tokenHash = hashOtp(otp);
  const expires = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await db.verificationToken.deleteMany({
    where: { identifier: email },
  });

  await db.verificationToken.create({
    data: { identifier: email, token: tokenHash, expires },
  });

  const mailResult = await sendVerificationEmail(email, otp);
  if (!mailResult.success) {
    console.error("Failed to resend verification email:", mailResult.error);
    return {
      success: false,
      message: process.env.NODE_ENV === "production"
        ? "Unable to deliver verification email at this moment. Please try again later."
        : `Verification email failed: ${mailResult.error?.message || "Check SMTP settings."}`,
    };
  }

  return { success: true, message: "A new 6-digit verification code has been sent to your email." };
}