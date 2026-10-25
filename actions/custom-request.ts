"use server";

import { db } from "@/lib/db";
import { sendCustomSizeRequestEmail } from "@/lib/mail";
import { sanitizeEmail, sanitizeText, sanitizePhone, escapeHtml } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function submitCustomRequest(formData: FormData) {
  try {
    const productId = sanitizeText(formData.get("productId") as string, 100);
    const name = sanitizeText(formData.get("name") as string, 100);
    const email = sanitizeEmail(formData.get("email") as string);
    const phone = sanitizePhone(formData.get("phone") as string);
    const width = sanitizeText(formData.get("width") as string, 20);
    const length = sanitizeText(formData.get("length") as string, 20);
    const unit = sanitizeText(formData.get("unit") as string, 10) || "ft";
    const message = sanitizeText(formData.get("message") as string, 2000);

    if (!name || !email || !phone || !width || !length) {
      return { success: false, message: "Please fill in all required dimensions and contact fields." };
    }

    const rateLimit = await checkRateLimit(`custom_request_${email}`, { maxRequests: 5, windowSeconds: 600 });
    if (!rateLimit.success) {
      return { success: false, message: `Too many requests. Please wait ${rateLimit.resetSeconds}s.` };
    }

    // 1. Save to DB
    await db.customRugRequest.create({
      data: {
        productId,
        name,
        email,
        phone,
        width,
        length,
        unit,
        message,
      },
    });

    // 2. Send Email to Company Admin (info@knotiqrugs.com) via Hostinger SMTP with HTML escaped fields
    try {
      await sendCustomSizeRequestEmail({
        productId: escapeHtml(productId),
        name: escapeHtml(name),
        email: escapeHtml(email),
        phone: escapeHtml(phone),
        width: escapeHtml(width),
        length: escapeHtml(length),
        unit: escapeHtml(unit),
        message: escapeHtml(message),
      });
    } catch (mailErr) {
      console.error("Failed to send admin custom size request email:", mailErr);
    }

    return { success: true, message: "Request received! We will send a quote soon." };
  } catch (error) {
    console.error("Error submitting custom request:", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}