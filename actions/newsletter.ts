"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function subscribeToNewsletter(formData: FormData) {
  const email = formData.get("email") as string;

  if (!email || !email.includes("@")) {
    return { success: false, message: "Invalid Email" };
  }

  try {
    // 1. Check karo ki banda pehle se subscriber hai ya nahi
    // ✅ Change: 'subscriber' table use kar rahe hain
    const existing = await db.subscriber.findUnique({
      where: { email },
    });

    if (existing) {
      return { success: false, message: "You are already subscribed!" };
    }

    // 2. Database mein save karo
    // ✅ Change: 'subscriber' table mein create kar rahe hain
    await db.subscriber.create({
      data: { email },
    });

    // 3. Resend Audience mein add karo (Optional - Future Marketing ke liye)
    try {
        await resend.contacts.create({
            email: email,
            firstName: "",
            unsubscribed: false,
            audienceId: process.env.RESEND_AUDIENCE_ID || "", // .env check kar lena
        });
    } catch (err) {
        console.log("Resend Contact Error (Optional):", err);
        // Is error se user ko rokna nahi chahiye, process continue rakho
    }

    // 4. Welcome Email bhejo (Coupon ke saath)
    await resend.emails.send({
      from: 'Mahira Rugs <onboarding@resend.dev>', // Production mein 'noreply@mahirarugs.com'
      to: email,
      subject: 'Welcome to the Family! Here is your 10% OFF',
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: serif; color: #1c1917;">
            <div style="padding: 20px; text-align: center;">
                <h1>Welcome to Mahira Rugs</h1>
                <p>Thank you for subscribing to our newsletter.</p>
                
                <div style="background: #f5f5f4; padding: 15px; margin: 20px 0; display: inline-block;">
                    <span style="font-size: 14px; letter-spacing: 2px;">YOUR CODE:</span><br/>
                    <strong style="font-size: 24px;">WELCOME10</strong>
                </div>
                
                <p>Use this code at checkout for 10% off your first order.</p>
            </div>
        </body>
        </html>
      `,
    });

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