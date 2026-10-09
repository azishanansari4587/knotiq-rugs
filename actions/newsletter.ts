"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { sendNewsletterWelcomeEmail } from "@/lib/mail";

export async function subscribeToNewsletter(formData: FormData) {
  const email = formData.get("email") as string;

  if (!email || !email.includes("@")) {
    return { success: false, message: "Invalid Email" };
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
      data: { email },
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
    return { success: false, message: "Something went wrong" };
  }
}

export async function deleteSubscriber(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;

  if (id) {
    await db.subscriber.delete({
      where: { id },
    });
    revalidatePath("/admin/subscribers");
  }
}