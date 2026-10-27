"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, KeyRound, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import FormMessage from "@/components/auth/FormMessage";
import CooldownTimer from "@/components/auth/CooldownTimer";
import { forgotPassword } from "@/actions/auth";

export default function ForgotPasswordClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams?.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "error" | "success" | "info"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatusMessage({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    setLoading(true);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      formData.append("email", trimmedEmail);

      const res = await forgotPassword(formData);
      if (res.success) {
        setSubmitted(true);
        setStatusMessage({
          type: "success",
          text: res.message || "If an account exists with this email, a 6-digit reset code has been sent.",
        });
      } else {
        setStatusMessage({ type: "error", text: res.message });
      }
    } catch {
      setStatusMessage({
        type: "error",
        text: "An unexpected error occurred. Please check your internet connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const formData = new FormData();
    formData.append("email", email.trim());
    const res = await forgotPassword(formData);
    if (res.success) {
      setStatusMessage({
        type: "info",
        text: "A new reset code has been dispatched to your email address.",
      });
    } else {
      setStatusMessage({ type: "error", text: res.message });
    }
  };

  return (
    <AuthShell
      title="Forgot Password"
      subtitle={
        submitted
          ? "Check your inbox for your 6-digit verification code"
          : "Enter your registered email address to receive a secure password reset code"
      }
      badge="Account Recovery"
      icon={KeyRound}
      backHref="/login"
      backLabel="Return to Sign In"
      securityNote="Knotiq Atelier will never ask for your password or verification codes via phone or unverified channels."
      footer={
        <div className="space-y-2">
          <p>
            Remember your credentials?{" "}
            <Link
              href="/login"
              className="text-stone-900 font-medium underline underline-offset-4 hover:text-stone-700 transition"
            >
              Sign in
            </Link>
          </p>
        </div>
      }
    >
      {statusMessage && (
        <FormMessage type={statusMessage.type} message={statusMessage.text} />
      )}

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-1.5 text-left">
            <label
              htmlFor="email"
              className="block text-xs font-medium text-stone-700 tracking-wide"
            >
              Email Address <span className="text-stone-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                disabled={loading}
                className="w-full pl-10 pr-4 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200 transition-colors disabled:opacity-50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#11142A] hover:bg-stone-900 text-white text-xs sm:text-sm font-medium tracking-wide uppercase rounded-lg shadow-sm transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending Reset Code...</span>
              </>
            ) : (
              <>
                <span>Send Reset Code</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      ) : (
        <div className="space-y-6 text-center">
          <div className="p-4 bg-stone-100/80 rounded-xl border border-stone-200/80 text-left space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Reset instructions sent</span>
            </div>
            <p className="text-xs text-stone-600 break-all pl-6">
              Code sent to: <span className="font-semibold text-stone-900">{email}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              router.push(`/reset-password?email=${encodeURIComponent(email)}`)
            }
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#11142A] hover:bg-stone-900 text-white text-xs sm:text-sm font-medium tracking-wide uppercase rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <span>Enter Reset Code</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <CooldownTimer onResend={handleResend} />

          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="text-xs text-stone-500 hover:text-stone-800 underline underline-offset-4"
          >
            Need to change your email?
          </button>
        </div>
      )}
    </AuthShell>
  );
}
