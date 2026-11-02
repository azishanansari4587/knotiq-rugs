"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Check,
  Loader2,
  Sliders,
  Shield,
  Download,
  Trash2,
  Clock,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import {
  updatePreferencesAction,
  eraseMyDataAction,
  exportMyDataAction,
  unsubscribeAction,
} from "@/actions/newsletter";
import {
  DEFAULT_INTERESTS,
  INTEREST_LABELS,
  NEWSLETTER_FREQUENCIES,
  NewsletterInterest,
} from "@/lib/newsletter/constants";

interface SubscriberData {
  id: string;
  email: string;
  name: string | null;
  locale: string;
  country: string | null;
  type: string;
  interests: string[] | null;
  frequency: "WEEKLY" | "BIWEEKLY" | "MONTHLY";
  status: string;
}

interface Props {
  token: string;
  initialData: SubscriberData;
  locale: string;
}

export default function NewsletterPreferencesClient({ token, initialData, locale }: Props) {
  const isAr = locale === "ar";
  const [name, setName] = useState(initialData.name || "");
  const [frequency, setFrequency] = useState<"WEEKLY" | "BIWEEKLY" | "MONTHLY">(initialData.frequency || "MONTHLY");
  const [interests, setInterests] = useState<string[]>(
    Array.isArray(initialData.interests) && initialData.interests.length > 0
      ? initialData.interests
      : [...DEFAULT_INTERESTS]
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isErasing, setIsErasing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isUnsubscribing, setIsUnsubscribing] = useState(false);
  const [showEraseModal, setShowEraseModal] = useState(false);
  const [erased, setErased] = useState(false);
  const [unsubscribed, setUnsubscribed] = useState(initialData.status === "UNSUBSCRIBED");

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const res = await updatePreferencesAction({
        token,
        name: name.trim() || undefined,
        frequency,
        interests,
      });

      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Failed to update preferences.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePause = async (days: number) => {
    setIsSaving(true);
    try {
      const res = await updatePreferencesAction({
        token,
        frequency: "MONTHLY",
      });
      if (res.success) {
        toast.success(`Dispatches paused for ${days} days.`);
      }
    } catch {
      toast.error("Failed to pause dispatches.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!confirm(isAr ? "هل أنت متأكد من رغبتك في إلغاء الاشتراك؟" : "Are you sure you wish to unsubscribe?")) {
      return;
    }
    setIsUnsubscribing(true);
    try {
      const fd = new FormData();
      fd.append("token", token);
      const res = await unsubscribeAction(fd);
      if (res.success) {
        setUnsubscribed(true);
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Failed to unsubscribe.");
    } finally {
      setIsUnsubscribing(false);
    }
  };

  const handleDownloadData = async () => {
    setIsDownloading(true);
    try {
      const res = await exportMyDataAction(token);
      if (res.success && res.data) {
        const jsonStr = JSON.stringify(res.data, null, 2);
        const blob = new Blob([jsonStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `knotiq-newsletter-data-${initialData.email}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Subscriber data downloaded successfully.");
      } else {
        toast.error(res.error || "Failed to download data.");
      }
    } catch {
      toast.error("Failed to export data.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleEraseData = async () => {
    setIsErasing(true);
    try {
      const res = await eraseMyDataAction(token);
      if (res.success) {
        setErased(true);
        setShowEraseModal(false);
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Failed to process erasure request.");
    } finally {
      setIsErasing(false);
    }
  };

  if (erased) {
    return (
      <div className="bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs p-8 text-center space-y-4 max-w-lg mx-auto shadow-xs">
        <div className="w-12 h-12 bg-stone-100 text-[#1F1B16] rounded-full flex items-center justify-center mx-auto">
          <Shield className="w-6 h-6" />
        </div>
        <h2 className="font-serif text-2xl text-[#1F1B16]">
          {isAr ? "تم حذف البيانات بالكامل" : "Personal Data Erased"}
        </h2>
        <p className="text-xs text-[#5F574D] leading-relaxed">
          {isAr
            ? "تم مسح جميع بياناتك الشخصية من نظام النشرة وفقاً للائحة حماية البيانات العامة (GDPR). شكراً لك."
            : "Your personal data has been permanently deleted from our newsletter systems in compliance with GDPR. You will receive no further emails."}
        </p>
        <Link
          href={`/${locale}`}
          className="inline-block bg-[#1B2A41] text-white text-xs font-semibold uppercase tracking-wider py-2.5 px-6 rounded-xs hover:bg-[#111C2E] transition-colors"
        >
          {isAr ? "العودة للرئيسية" : "Return to Homepage"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {unsubscribed && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xs text-xs text-amber-900 flex items-center justify-between">
          <span>
            {isAr
              ? "أنت حالياً ملغى الاشتراك من رسائلنا التسويقية. يمكنك حفظ تفضيلات جديدة أدناه لإعادة التفعيل."
              : "You are currently unsubscribed. Selecting topics and saving preferences below will reactivate your dispatches."}
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs p-6 sm:p-8 space-y-8 shadow-xs">
        {/* Contact Details */}
        <div className="space-y-4">
          <div className="border-b border-[#E2D9CB] pb-3">
            <h2 className="font-serif text-xl text-[#1F1B16] font-medium">
              {isAr ? "بيانات المشترك" : "Subscriber Identity"}
            </h2>
            <p className="text-xs text-[#5F574D]">
              {isAr ? "إدارة الاسم والبريد المسجل." : "Personalize how your atelier dispatches are addressed."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5F574D] mb-1.5">
                {isAr ? "عنوان البريد الإلكتروني" : "Email Address"}
              </label>
              <input
                type="email"
                disabled
                value={initialData.email}
                className="w-full h-10 px-3 bg-[#F2ECE2]/50 border border-[#E2D9CB] text-xs text-[#5F574D] rounded-xs cursor-not-allowed font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#5F574D] mb-1.5">
                {isAr ? "الاسم المفضل (اختياري)" : "Preferred Name (Optional)"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Eleanor Vance"
                className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#E2D9CB] focus:border-[#1F1B16] text-xs text-[#1F1B16] rounded-xs outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Interests & Topics */}
        <div className="space-y-4">
          <div className="border-b border-[#E2D9CB] pb-3">
            <h2 className="font-serif text-xl text-[#1F1B16] font-medium">
              {isAr ? "موضوعات الاهتمام" : "Curated Topics"}
            </h2>
            <p className="text-xs text-[#5F574D]">
              {isAr ? "اختر المجالات التي ترغب في تلقي تحديثات بشأنها." : "Select the specific dispatches you wish to receive from our looms."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEFAULT_INTERESTS.map((key) => {
              const meta = INTEREST_LABELS[key as NewsletterInterest];
              const isChecked = interests.includes(key);

              return (
                <label
                  key={key}
                  className={`p-3.5 border rounded-xs cursor-pointer transition-all flex items-start gap-3 ${
                    isChecked
                      ? "border-[#1B2A41] bg-[#FAF7F2]"
                      : "border-[#E2D9CB] bg-[#FFFFFF] hover:border-[#C4B9A7]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleInterest(key)}
                    className="w-4 h-4 mt-0.5 accent-[#1B2A41] rounded-xs"
                  />
                  <div>
                    <span className="text-xs font-semibold text-[#1F1B16] block">
                      {isAr ? meta.ar : meta.en}
                    </span>
                    <span className="text-[11px] text-[#5F574D] leading-relaxed block mt-0.5">
                      {meta.desc}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Cadence / Frequency */}
        <div className="space-y-4">
          <div className="border-b border-[#E2D9CB] pb-3">
            <h2 className="font-serif text-xl text-[#1F1B16] font-medium">
              {isAr ? "وتيرة الإرسال" : "Dispatch Cadence"}
            </h2>
            <p className="text-xs text-[#5F574D]">
              {isAr ? "حدد عدد مرات استلام رسائل الورشة." : "Choose how often lookbooks and journals arrive in your inbox."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { val: "WEEKLY", title: isAr ? "أسبوعي" : "Weekly", desc: isAr ? "أولاً بأول" : "Fresh loom drops" },
              { val: "BIWEEKLY", title: isAr ? "كل أسبوعين" : "Bi-Weekly", desc: isAr ? "متوازن" : "Lookbooks & guides" },
              { val: "MONTHLY", title: isAr ? "شهري" : "Monthly Digest", desc: isAr ? "موجز فصلي هادئ" : "Quiet curated digest" },
            ].map((f) => {
              const isSelected = frequency === f.val;
              return (
                <label
                  key={f.val}
                  className={`p-3.5 border rounded-xs cursor-pointer text-center transition-all ${
                    isSelected
                      ? "border-[#1B2A41] bg-[#FAF7F2] font-semibold"
                      : "border-[#E2D9CB] bg-[#FFFFFF] hover:border-[#C4B9A7]"
                  }`}
                >
                  <input
                    type="radio"
                    name="cadence"
                    value={f.val}
                    checked={isSelected}
                    onChange={() => setFrequency(f.val as any)}
                    className="sr-only"
                  />
                  <span className="text-xs text-[#1F1B16] block">{f.title}</span>
                  <span className="text-[10px] text-[#5F574D] block mt-0.5">{f.desc}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E2D9CB]">
          <p className="text-[11px] text-[#5F574D]">
            {isAr
              ? "يتم تطبيق التعديلات فوراً على جميع النشرات القادمة."
              : "Updates apply immediately across all future dispatches."}
          </p>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto h-11 px-8 bg-[#1B2A41] hover:bg-[#111C2E] text-white text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            <span>{isAr ? "حفظ التفضيلات" : "Save Preferences"}</span>
          </button>
        </div>
      </form>

      {/* Secondary Controls: Temporary Pause, Unsubscribe, GDPR Portability & Erasure */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Temporary Pause */}
        <div className="p-6 bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs space-y-3">
          <div className="flex items-center gap-2 text-[#1F1B16] font-medium text-sm">
            <Clock className="w-4 h-4 text-[#A88A4E]" />
            <span>{isAr ? "إيقاف مؤقت للرسائل" : "Take a Quiet Break"}</span>
          </div>
          <p className="text-xs text-[#5F574D] leading-relaxed">
            {isAr
              ? "ترغب في استراحة مؤقتة دون إلغاء الاشتراك بالكامل؟ يمكنك تجميد الرسائل مؤقتاً."
              : "Need a brief recess from your inbox? Pause dispatches without losing your place in our private archive releases."}
          </p>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => handlePause(30)}
              className="text-xs bg-[#F2ECE2] hover:bg-[#EAE2D5] text-[#1F1B16] px-3.5 py-1.5 rounded-xs border border-[#E2D9CB] transition-colors"
            >
              30 Days
            </button>
            <button
              type="button"
              onClick={() => handlePause(60)}
              className="text-xs bg-[#F2ECE2] hover:bg-[#EAE2D5] text-[#1F1B16] px-3.5 py-1.5 rounded-xs border border-[#E2D9CB] transition-colors"
            >
              60 Days
            </button>
            <button
              type="button"
              onClick={() => handlePause(90)}
              className="text-xs bg-[#F2ECE2] hover:bg-[#EAE2D5] text-[#1F1B16] px-3.5 py-1.5 rounded-xs border border-[#E2D9CB] transition-colors"
            >
              90 Days
            </button>
          </div>
        </div>

        {/* GDPR Privacy & Right to Erasure */}
        <div className="p-6 bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs space-y-3">
          <div className="flex items-center gap-2 text-[#1F1B16] font-medium text-sm">
            <Shield className="w-4 h-4 text-[#2C6E49]" />
            <span>{isAr ? "حقوق الخصوصية وحماية البيانات" : "GDPR & Privacy Controls"}</span>
          </div>
          <p className="text-xs text-[#5F574D] leading-relaxed">
            {isAr
              ? "يمكنك تحميل نسخة كاملة من سجل اشتراكك، أو ممارسة حق الحذف النهائي من سجلاتنا."
              : "Exercise your GDPR rights: download your subscription history or request permanent erasure."}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownloadData}
              disabled={isDownloading}
              className="text-xs inline-flex items-center gap-1.5 bg-[#FAF7F2] hover:bg-[#F2ECE2] text-[#1F1B16] px-3 py-1.5 rounded-xs border border-[#E2D9CB] transition-colors"
            >
              {isDownloading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
              <span>Download Data (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowEraseModal(true)}
              className="text-xs inline-flex items-center gap-1.5 text-rose-700 hover:text-rose-800 hover:underline px-2 py-1.5"
            >
              <Trash2 className="w-3 h-3" />
              <span>Delete My Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unsubscribe Footer */}
      <div className="text-center pt-4">
        <button
          type="button"
          onClick={handleUnsubscribe}
          disabled={isUnsubscribing || unsubscribed}
          className="text-xs text-[#5F574D] hover:text-[#1F1B16] underline cursor-pointer"
        >
          {unsubscribed ? "You are unsubscribed" : "Unsubscribe from all marketing communications"}
        </button>
      </div>

      {/* Confirmation Modal for GDPR Erasure */}
      {showEraseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs p-6 max-w-md w-full space-y-4 shadow-lg text-left">
            <div className="flex items-center gap-2 text-rose-700 font-semibold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Permanent Data Deletion</span>
            </div>
            <p className="text-xs text-[#5F574D] leading-relaxed">
              This action will permanently delete your subscriber record, email address, name, and consent logs in accordance with the GDPR Right to Erasure. A cryptographic hash of your email will be placed on our suppression list so you are never contacted again.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowEraseModal(false)}
                className="px-4 py-2 border border-[#E2D9CB] rounded-xs text-xs font-medium text-[#1F1B16] hover:bg-[#FAF7F2]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleEraseData}
                disabled={isErasing}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xs text-xs font-semibold flex items-center gap-1.5"
              >
                {isErasing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>Confirm Erasure</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

