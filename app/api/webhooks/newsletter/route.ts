import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";

/**
 * Validates Svix webhook signatures used by Resend.
 */
function verifySvixSignature(
  rawBody: string,
  headers: Headers,
  secret: string
): boolean {
  try {
    const svixId = headers.get("svix-id");
    const svixTimestamp = headers.get("svix-timestamp");
    const svixSignature = headers.get("svix-signature");

    if (!svixId || !svixTimestamp || !svixSignature) {
      return false;
    }

    // Verify timestamp within 5 minutes
    const now = Math.floor(Date.now() / 1000);
    const ts = parseInt(svixTimestamp, 10);
    if (isNaN(ts) || Math.abs(now - ts) > 300) {
      return false;
    }

    // Remove "whsec_" prefix if present
    const cleanSecret = secret.startsWith("whsec_")
      ? secret.substring(6)
      : secret;
    const secretBuffer = Buffer.from(cleanSecret, "base64");

    const toSign = `${svixId}.${svixTimestamp}.${rawBody}`;
    const hmac = crypto.createHmac("sha256", secretBuffer);
    hmac.update(toSign);
    const expectedSig = hmac.digest("base64");

    // svix-signature may contain multiple comma-separated signatures: "v1,g0hM... v1,kLs..."
    const signatures = svixSignature.split(" ");
    for (const item of signatures) {
      const [version, sig] = item.split(",");
      if (version === "v1" && sig) {
        if (
          crypto.timingSafeEqual(
            Buffer.from(sig, "base64"),
            Buffer.from(expectedSig, "base64")
          )
        ) {
          return true;
        }
      }
    }

    return false;
  } catch (err) {
    console.error("[Newsletter Webhook] Signature verification error:", err);
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;

    if (webhookSecret) {
      const isValid = verifySvixSignature(rawBody, req.headers, webhookSecret);
      if (!isValid) {
        console.warn("[Newsletter Webhook] Invalid webhook signature rejected");
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    } else if (process.env.NODE_ENV === "production") {
      console.warn("[Newsletter Webhook Warning] RESEND_WEBHOOK_SECRET is not configured");
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload.type;
    const data = payload.data || {};
    const emailId = data.email_id;
    const recipients: string[] = Array.isArray(data.to) ? data.to : [data.to].filter(Boolean);
    const primaryRecipient = recipients[0]?.toLowerCase().trim();

    if (!primaryRecipient) {
      return NextResponse.json({ received: true });
    }

    // Find corresponding send record if email_id is known
    const sendRecord = emailId
      ? await db.newsletterSend.findFirst({
          where: { providerMessageId: emailId },
        })
      : null;

    switch (eventType) {
      case "email.delivered": {
        if (sendRecord) {
          await db.$transaction([
            db.newsletterSend.update({
              where: { id: sendRecord.id },
              data: {
                status: "DELIVERED",
                deliveredAt: new Date(),
              },
            }),
            db.newsletterEvent.create({
              data: {
                sendId: sendRecord.id,
                type: "DELIVERED",
                meta: { providerMessageId: emailId },
              },
            }),
          ]);
        }
        break;
      }

      case "email.bounced": {
        const isPermanent = data.bounce?.type === "Permanent" || !data.bounce?.type;
        const bounceMessage = data.bounce?.message || "Email address bounced";

        if (isPermanent) {
          // Add to permanent suppression
          await db.newsletterSuppression.upsert({
            where: { emailNormalized: primaryRecipient },
            update: {
              reason: "BOUNCE_HARD",
              details: bounceMessage,
            },
            create: {
              emailNormalized: primaryRecipient,
              reason: "BOUNCE_HARD",
              details: bounceMessage,
            },
          });

          // Update subscriber record
          await db.subscriber.updateMany({
            where: { email: primaryRecipient },
            data: {
              status: "BOUNCED",
              isActive: false,
            },
          });
        }

        if (sendRecord) {
          await db.$transaction([
            db.newsletterSend.update({
              where: { id: sendRecord.id },
              data: {
                status: "BOUNCED",
                error: bounceMessage,
              },
            }),
            db.newsletterEvent.create({
              data: {
                sendId: sendRecord.id,
                type: "BOUNCE",
                meta: data.bounce || {},
              },
            }),
          ]);
        }
        break;
      }

      case "email.complained": {
        // Spam complaint - immediately suppress
        await db.newsletterSuppression.upsert({
          where: { emailNormalized: primaryRecipient },
          update: {
            reason: "COMPLAINT",
            details: "User reported email as spam/complaint",
          },
          create: {
            emailNormalized: primaryRecipient,
            reason: "COMPLAINT",
            details: "User reported email as spam/complaint",
          },
        });

        await db.subscriber.updateMany({
          where: { email: primaryRecipient },
          data: {
            status: "COMPLAINED",
            isActive: false,
          },
        });

        if (sendRecord) {
          await db.$transaction([
            db.newsletterSend.update({
              where: { id: sendRecord.id },
              data: { status: "COMPLAINED" },
            }),
            db.newsletterEvent.create({
              data: {
                sendId: sendRecord.id,
                type: "COMPLAINT",
                meta: { complainedAt: new Date() },
              },
            }),
          ]);
        }
        break;
      }

      case "email.opened": {
        if (sendRecord) {
          await db.$transaction([
            db.newsletterSend.update({
              where: { id: sendRecord.id },
              data: {
                openCount: { increment: 1 },
                firstOpenAt: sendRecord.firstOpenAt || new Date(),
              },
            }),
            db.newsletterEvent.create({
              data: {
                sendId: sendRecord.id,
                type: "OPEN",
                meta: { source: "provider_webhook" },
              },
            }),
          ]);
        }
        break;
      }

      case "email.clicked": {
        if (sendRecord) {
          await db.$transaction([
            db.newsletterSend.update({
              where: { id: sendRecord.id },
              data: {
                clickCount: { increment: 1 },
              },
            }),
            db.newsletterEvent.create({
              data: {
                sendId: sendRecord.id,
                type: "CLICK",
                url: data.click?.link,
                meta: { source: "provider_webhook" },
              },
            }),
          ]);
        }
        break;
      }

      default:
        // Ignore unrecognized event
        break;
    }

    return NextResponse.json({ success: true, event: eventType });
  } catch (error) {
    console.error("[Newsletter Webhook] Handler error:", error);
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500 }
    );
  }
}

