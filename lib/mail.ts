import { Resend } from 'resend';

// 👇 Ye line add kar debug karne ke liye
console.log("🔑 API Key Status:", process.env.RESEND_API_KEY ? "Loaded ✅" : "Missing ❌");


const resend = new Resend(process.env.RESEND_API_KEY);

interface EmailParams {
    userEmail: string;
    userName: string;
}

export async function sendAutoReplyEmail({ userEmail, userName }: EmailParams) {
    try {
        const { data, error } = await resend.emails.send({
          // NAYA (Testing ke liye)
          from: 'Mahira Rugs <onboarding@resend.dev>',
            // from: 'Mahira Rugs <noreply@mahirarugs.com>',
            to: [userEmail],
            subject: 'Thank you for contacting Mahira Rugs',
            html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Thank You - Mahira Rugs</title>
          </head>
          <body style="margin: 0; padding: 0; font-family: 'Georgia', serif; background-color: #fafaf9;">
            <table role="presentation" style="width: 100%; border-collapse: collapse;">
              <tr>
                <td align="center" style="padding: 40px 0;">
                  <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    
                    <!-- Header -->
                    <tr>
                      <td style="padding: 40px 40px 30px 40px; text-align: center; border-bottom: 1px solid #e7e5e4;">
                        <h1 style="margin: 0; font-size: 28px; font-weight: 400; color: #1c1917; letter-spacing: 0.5px;">
                          Mahira Rugs
                        </h1>
                      </td>
                    </tr>
                    
                    <!-- Body -->
                    <tr>
                      <td style="padding: 40px;">
                        <h2 style="margin: 0 0 20px 0; font-size: 22px; font-weight: 400; color: #1c1917;">
                          Thank You for Reaching Out
                        </h2>
                        
                        <p style="margin: 0 0 16px 0; font-size: 16px; line-height: 1.6; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          Dear ${userName},
                        </p>
                        
                        <p style="margin: 0 0 16px 0; font-size: 16px; line-height: 1.6; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          Thank you for contacting Mahira Rugs. We have received your inquiry and appreciate you taking the time to reach out to us.
                        </p>
                        
                        <p style="margin: 0 0 16px 0; font-size: 16px; line-height: 1.6; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          Our team will carefully review your message and get back to you within <strong>24 hours</strong>. We're committed to providing you with the best service and assistance.
                        </p>
                        
                        <p style="margin: 0 0 16px 0; font-size: 16px; line-height: 1.6; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          In the meantime, feel free to explore our collections and discover the perfect pieces for your space.
                        </p>
                        
                        <div style="margin: 30px 0;">
                          <a href="https://mahirarugs.com/collections" style="display: inline-block; padding: 14px 32px; background-color: #1c1917; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                            Browse Collections
                          </a>
                        </div>
                      </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                      <td style="padding: 30px 40px; background-color: #fafaf9; border-top: 1px solid #e7e5e4;">
                        <p style="margin: 0 0 12px 0; font-size: 14px; color: #78716c; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          <strong>Mahira Rugs</strong><br>
                          4501 Spring Valley Rd.<br>
                          Dallas, TX 75244
                        </p>
                        
                        <p style="margin: 12px 0 0 0; font-size: 14px; color: #78716c; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          Phone: <a href="tel:972-585-5703" style="color: #1c1917; text-decoration: none;">972-585-5703</a><br>
                          Monday — Friday, 8am — 6pm CST
                        </p>
                        
                        <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e7e5e4;">
                          <p style="margin: 0; font-size: 12px; color: #a8a29e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                            This is an automated message. Please do not reply to this email.
                          </p>
                        </div>
                      </td>
                    </tr>
                    
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
        });

        if (error) {
            console.error('Error sending auto-reply email:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Failed to send auto-reply email:', error);
        return { success: false, error };
    }
}

// Optional: Send notification to admin
export async function sendAdminNotification(inquiryData: {
    firstName: string;
    lastName: string;
    email: string;
    inquiryType: string;
    message: string;
}) {
    try {
        const { data, error } = await resend.emails.send({
            from: 'Mahira Rugs <noreply@mahirarugs.com>',
            // NAYA (Apna real email daal jahan tujhe notification chahiye)
            to: ['azishanansari4587@gmail.com'],
            // to: ['admin@mahirarugs.com'], // Replace with actual admin email
            subject: `New Contact Inquiry: ${inquiryData.inquiryType}`,
            html: `
        <!DOCTYPE html>
        <html>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px;">
            <h2>New Contact Form Submission</h2>
            <p><strong>From:</strong> ${inquiryData.firstName} ${inquiryData.lastName}</p>
            <p><strong>Email:</strong> ${inquiryData.email}</p>
            <p><strong>Type:</strong> ${inquiryData.inquiryType}</p>
            <p><strong>Message:</strong></p>
            <p style="background: #f5f5f5; padding: 15px; border-left: 3px solid #1c1917;">
              ${inquiryData.message}
            </p>
          </body>
        </html>
      `,
        });

        if (error) {
            console.error('Error sending admin notification:', error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error('Failed to send admin notification:', error);
        return { success: false, error };
    }
}


// ✅ NEW: Verification Email Function
export async function sendVerificationEmail(email: string, token: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'Mahira Rugs <onboarding@resend.dev>', // Testing ke liye yehi rakhna
      to: [email],
      subject: 'Verify your Account - Mahira Rugs',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Verify Account</title>
          </head>
          <body style="margin: 0; padding: 0; font-family: 'Georgia', serif; background-color: #fafaf9;">
            <table role="presentation" style="width: 100%; border-collapse: collapse;">
              <tr>
                <td align="center" style="padding: 40px 0;">
                  <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                    
                    <tr>
                      <td style="padding: 40px 40px 30px 40px; text-align: center; border-bottom: 1px solid #e7e5e4;">
                        <h1 style="margin: 0; font-size: 28px; font-weight: 400; color: #1c1917; letter-spacing: 0.5px;">
                          Mahira Rugs
                        </h1>
                      </td>
                    </tr>
                    
                    <tr>
                      <td style="padding: 40px; text-align: center;">
                        <h2 style="margin: 0 0 20px 0; font-size: 22px; font-weight: 400; color: #1c1917;">
                          Verify Your Email Address
                        </h2>
                        
                        <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          Thank you for joining Mahira Rugs. Please use the verification code below to complete your registration.
                        </p>
                        
                        <div style="margin: 30px 0; padding: 20px; background-color: #f5f5f4; border: 1px dashed #d6d3d1; display: inline-block;">
                          <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1c1917; font-family: monospace;">
                            ${token}
                          </span>
                        </div>
                        
                        <p style="margin: 24px 0 0 0; font-size: 14px; line-height: 1.6; color: #78716c; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          This code will expire in 15 minutes. If you did not request this, please ignore this email.
                        </p>
                      </td>
                    </tr>
                    
                    <tr>
                      <td style="padding: 30px 40px; background-color: #fafaf9; border-top: 1px solid #e7e5e4; text-align: center;">
                        <p style="margin: 0; font-size: 12px; color: #a8a29e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          © ${new Date().getFullYear()} Mahira Rugs. All rights reserved.
                        </p>
                      </td>
                    </tr>
                    
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error("Resend Error:", error);
      return { success: false, error }; // Error return kar rahe hain taaki action handle kar sake
    }

    console.log(`✅ Email sent to ${email}`);
    return { success: true, data };

  } catch (error) {
    console.error("Failed to send verification email:", error);
    return { success: false, error };
  }
}


// lib/mail.ts ke end mein add kar

export async function sendPasswordResetEmail(email: string, token: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'Mahira Rugs <onboarding@resend.dev>', // Testing domain
      to: [email],
      subject: 'Reset Your Password - Mahira Rugs',
      html: `
        <!DOCTYPE html>
        <html>
          <body style="margin: 0; padding: 0; font-family: 'Georgia', serif; background-color: #fafaf9;">
             <div style="padding: 40px; text-align: center; background: white; max-width: 600px; margin: 20px auto;">
                <h1 style="color: #1c1917; font-size: 24px;">Reset Password</h1>
                <p style="color: #57534e; margin-top: 10px;">Use the code below to reset your password.</p>
                
                <div style="margin: 30px 0; padding: 20px; background-color: #f5f5f4; display: inline-block; letter-spacing: 8px; font-weight: bold; font-size: 32px;">
                  ${token}
                </div>
                
                <p style="font-size: 12px; color: #a8a29e;">Expires in 15 minutes.</p>
             </div>
          </body>
        </html>
      `,
    });
    return { success: true, data };
  } catch (error) {
    return { success: false, error };
  }
}
