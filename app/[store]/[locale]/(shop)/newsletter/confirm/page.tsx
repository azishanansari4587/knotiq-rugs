import { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, AlertCircle, ArrowRight, Compass } from "lucide-react";
import { confirmNewsletterAction } from "@/actions/newsletter";
import { generateNewsletterToken } from "@/lib/newsletter/tokens";

interface ConfirmPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}

export const metadata: Metadata = {
  title: "Confirm Newsletter Subscription | Knotiq Rugs",
  robots: { index: false, follow: false },
};

export default async function NewsletterConfirmPage({ params, searchParams }: ConfirmPageProps) {
  const { locale } = await params;
  const { token } = await searchParams;
  const isAr = locale === "ar";

  if (!token) {
    return (
      <div className="bg-[#FAF7F2] min-h-[70vh] flex items-center justify-center px-6 py-20 font-sans">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs p-8 text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 bg-amber-50 text-amber-700 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl text-[#1F1B16]">
            {isAr ? "رابط تأكيد غير صالح" : "Missing Confirmation Link"}
          </h1>
          <p className="text-xs text-[#5F574D] leading-relaxed">
            {isAr
              ? "لم يتم العثور على رمز التحقق المطلوب. يرجى التأكد من الضغط على الرابط الكامل في بريدك الإلكتروني."
              : "No verification token was provided. Please ensure you clicked the full confirmation link in your email."}
          </p>
          <div className="pt-2">
            <Link
              href={`/${locale}/newsletter`}
              className="inline-block bg-[#1B2A41] text-white text-xs font-semibold uppercase tracking-wider py-3 px-6 rounded-xs hover:bg-[#111C2E] transition-colors"
            >
              {isAr ? "الانتقال إلى صفحة النشرة" : "Visit Newsletter Page"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const result = await confirmNewsletterAction(token);

  if (!result.success) {
    return (
      <div className="bg-[#FAF7F2] min-h-[70vh] flex items-center justify-center px-6 py-20 font-sans">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs p-8 text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 bg-rose-50 text-rose-700 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl text-[#1F1B16]">
            {isAr ? "تعذر تأكيد الاشتراك" : "Unable to Confirm Subscription"}
          </h1>
          <p className="text-xs text-[#5F574D] leading-relaxed">
            {result.message}
          </p>
          <div className="pt-2">
            <Link
              href={`/${locale}/newsletter`}
              className="inline-block bg-[#1B2A41] text-white text-xs font-semibold uppercase tracking-wider py-3 px-6 rounded-xs hover:bg-[#111C2E] transition-colors"
            >
              {isAr ? "طلب اشتراك جديد" : "Request a Fresh Invite"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Generate a fresh preferences token so the user can easily tailor topics immediately
  const prefsToken = result.email
    ? generateNewsletterToken(result.email, "PREFS", undefined, 30)
    : "";

  return (
    <div className="bg-[#FAF7F2] min-h-[75vh] flex items-center justify-center px-6 py-24 font-sans">
      <div className="max-w-lg w-full bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs p-8 sm:p-10 text-center space-y-5 shadow-xs">
        <div className="w-14 h-14 bg-[#2C6E49]/10 text-[#2C6E49] rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#A88A4E]">
            {isAr ? "اكتمل تأكيد الاشتراك" : "DOUBLE OPT-IN VERIFIED"}
          </span>
          <h1 className="font-serif text-3xl text-[#1F1B16] font-normal">
            {isAr ? "مرحباً بك في دائرة الأنوال" : "Welcome to the Knotiq Circle"}
          </h1>
        </div>

        <p className="text-xs sm:text-sm text-[#5F574D] leading-relaxed max-w-md mx-auto">
          {isAr ? (
            <>
              تم تأكيد اشتراكك بنجاح لـ <strong>{result.email}</strong>. أرسلنا رسالة ترحيبية خاصة إلى بريدك الإلكتروني تستعرض تاريخ أنوالنا العائلية في بهادوهي.
            </>
          ) : (
            <>
              Your subscription for <strong>{result.email}</strong> has been successfully confirmed. A welcome journal entry introducing our Bhadohi master looms is now waiting in your inbox.
            </>
          )}
        </p>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href={`/${locale}/rugs`}
            className="inline-flex items-center justify-center gap-2 bg-[#1B2A41] text-white text-xs font-semibold uppercase tracking-wider py-3 px-6 rounded-xs hover:bg-[#111C2E] transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{isAr ? "استكشف السجاد" : "Explore Collections"}</span>
          </Link>

          {prefsToken && (
            <Link
              href={`/${locale}/newsletter/preferences?token=${prefsToken}`}
              className="inline-flex items-center justify-center gap-1.5 bg-[#F2ECE2] text-[#1F1B16] text-xs font-medium uppercase tracking-wider py-3 px-5 rounded-xs border border-[#E2D9CB] hover:bg-[#EAE2D5] transition-colors"
            >
              <span>{isAr ? "تخصيص التفضيلات" : "Tailor Preferences"}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

