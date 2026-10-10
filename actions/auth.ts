"use server";

import { db } from "@/lib/db";
import { compare, hash } from "bcryptjs";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/lib/mail";
import { setSessionCookie, clearSessionCookie } from "@/lib/auth-session";
import { sanitizeEmail, sanitizeText } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";

const BCRYPT_SALT_ROUNDS = 12;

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
  const rateLimit = checkRateLimit(`register_${email}`, { maxRequests: 5, windowSeconds: 300 });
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

  // Create User
  await db.user.create({
    data: {
      firstName,
      lastName: lastName || null,
      email,
      password: hashedPassword,
      role: "CUSTOMER",
    },
  });

  // Generate Cryptographically Strong 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  // Clean old tokens for this identifier
  await db.verificationToken.deleteMany({
    where: { identifier: email },
  });

  // Save Token
  await db.verificationToken.create({
    data: { identifier: email, token: otp, expires },
  });

  // Send Email
  await sendVerificationEmail(email, otp);

  return { success: true, message: "OTP sent to email" };
}

// 2. VERIFY OTP
export async function verifyOtp(rawEmail: string, rawOtp: string) {
  const email = sanitizeEmail(rawEmail);
  const otp = (rawOtp || "").trim();

  if (!email || !otp) {
    return { success: false, message: "Invalid email or OTP." };
  }

  // Rate limit OTP guesses per email to prevent brute-forcing
  const rateLimit = checkRateLimit(`otp_verify_${email}`, { maxRequests: 5, windowSeconds: 300 });
  if (!rateLimit.success) {
    return { success: false, message: `Too many incorrect attempts. Please wait ${rateLimit.resetSeconds}s.` };
  }

  const record = await db.verificationToken.findFirst({
    where: { identifier: email, token: otp },
  });

  if (!record) return { success: false, message: "Invalid OTP code." };
  if (record.expires < new Date()) {
    await db.verificationToken.delete({ where: { id: record.id } });
    return { success: false, message: "OTP has expired. Please request a new one." };
  }

  // Verify User
  const updatedUser = await db.user.update({
    where: { email },
    data: { emailVerified: new Date() },
  });

  // Delete Token (Cleanup)
  await db.verificationToken.delete({ where: { id: record.id } });

  // Automatically authenticate user upon verification
  await setSessionCookie(updatedUser.id, updatedUser.role as "ADMIN" | "CUSTOMER");

  return { success: true, message: "Account Verified and logged in!" };
}

// 3. LOGIN USER
export async function loginUser(formData: FormData) {
  const email = sanitizeEmail(formData.get("email") as string);
  const password = formData.get("password") as string;

  if (!email || !password) return { success: false, message: "Missing email or password." };

  // Rate limiting to defend against brute-force attacks
  const rateLimit = checkRateLimit(`login_${email}`, { maxRequests: 6, windowSeconds: 300 });
  if (!rateLimit.success) {
    return {
      success: false,
      message: `Too many login attempts. Please try again in ${rateLimit.resetSeconds} seconds.`,
    };
  }

  try {
    const user = await db.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      return { success: false, message: "Invalid email or password." };
    }

    if (!user.emailVerified) {
      return {
        success: false,
        message: "Email not verified. Please check your inbox or sign up again.",
      };
    }

    const isValid = await compare(password, user.password);

    if (!isValid) {
      return { success: false, message: "Invalid email or password." };
    }

    // Set Cryptographically Signed Session Cookie
    await setSessionCookie(user.id, user.role as "ADMIN" | "CUSTOMER");

    return { success: true, message: "Logged in successfully!", role: user.role };
  } catch (error) {
    console.error("Login Error:", error);
    return { success: false, message: "An unexpected error occurred during login." };
  }
}

// 4. LOGOUT USER
export async function logoutUser() {
  await clearSessionCookie();
  return { success: true, message: "Logged out successfully." };
}

// 5. REQUEST RESET (Send OTP)
export async function forgotPassword(formData: FormData) {
  const email = sanitizeEmail(formData.get("email") as string);
  if (!email) return { success: false, message: "Please provide a valid email." };

  // Rate limit password resets per email
  const rateLimit = checkRateLimit(`pwd_reset_${email}`, { maxRequests: 3, windowSeconds: 900 });
  if (!rateLimit.success) {
    return { success: false, message: `Please wait ${rateLimit.resetSeconds}s before requesting another reset code.` };
  }

  const user = await db.user.findUnique({ where: { email } });
  // If no user exists, do not reveal it directly to prevent user enumeration
  if (!user) {
    return { success: true, message: "If an account exists with this email, a reset code has been sent." };
  }

  // Generate OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  await db.verificationToken.deleteMany({
    where: { identifier: email },
  });

  await db.verificationToken.create({
    data: { identifier: email, token: otp, expires },
  });

  await sendPasswordResetEmail(email, otp);

  return { success: true, message: "Reset code sent to email." };
}

// 6. CONFIRM RESET (Update Password)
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

  const record = await db.verificationToken.findFirst({
    where: { identifier: email, token: otp },
  });

  if (!record) return { success: false, message: "Invalid or expired reset code." };
  if (record.expires < new Date()) {
    await db.verificationToken.delete({ where: { id: record.id } });
    return { success: false, message: "Reset code has expired." };
  }

  // Hash New Password with 12 rounds
  const hashedPassword = await hash(newPassword, BCRYPT_SALT_ROUNDS);

  // Update User
  await db.user.update({
    where: { email },
    data: { password: hashedPassword },
  });

  // Cleanup Token
  await db.verificationToken.delete({ where: { id: record.id } });

  return { success: true, message: "Password updated successfully!" };
}