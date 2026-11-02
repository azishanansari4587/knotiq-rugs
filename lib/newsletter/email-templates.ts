import {
  NEWSLETTER_BRAND,
  ATELIER_PHYSICAL_ADDRESS,
  CONCIERGE_PHONE,
  SUPPORT_EMAIL,
} from "./constants";
import { SITE_URL } from "@/lib/seo";

interface BaseEmailProps {
  recipientEmail: string;
  unsubscribeUrl: string;
  preferencesUrl: string;
  preheader?: string;
  locale?: string;
}

/**
 * Returns the standardized, CAN-SPAM and GDPR-compliant quiet-luxury footer.
 */
function renderEmailFooter(props: BaseEmailProps): string {
  const isAr = props.locale === "ar";
  const privacyUrl = `${SITE_URL}/${props.locale || "en"}/privacy`;
  const viewInBrowserUrl = props.preferencesUrl;

  if (isAr) {
    return `
      <tr>
        <td style="padding: 32px 24px; border-top: 1px solid ${NEWSLETTER_BRAND.line}; text-align: center; direction: rtl; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; line-height: 1.6; color: ${NEWSLETTER_BRAND.inkMuted};">
          <p style="margin: 0 0 6px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: ${NEWSLETTER_BRAND.ink};">
            كوتيك رغز &bull; أنوال بهادوهي التراثية
          </p>
          <p style="margin: 0 0 10px; color: ${NEWSLETTER_BRAND.inkMuted}; font-size: 11px;">
            ${ATELIER_PHYSICAL_ADDRESS}<br/>
            خدمة كونسيرج دبي: ${CONCIERGE_PHONE} &bull; ${SUPPORT_EMAIL}
          </p>
          <p style="margin: 0 0 12px; font-size: 10px; color: #8A8175;">
            تتلقى هذه الرسالة لأنك قمت بالاشتراك في نشرة كوتيك رغز أو تأكيد اهتمامك بالسجاد اليدوي الفاخر.
          </p>
          <p style="margin: 0;">
            <a href="${props.unsubscribeUrl}" style="color: ${NEWSLETTER_BRAND.ink}; text-decoration: underline; margin-left: 12px;">إلغاء الاشتراك بنقرة واحدة</a>
            <a href="${props.preferencesUrl}" style="color: ${NEWSLETTER_BRAND.ink}; text-decoration: underline; margin-left: 12px;">تعديل التفضيلات</a>
            <a href="${privacyUrl}" style="color: ${NEWSLETTER_BRAND.ink}; text-decoration: underline;">سياسة الخصوصية</a>
          </p>
        </td>
      </tr>
    `;
  }

  return `
    <tr>
      <td style="padding: 32px 24px; border-top: 1px solid ${NEWSLETTER_BRAND.line}; text-align: center; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; line-height: 1.6; color: ${NEWSLETTER_BRAND.inkMuted};">
        <p style="margin: 0 0 6px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: ${NEWSLETTER_BRAND.ink}; font-size: 11px;">
          Knotiq Rugs &bull; Haute Loom Atelier
        </p>
        <p style="margin: 0 0 10px; color: ${NEWSLETTER_BRAND.inkMuted}; font-size: 11px;">
          ${ATELIER_PHYSICAL_ADDRESS}<br/>
          Dubai Concierge & Trade: ${CONCIERGE_PHONE} &bull; ${SUPPORT_EMAIL}
        </p>
        <p style="margin: 0 0 12px; font-size: 10px; color: #8A8175; max-width: 480px; margin-left: auto; margin-right: auto;">
          You received this email because you subscribed to the Knotiq Rugs dispatch or requested craftsmanship journals. You may update your cadence or unsubscribe at any time.
        </p>
        <p style="margin: 0;">
          <a href="${props.unsubscribeUrl}" style="color: ${NEWSLETTER_BRAND.ink}; text-decoration: underline; margin-right: 14px; font-weight: 500;">One-Click Unsubscribe</a>
          <a href="${props.preferencesUrl}" style="color: ${NEWSLETTER_BRAND.ink}; text-decoration: underline; margin-right: 14px; font-weight: 500;">Manage Preferences</a>
          <a href="${privacyUrl}" style="color: ${NEWSLETTER_BRAND.ink}; text-decoration: underline; font-weight: 500;">Privacy Policy</a>
        </p>
      </td>
    </tr>
  `;
}

