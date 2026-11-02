import { Metadata } from "next";
import Link from "next/link";
import { Sliders, Mail, AlertCircle, ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { verifyNewsletterToken, generateNewsletterToken } from "@/lib/newsletter/tokens";
import { getNewsletterProvider } from "@/lib/newsletter/provider";
import { SENDER_NAME, SENDER_EMAIL } from "@/lib/newsletter/constants";
import { SITE_URL } from "@/lib/seo";
import NewsletterPreferencesClient from "@/components/newsletter/NewsletterPreferencesClient";

interface PreferencesPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}

export const metadata: Metadata = {
  title: "Newsletter Preferences & Privacy Controls | Knotiq Rugs",
  robots: { index: false, follow: false },
};

export default async function NewsletterPreferencesPage({ params, searchParams }: PreferencesPageProps) {
  const { locale } = await params;
  const { token } = await searchParams;
  const isAr = locale === "ar";

  let subscriber = null;
  let tokenValid = false;

  if (token) {
    const verified = verifyNewsletterToken(token, "PREFS");
    if (verified.valid && verified.payload) {
      tokenValid = true;
      subscriber = await db.subscriber.findUnique({
        where: { email: verified.payload.email },
        select: {
          id: true,
          email: true,
          name: true,
          locale: true,
          country: true,
          type: true,
          interests: true,
          frequency: true,
          status: true,
        },
      });
    }
  }

  // Handle case where token is missing or expired
  if (!tokenValid || !subscriber) {
    return (
      <div className="bg-[#FAF7F2] min-h-[75vh] flex items-center justify-center px-6 py-24 font-sans">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs p-8 text-center space-y-5 shadow-xs">
          <div className="w-12 h-12 bg-[#F2ECE2] text-[#1B2A41] rounded-full flex items-center justify-center mx-auto">
            <Sliders className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-serif text-2xl text-[#1F1B16] font-normal">
              {isAr ? "مركز تفضيلات النشرة" : "Newsletter Preference Center"}
            </h1>
            <p className="text-xs text-[#5F574D] leading-relaxed">
              {isAr
                ? "لأسباب أمنية وحماية خصوصيتك، يتطلب تعديل التفضيلات رابطاً آمناً وخاصاً. يرجى الضغط على رابط التفضيلات الموجود في أسفل أي رسالة بريد استلمتها منا."
                : "To protect your privacy without requiring a password, your preference center is accessed via a private, signed link found in the footer of any Knotiq Rugs dispatch."}
            </p>
          </div>

          <div className="p-4 bg-[#FAF7F2] border border-[#E2D9CB] rounded-xs text-xs text-[#5F574D] text-left space-y-2">
            <div className="font-medium text-[#1F1B16] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#A88A4E]" />
              <span>Where to find your link:</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Open any newsletter or lookbook from Knotiq Rugs, scroll to the footer, and click <strong>"Manage Preferences"</strong> or <strong>"Unsubscribe"</strong>.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B2A41] hover:underline uppercase tracking-wider"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isAr ? "العودة إلى المتجر" : "Return to Knotiq Rugs"}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] min-h-screen py-20 px-6 font-sans text-[#1F1B16]">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2 pb-2">
          <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-[#A88A4E]">
            {isAr ? "تخصيص النشرة البريدية" : "ATELIER DISPATCH CONTROLS"}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1F1B16] font-normal">
            {isAr ? "تفضيلاتك والخصوصية" : "Your Subscription Preferences"}
          </h1>
          <p className="text-xs sm:text-sm text-[#5F574D] max-w-md mx-auto">
            {isAr
              ? "تحكم في الموضوعات التي تتلقاها وتكرار وصول الرسائل إلى صندوق بريدك."
              : "Tailor your topics, set your dispatch frequency, or exercise your data privacy rights."}
          </p>
        </div>

        <NewsletterPreferencesClient
          token={token!}
          initialData={{
            ...subscriber,
            interests: (subscriber.interests as string[]) || null,
          }}
          locale={locale}
        />
      </div>
    </div>
  );
}

