// @ts-nocheck
"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { sendNewsletterWelcomeEmail } from "@/lib/mail";
import { requireAdmin } from "@/lib/auth-session";
import { sanitizeEmail, sanitizeText } from "@/lib/sanitize";
import { checkRateLimit } from "@/lib/rate-limiter";

export async function subscribeToNewsletter(formData: FormData) {
  const email = sanitizeEmail(formData.get("email") as string);
  const rawSource = formData.get("source") as string | null;
  const source = rawSource ? sanitizeText(rawSource, 100) : "FOOTER";

  if (!email || !email.includes("@")) {
    return { success: false, message: "Please provide a valid email address." };
  }

  // Rate limiting to prevent spamming newsletter signups
  const rateLimit = await checkRateLimit(`newsletter_${email}`, { maxRequests: 3, windowSeconds: 300 });
  if (!rateLimit.success) {
    return { success: false, message: `Please wait ${rateLimit.resetSeconds}s before trying again.` };
  }

  try {
    // 1. Check if user already subscribed
    const existing = await db.subscriber.findUnique({
      where: { email },
    });

    if (existing) {
      return { success: false, message: "You are already subscribed!" };
    }

    // 2. Save to database
    await db.subscriber.create({
      data: { email, source },
    });

    // 3. Send Welcome Email via Hostinger SMTP
    try {
      await sendNewsletterWelcomeEmail(email);
    } catch (mailErr) {
      console.error("Failed to send welcome newsletter email:", mailErr);
    }

    return { success: true, message: "Subscribed successfully! Check your email." };
  } catch (error) {
    console.error("Newsletter Error:", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

export async function deleteSubscriber(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
    const id = formData.get("id") as string;

    if (id) {
      await db.subscriber.delete({
        where: { id },
      });
      revalidatePath("/admin/subscribers");
    }
  } catch (error: any) {
    console.error("Failed to delete subscriber:", error);
    throw new Error(error?.message || "Failed to delete subscriber");
  }
}

export async function deleteSubscribers(ids: string[]): Promise<{ success: boolean; message?: string }> {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) return { success: false, message: "No subscribers selected" };
    await db.subscriber.deleteMany({
      where: { id: { in: ids } },
    });
    revalidatePath("/admin/subscribers");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete subscribers:", error);
    return { success: false, message: error?.message || "Failed to delete subscribers" };
  }
}