"use server";

import { db, getTradeDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";
import { sanitizeEmail } from "@/lib/sanitize";
import { sendMail, getSmtpConfig, getEmailLogoAttachment, getEmailLegalFooterHtml } from "@/lib/mail";
import { headers } from "next/headers";
import crypto from "crypto";

export interface SendVerificationCodeResult {
  success: boolean;
  message: string;
}

export interface VerifyCodeResult {
  success: boolean;
  message: string;
  verificationToken?: string;
}

/**
 * Sends a 6-digit cryptographic verification code to an applicant email before submission
 */
export async function sendApplicationVerificationCode(emailInput: string): Promise<SendVerificationCodeResult> {
  try {
    const cleanEmail = sanitizeEmail(emailInput);
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { success: false, message: "Please provide a valid business email address." };
    }

    // Rate limiting: max 5 requests per 15 minutes per IP/email
    let ip = "127.0.0.1";
    try {
      const h = await headers();
      ip = getClientIp(h);
    } catch {
      // Running outside request scope (e.g. tests)
    }
    const rateLimitKey = `trade_otp_req_${ip}_${cleanEmail}`;
    const rateCheck = await checkRateLimit(rateLimitKey, {
      maxRequests: 5,
      windowSeconds: 900,
    });
    if (!rateCheck.success) {
      return {
        success: false,
        message: "Too many verification code requests. Please wait a few minutes before trying again.",
      };
    }

    // Generate secure 6-digit numeric OTP
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const tokenHash = crypto.createHash("sha256").update(otpCode).digest("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    const prisma = getTradeDb() || db;

    // Invalidate existing tokens for this email identifier
    const identifier = `trade_apply_otp_${cleanEmail}`;
    await prisma.verificationToken.deleteMany({
      where: { identifier },
    }).catch(() => {});

    // Save token
    await prisma.verificationToken.create({
      data: {
        identifier,
        token: tokenHash,
        expires: expiresAt,
      },
    });

    // Send Branded Email
    const config = getSmtpConfig();
    await sendMail({
      to: cleanEmail,
      subject: `Your Knotiq Rugs Trade Verification Code: ${otpCode}`,
      html: `
        <!DOCTYPE html>
        <html>
          <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
            <div style="max-width: 580px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
              <div style="text-align: center; margin-bottom: 28px;">
                <h1 style="color: #1c1917; font-size: 22px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">Knotiq Rugs</h1>
                <p style="color: #78716c; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; margin: 4px 0 0;">Haute Loom Atelier • Trade Application</p>
              </div>

              <h2 style="font-size: 17px; color: #1c1917; margin-bottom: 16px; font-weight: normal; text-align: center;">
                Verify Your Business Email
              </h2>

              <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c; text-align: center;">
                Please enter the following 6-digit single-use code in your application wizard to verify <strong>${cleanEmail}</strong>:
              </p>

              <div style="text-align: center; margin: 28px 0;">
                <span style="display: inline-block; font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1c1917; background: #f5f5f4; border: 1px solid #e7e5e4; padding: 14px 28px; border-radius: 4px;">
                  ${otpCode}
                </span>
              </div>

              <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; color: #78716c; text-align: center;">
                This code is valid for 15 minutes. If you did not initiate this request, please disregard this email.
              </p>

              ${getEmailLegalFooterHtml(cleanEmail)}
            </div>
          </body>
        </html>
      `,
    });

    return {
      success: true,
      message: "Verification code sent to your email.",
    };
  } catch (error: any) {
    console.error("❌ Error in sendApplicationVerificationCode:", error);
    return {
      success: false,
      message: "Could not send verification code. Please check your email or contact concierge.",
    };
  }
}

/**
 * Validates the 6-digit code and issues an application verification token
 */
export async function verifyApplicationCode(
  emailInput: string,
  codeInput: string
): Promise<VerifyCodeResult> {
  try {
    const cleanEmail = sanitizeEmail(emailInput);
    const cleanCode = codeInput.trim();

    if (!cleanEmail || cleanCode.length !== 6) {
      return { success: false, message: "Invalid email or verification code format." };
    }

    const tokenHash = crypto.createHash("sha256").update(cleanCode).digest("hex");
    const identifier = `trade_apply_otp_${cleanEmail}`;
    const prisma = getTradeDb() || db;

    const record = await prisma.verificationToken.findFirst({
      where: {
        identifier,
        token: tokenHash,
        expires: { gt: new Date() },
      },
    });

    if (!record) {
      return { success: false, message: "Incorrect or expired verification code. Please request a new code." };
    }

    // Consume the OTP token
    await prisma.verificationToken.delete({
      where: { id: record.id },
    }).catch(() => {});

    // Create a 2-hour single-use verified session token to accompany the final application submit
    const verifiedSessionToken = crypto.randomBytes(32).toString("hex");
    const sessionTokenHash = crypto.createHash("sha256").update(verifiedSessionToken).digest("hex");
    const verifiedIdentifier = `trade_verified_session_${cleanEmail}`;

    await prisma.verificationToken.deleteMany({
      where: { identifier: verifiedIdentifier },
    }).catch(() => {});

    await prisma.verificationToken.create({
      data: {
        identifier: verifiedIdentifier,
        token: sessionTokenHash,
        expires: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
      },
    });

    return {
      success: true,
      message: "Email verified successfully.",
      verificationToken: verifiedSessionToken,
    };
  } catch (error: any) {
    console.error("❌ Error in verifyApplicationCode:", error);
    return { success: false, message: "Could not verify code. Please try again." };
  }
}
