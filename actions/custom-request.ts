"use server";


import { db } from "@/lib/db";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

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
        productId, name, email, phone, width, length, unit, message
      }
    });

    // 2. Send Email to Admin (Tujhe pata chale ki order aaya hai)
    await resend.emails.send({
      from: 'Mahira Rugs <onboarding@resend.dev>',
      to: 'azishanansari4587@gmail.com', // Tera email
      subject: 'New Custom Size Request!',
      html: `
        <h2>Custom Request for Product ID: ${productId}</h2>
        <p><strong>Customer:</strong> ${name} (${email})</p>
        <p><strong>Size Requested:</strong> ${width} x ${length} ${unit}</p>
        <p><strong>Note:</strong> ${message}</p>
      `
    });

    return { success: true, message: "Request received! We will send a quote soon." };

  } catch (error) {
    console.error(error);
    return { success: false, message: "Something went wrong." };
  }
}