/**
 * Standard luxury HTML document wrapper with safe table layouts.
 */
function wrapEmailHtml(props: BaseEmailProps, contentHtml: string): string {
  const isAr = props.locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  return `<!DOCTYPE html>
<html lang="${props.locale || "en"}" dir="${dir}" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>Knotiq Rugs</title>
  <style>
    body { margin: 0; padding: 0; background-color: ${NEWSLETTER_BRAND.bg}; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table { border-spacing: 0; border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; max-width: 100%; }
    a { color: ${NEWSLETTER_BRAND.navy}; }
    @media only screen and (max-width: 620px) {
      .container-table { width: 100% !important; padding: 10px !important; }
      .mobile-padding { padding-left: 20px !important; padding-right: 20px !important; }
      .mobile-stack { display: block !important; width: 100% !important; box-sizing: border-box !important; }
      .mobile-center { text-align: center !important; }
      .mobile-h1 { font-size: 26px !important; line-height: 1.25 !important; }
    }
  </style>
</head>
<body style="background-color: ${NEWSLETTER_BRAND.bg}; margin: 0; padding: 24px 10px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${NEWSLETTER_BRAND.ink};">
  ${props.preheader ? `
    <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all; font-size: 1px; line-height: 1px; color: ${NEWSLETTER_BRAND.bg}; opacity: 0;">
      ${props.preheader}
      &#847; &zwnj; &nbsp; &#8199; &shy; &#847; &zwnj; &nbsp; &#8199; &shy; &#847; &zwnj; &nbsp; &#8199; &shy;
    </div>
  ` : ""}
  
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" align="center">
    <tr>
      <td align="center" style="padding: 10px 0;">
        <table role="presentation" class="container-table" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 600px; max-width: 600px; background-color: ${NEWSLETTER_BRAND.surfaceRaised}; border: 1px solid ${NEWSLETTER_BRAND.line}; border-radius: 4px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
          <!-- Brand Header -->
          <tr>
            <td style="padding: 36px 24px 24px; text-align: center; border-bottom: 1px solid ${NEWSLETTER_BRAND.line}; background-color: ${NEWSLETTER_BRAND.surfaceRaised};">
              <a href="${SITE_URL}" style="text-decoration: none; display: inline-block;">
                <span style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 28px; letter-spacing: 4px; text-transform: uppercase; color: ${NEWSLETTER_BRAND.ink}; font-weight: 600; display: block;">
                  KNOTIQ RUGS
                </span>
                <span style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: ${NEWSLETTER_BRAND.gold}; font-weight: 600; display: block; margin-top: 4px;">
                  HAUTE TEXTILE ATELIER &bull; BHADOHI
                </span>
              </a>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td class="mobile-padding" style="padding: 36px 32px 32px; background-color: ${NEWSLETTER_BRAND.surfaceRaised}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
              ${contentHtml}
            </td>
          </tr>

          <!-- Standardized Legal Footer -->
          ${renderEmailFooter(props)}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// =========================================================================
// 1. DOUBLE OPT-IN CONFIRMATION EMAIL
// =========================================================================

export interface ConfirmationEmailProps extends BaseEmailProps {
  confirmUrl: string;
}

export function renderConfirmationEmail(props: ConfirmationEmailProps): { html: string; text: string } {
  const isAr = props.locale === "ar";

  const contentHtml = isAr ? `
    <div style="direction: rtl; text-align: right;">
      <h1 class="mobile-h1" style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 28px; font-weight: 500; color: ${NEWSLETTER_BRAND.ink}; margin: 0 0 16px; line-height: 1.3;">
        تأكيد اشتراكك في ورشة كوتيك رغز
      </h1>
      <p style="font-size: 14px; line-height: 1.7; color: ${NEWSLETTER_BRAND.inkMuted}; margin: 0 0 20px;">
        أهلاً بك. لحماية خصوصيتك وضمان وصول منشوراتنا الحصرية وتحديثات الأنوال مباشرة إليك، يرجى تأكيد عنوان بريدك الإلكتروني بالنقر على الزر أدناه:
      </p>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${props.confirmUrl}" style="display: inline-block; background-color: ${NEWSLETTER_BRAND.navy}; color: #FFFFFF; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; padding: 14px 36px; border-radius: 4px; text-decoration: none; box-shadow: 0 2px 4px rgba(27,42,65,0.2);">
          تأكيد الاشتراك
        </a>
      </div>

      <p style="font-size: 12px; line-height: 1.6; color: #8A8175; margin: 0 0 12px;">
        ينتهي هذا الرابط خلال 7 أيام. إذا لم تقم بطلب هذا الاشتراك بنفسك، يمكنك تجاهل هذه الرسالة بأمان ولن يتم إرسال أي رسائل أخرى.
      </p>
    </div>
  ` : `
    <div>
      <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: ${NEWSLETTER_BRAND.gold}; font-weight: 600; margin: 0 0 8px;">
        SUBSCRIPTION VERIFICATION
      </p>
      <h1 class="mobile-h1" style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 30px; font-weight: 500; color: ${NEWSLETTER_BRAND.ink}; margin: 0 0 18px; line-height: 1.25;">
        Confirm your place at the loom
      </h1>
      <p style="font-size: 15px; line-height: 1.7; color: ${NEWSLETTER_BRAND.inkMuted}; margin: 0 0 22px;">
        Thank you for requesting to join the Knotiq Rugs dispatch. To safeguard your inbox and guarantee that our lookbooks, dye master journals, and seasonal previews reach you safely, please confirm your subscription below:
      </p>

      <div style="text-align: center; margin: 36px 0;">
        <a href="${props.confirmUrl}" style="display: inline-block; background-color: ${NEWSLETTER_BRAND.navy}; color: #FFFFFF; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding: 15px 38px; border-radius: 4px; text-decoration: none; box-shadow: 0 2px 6px rgba(27,42,65,0.2);">
          Confirm Subscription
        </a>
      </div>

      <p style="font-size: 12px; line-height: 1.6; color: #8A8175; margin: 24px 0 0; border-top: 1px solid ${NEWSLETTER_BRAND.line}; padding-top: 16px;">
        This single-use confirmation link remains valid for 7 days. If you did not request this invitation, no further action is required and you will not be added to our distribution list.
      </p>
    </div>
  `;

  const html = wrapEmailHtml(props, contentHtml);
  const text = isAr
    ? `تأكيد اشتراكك في كوتيك رغز:\nيرجى تأكيد اشتراكك عبر الرابط التالي:\n${props.confirmUrl}\n\nينتهي الرابط خلال 7 أيام.`
    : `Confirm your subscription to Knotiq Rugs:\nPlease click the link below to verify your email address:\n${props.confirmUrl}\n\nThis confirmation link expires in 7 days.\nIf you did not request this, you can safely ignore this email.`;

  return { html, text };
}

// =========================================================================
// 2. WELCOME EMAIL (HONEST, EDITORIAL, ZERO FAKE DISCOUNTS)
// =========================================================================

export interface WelcomeEmailProps extends BaseEmailProps {
  subscriberName?: string;
}

export function renderWelcomeEmail(props: WelcomeEmailProps): { html: string; text: string } {
  const isAr = props.locale === "ar";
  const nameGreeting = props.subscriberName ? (isAr ? `مرحباً ${props.subscriberName}،` : `Dear ${props.subscriberName},`) : (isAr ? "مرحباً بك،" : "Welcome,");

  const contentHtml = isAr ? `
    <div style="direction: rtl; text-align: right;">
      <h1 class="mobile-h1" style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 28px; font-weight: 500; color: ${NEWSLETTER_BRAND.ink}; margin: 0 0 16px;">
        أهلاً بك في عالم السجاد اليدوي الأصيل
      </h1>
      <p style="font-size: 14px; line-height: 1.7; color: ${NEWSLETTER_BRAND.inkMuted}; margin: 0 0 16px;">
        ${nameGreeting} يسرنا انضمامك إلى مجتمع كوتيك رغز. من أنوالنا العائلية في بهادوهي، مهد حياكة السجاد في الهند، ننسج كل قطعة يدوياً بعقد فردية وأصباغ طبيعية تدوم لأجيال.
      </p>
      <div style="background-color: ${NEWSLETTER_BRAND.surface}; border: 1px solid ${NEWSLETTER_BRAND.line}; border-radius: 4px; padding: 20px; margin: 24px 0;">
        <h3 style="font-family: 'Cormorant Garamond', serif; font-size: 18px; margin: 0 0 8px; color: ${NEWSLETTER_BRAND.ink};">ماذا ينتظرك في نشرتنا الدورية؟</h3>
        <ul style="margin: 0; padding-right: 20px; font-size: 13px; line-height: 1.7; color: ${NEWSLETTER_BRAND.inkMuted};">
          <li>معاينة مسبقة للمجموعات الجديدة والقطع الفريدة قبل طرحها العام.</li>
          <li>مقالات متخصصة حول اختيار المقاس المثالي والعناية بالسجاد اليدوي.</li>
          <li>قصص حية من ورش النساجين وحرفيي الصباغة وقص الصوف.</li>
        </ul>
      </div>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${SITE_URL}/ar/rugs" style="display: inline-block; background-color: ${NEWSLETTER_BRAND.navy}; color: #FFFFFF; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; padding: 14px 34px; border-radius: 4px; text-decoration: none;">
          استكشف المجموعات الحالية
        </a>
      </div>
    </div>
  ` : `
    <div>
      <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: ${NEWSLETTER_BRAND.gold}; font-weight: 600; margin: 0 0 8px;">
        THE ATELIER DISPATCH
      </p>
      <h1 class="mobile-h1" style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 30px; font-weight: 500; color: ${NEWSLETTER_BRAND.ink}; margin: 0 0 18px; line-height: 1.25;">
        Generations of loom craft, delivered with quiet distinction
      </h1>
      <p style="font-size: 15px; line-height: 1.7; color: ${NEWSLETTER_BRAND.inkMuted}; margin: 0 0 18px;">
        ${nameGreeting} Thank you for confirming your subscription. At Knotiq Rugs, we preserve generational hand-knotting traditions in Bhadohi, India, marrying pure New Zealand wool and fine mulberry silk with architectural restraint.
      </p>
      
      <div style="background-color: ${NEWSLETTER_BRAND.surface}; border: 1px solid ${NEWSLETTER_BRAND.line}; border-radius: 4px; padding: 22px; margin: 26px 0;">
        <h3 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 19px; margin: 0 0 10px; color: ${NEWSLETTER_BRAND.ink}; font-weight: 600;">
          What to expect in your journal dispatches:
        </h3>
        <ul style="margin: 0; padding-left: 20px; font-size: 13.5px; line-height: 1.7; color: ${NEWSLETTER_BRAND.inkMuted};">
          <li style="margin-bottom: 6px;"><strong>Loom Unveilings:</strong> First previews of newly sheared one-of-a-kind carpets before public gallery release.</li>
          <li style="margin-bottom: 6px;"><strong>Architectural Guides:</strong> Practical sizing formulas, lighting considerations, and pile height trade-offs.</li>
          <li><strong>Artisan Profiles:</strong> Behind-the-scenes documentation of master dye pots, loom warping, and hand-washing.</li>
        </ul>
      </div>

      <div style="text-align: center; margin: 34px 0;">
        <a href="${SITE_URL}/rugs" style="display: inline-block; background-color: ${NEWSLETTER_BRAND.navy}; color: #FFFFFF; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding: 15px 36px; border-radius: 4px; text-decoration: none;">
          Explore Current Looms
        </a>
      </div>
    </div>
  `;

  const html = wrapEmailHtml(props, contentHtml);
  const text = isAr
    ? `مرحباً بك في كوتيك رغز.\nيسرنا انضمامك إلى نشرتنا الدورية لاستكشاف أحدث مجموعات السجاد اليدوي ومقالات العناية والتصميم.\n\nاستكشف المجموعات:\n${SITE_URL}/ar/rugs`
    : `Welcome to Knotiq Rugs.\nThank you for subscribing to our atelier dispatch. Explore our handcrafted collections:\n${SITE_URL}/rugs\n\nManage preferences: ${props.preferencesUrl}\nUnsubscribe: ${props.unsubscribeUrl}`;

  return { html, text };
}

// =========================================================================
// 3. SILENT ALREADY SUBSCRIBED NOTIFICATION (ANTI-ENUMERATION)
// =========================================================================

export function renderAlreadySubscribedEmail(props: BaseEmailProps): { html: string; text: string } {
  const contentHtml = `
    <div>
      <h1 class="mobile-h1" style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 26px; font-weight: 500; color: ${NEWSLETTER_BRAND.ink}; margin: 0 0 16px;">
        You are already part of our circle
      </h1>
      <p style="font-size: 14px; line-height: 1.7; color: ${NEWSLETTER_BRAND.inkMuted}; margin: 0 0 18px;">
        We received a request to subscribe <strong>${props.recipientEmail}</strong> to the Knotiq Rugs journal. You are already an active subscriber.
      </p>
      <p style="font-size: 14px; line-height: 1.7; color: ${NEWSLETTER_BRAND.inkMuted}; margin: 0 0 24px;">
        If you wish to adjust the topics you receive, update your email frequency, or temporarily pause dispatches, you may manage your preferences below:
      </p>

      <div style="text-align: center; margin: 30px 0;">
        <a href="${props.preferencesUrl}" style="display: inline-block; background-color: ${NEWSLETTER_BRAND.navy}; color: #FFFFFF; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; padding: 13px 30px; border-radius: 4px; text-decoration: none;">
          Manage Your Preferences
        </a>
      </div>
    </div>
  `;

  const html = wrapEmailHtml(props, contentHtml);
  const text = `You are already subscribed to Knotiq Rugs.\nTo manage your preferences or unsubscribe, please visit:\n${props.preferencesUrl}`;
  return { html, text };
}

// =========================================================================
// 4. CAMPAIGN BROADCAST EMAIL WRAPPER
// =========================================================================

export interface CampaignEmailProps extends BaseEmailProps {
  subject: string;
  bodyHtml: string;
  ctaText?: string;
  ctaUrl?: string;
}

export function renderCampaignEmail(props: CampaignEmailProps): { html: string; text: string } {
  const ctaBlock = props.ctaText && props.ctaUrl ? `
    <div style="text-align: center; margin: 36px 0 24px;">
      <a href="${props.ctaUrl}" style="display: inline-block; background-color: ${NEWSLETTER_BRAND.navy}; color: #FFFFFF; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding: 15px 36px; border-radius: 4px; text-decoration: none;">
        ${props.ctaText}
      </a>
    </div>
  ` : "";

  const contentHtml = `
    <div>
      <div style="font-size: 15px; line-height: 1.75; color: ${NEWSLETTER_BRAND.ink};">
        ${props.bodyHtml}
      </div>
      ${ctaBlock}
    </div>
  `;

  const html = wrapEmailHtml(props, contentHtml);
  const text = props.bodyHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  return { html, text };
}

