"use server";

import { db } from "@/lib/db";
import { compare, hash } from "bcryptjs";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/lib/mail";
import { cookies } from "next/headers"; // Session set karne ke liye

// 1. REGISTER USER
export async function registerUser(formData: FormData) {
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) return { success: false, message: "Missing fields" };

  // Check if user exists
  const existingUser = await db.user.findUnique({ where: { email } });

  if (existingUser) {
    if (existingUser.emailVerified) {
      return { success: false, message: "User already exists. Please login." };
    } else {
      // User hai par verified nahi hai -> Re-send OTP logic ho sakta hai yahan
      // Abhi ke liye purana delete karke naya bana rahe hain for simplicity
      await db.user.delete({ where: { email } });
    }
  }

  // Hash Password
  const hashedPassword = await hash(password, 10);

  // Create User
  await db.user.create({
    data: {
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: "CUSTOMER",
    },
  });

  // Generate OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  // Save Token
  await db.verificationToken.create({
    data: { identifier: email, token: otp, expires },
  });

  // Send Email
  await sendVerificationEmail(email, otp);

  return { success: true, message: "OTP sent to email" };
}

// 2. VERIFY OTP
export async function verifyOtp(email: string, otp: string) {
  const record = await db.verificationToken.findFirst({
    where: { identifier: email, token: otp },
  });

  if (!record) return { success: false, message: "Invalid OTP" };
  if (record.expires < new Date()) return { success: false, message: "OTP Expired" };

  // Verify User
  await db.user.update({
    where: { email },
    data: { emailVerified: new Date() },
  });

  // Delete Token (Cleanup)
  await db.verificationToken.delete({ where: { id: record.id } });

  return { success: true, message: "Account Verified!" };
}

// 3. LOGIN USER
export async function loginUser(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) return { success: false, message: "Missing fields" };

  try {
    // 1. User dhoondo
    const user = await db.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      return { success: false, message: "Invalid credentials" };
    }

    // 2. CHECK: Kya Email Verified hai? (Crucial Step)
    if (!user.emailVerified) {
      return {
        success: false,
        message: "Email not verified. Please check your inbox or sign up again."
      };
    }

    // 3. Password Check karo
    const isValid = await compare(password, user.password);

    if (!isValid) {
      return { success: false, message: "Invalid credentials" };
    }

    // 4. Create Session (Cookie Set karo)
    // Real app mein yahan JWT token bana ke set karte hain.
    // Abhi ke liye hum User ID aur Role set kar rahe hain taaki login mana jaye.
    const cookieStore = await cookies();

    cookieStore.set("userId", user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 Days
      path: "/",
    });

    cookieStore.set("userRole", user.role, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 Days
      path: "/",
    });

    return { success: true, message: "Logged in successfully!", role: user.role };

  } catch (error) {
    console.error("Login Error:", error);
    return { success: false, message: "Something went wrong" };
  }
}


// 1. REQUEST RESET (Send OTP)
export async function forgotPassword(formData: FormData) {
  const email = formData.get("email") as string;

  const user = await db.user.findUnique({ where: { email } });
  if (!user) return { success: false, message: "No account found with this email." };

  // Generate OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  // Save Token (Existing VerificationToken model use kar rahe hain)
  // Pehle purana token delete karte hain agar koi hai
  await db.verificationToken.deleteMany({
    where: { identifier: email }
  });

  await db.verificationToken.create({
    data: { identifier: email, token: otp, expires },
  });

  await sendPasswordResetEmail(email, otp);

  return { success: true, message: "Reset code sent to email" };
}

// 2. CONFIRM RESET (Update Password)
export async function resetPassword(formData: FormData) {
  const email = formData.get("email") as string;
  const otp = formData.get("otp") as string;
  const newPassword = formData.get("newPassword") as string;

  // Verify OTP
  const record = await db.verificationToken.findFirst({
    where: { identifier: email, token: otp },
  });

  if (!record) return { success: false, message: "Invalid Code" };
  if (record.expires < new Date()) return { success: false, message: "Code Expired" };

  // Hash New Password
  const hashedPassword = await hash(newPassword, 10);

  // Update User
  await db.user.update({
    where: { email },
    data: { password: hashedPassword },
  });

  // Cleanup Token
  await db.verificationToken.delete({ where: { id: record.id } });

  return { success: true, message: "Password updated successfully!" };
}