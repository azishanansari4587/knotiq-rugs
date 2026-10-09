"use server";

import { db } from "@/lib/db";
import { sendCustomSizeRequestEmail } from "@/lib/mail";

export async function submitCustomRequest(formData: FormData) {
  try {
    const productId = formData.get("productId") as string;
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const width = formData.get("width") as string;
    const length = formData.get("length") as string;
    const unit = formData.get("unit") as string;
    const message = formData.get("message") as string;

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

    // 2. Send Email to Company Admin (info@knotiqrugs.com) via Hostinger SMTP
    await sendCustomSizeRequestEmail({
      productId,
      name,
      email,
      phone,
      width,
      length,
      unit,
      message,
    });

    return { success: true, message: "Request received! We will send a quote soon." };
  } catch (error) {
    console.error("Error submitting custom request:", error);
    return { success: false, message: "Something went wrong." };
  }
}