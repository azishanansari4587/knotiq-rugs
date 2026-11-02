"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, Mail } from "lucide-react";
import { subscribeToNewsletter } from "@/actions/newsletter";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n/context";

interface NewsletterProps {
  source?: string;
  className?: string;
}

export default function Newsletter({
  source = "HOMEPAGE_NEWSLETTER",
  className = "",
}: NewsletterProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [formLoadedAt, setFormLoadedAt] = useState<number>(0);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    setFormLoadedAt(Date.now());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");

    try {
      const formData = new FormData();
      formData.append("email", email);
      if (name) formData.append("name", name);
      formData.append("source", source);
      formData.append("locale", locale);
      formData.append("website_url", honeypot); // honeypot trap
      formData.append("formLoadedAt", String(formLoadedAt));

      const res = await subscribeToNewsletter(formData);

      if (res.success) {
        setStatus("success");
        setSuccessMessage(res.message);
        setEmail("");
        setName("");
        toast.success(res.message);
      } else {
        setStatus("idle");
        toast.error(res.message || "Failed to subscribe. Please try again.");
      }
    } catch {
      setStatus("idle");
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <section className={`relative py-20 lg:py-28 px-6 bg-[#FAF7F2] border-y border-[#E2D9CB] ${className}`}>
      <div className="max-w-3xl mx-auto text-center space-y-6">
        {/* Header Section */}
        <div className="space-y-3">
          <span className="text-[11px] font-sans font-semibold tracking-[0.25em] uppercase text-[#A88A4E]">
            {isAr ? "نشرة ورشة الحياكة" : "The Atelier Dispatch"}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1F1B16] leading-[1.15] font-normal">
            {isAr ? (
              <>
                انضم إلى دائرة <span className="italic font-serif text-[#5F574D]">الأنوال الخاصة</span>
              </>
            ) : (
              <>
                Join our circle of <span className="italic font-serif text-[#5F574D]">curated looms</span>
              </>
            )}
          </h2>
        </div>

        <p className="text-[#5F574D] font-sans text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
          {isAr
            ? "احصل على أولى معاينات القطع المعقودة يدوياً، وكتالوجات التنسيق المعماري، وأدلة الحفاظ على السجاد اليدوي مباشرة إلى صندوق بريدك."
            : "Receive private previews of newly sheared one-of-a-kind carpets, architectural lookbooks, and fiber care journals directly from our Bhadohi loom masters."}
        </p>

        {/* Form Container */}
        <div className="w-full max-w-md mx-auto pt-2">
          <AnimatePresence mode="wait">
            {status === "success" ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="bg-[#FFFFFF] border border-[#E2D9CB] p-6 sm:p-8 w-full flex flex-col items-center justify-center text-center rounded-xs shadow-xs"
              >
                <div className="w-10 h-10 bg-[#2C6E49]/10 rounded-full flex items-center justify-center mb-3">
                  <Check className="w-5 h-5 text-[#2C6E49]" />
                </div>
                <h3 className="font-serif text-xl text-[#1F1B16] font-medium mb-1.5">
                  {isAr ? "تحقق من صندوق الوارد" : "Check Your Inbox"}
                </h3>
                <p className="text-[#5F574D] text-xs font-sans leading-relaxed max-w-sm">
                  {successMessage || (isAr
                    ? "أرسلنا رابط التحقق إلى بريدك الإلكتروني. يرجى تأكيد الاشتراك للانضمام إلى النشرة."
                    : "We have dispatched a confirmation link to your email address. Please click it within 7 days to complete your double opt-in.")}
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="mt-4 text-[10px] font-sans font-semibold uppercase tracking-widest text-[#1B2A41] hover:underline cursor-pointer"
                >
                  {isAr ? "اشتراك ببريد آخر" : "Subscribe Another Address"}
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-3.5 text-left"
              >
                {/* Honeypot hidden input */}
                <div style={{ display: "none", position: "absolute", left: "-9999px" }} aria-hidden="true">
                  <label htmlFor="hp_website_url">Website URL</label>
                  <input
                    id="hp_website_url"
                    type="text"
                    name="website_url"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <label htmlFor="newsletter-email-input" className="sr-only">
                      {isAr ? "عنوان البريد الإلكتروني" : "Email Address"}
                    </label>
                    <input
                      id="newsletter-email-input"
                      type="email"
                      required
                      placeholder={isAr ? "عنوان بريدك الإلكتروني" : "Enter your email address"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#E2D9CB] focus:border-[#1F1B16] text-[#1F1B16] placeholder:text-[#5F574D]/60 text-xs rounded-xs outline-none transition-colors font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="h-11 px-6 bg-[#1B2A41] hover:bg-[#111C2E] text-white text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {status === "loading" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <Mail className="w-3.5 h-3.5" />
                        <span>{isAr ? "تأكيد الاشتراك" : "Subscribe"}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Consent & Microcopy */}
                <p className="text-[11px] text-[#5F574D] leading-relaxed font-sans text-center">
                  {isAr ? (
                    <>
                      بالاشتراك، أنت توافق على استلام منشورات كوتيك رغز وعروض الأنوال الحصرية. يمكنك إلغاء الاشتراك في أي وقت بنقرة واحدة عبر{" "}
                      <Link href="/privacy" className="underline hover:text-[#1F1B16]">
                        سياسة الخصوصية
                      </Link>
                      .
                    </>
                  ) : (
                    <>
                      Yes, send me Knotiq Rugs news, new collections, and design guides. Unsubscribe anytime with 1 click. Read our{" "}
                      <Link href="/privacy" className="underline hover:text-[#1F1B16]">
                        Privacy Policy
                      </Link>
                      .
                    </>
                  )}
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
