"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, CheckCircle2, ArrowRight, Loader2, ShieldCheck, Edit3 } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import FormMessage from "@/components/auth/FormMessage";
import OtpInput from "@/components/auth/OtpInput";
import CooldownTimer from "@/components/auth/CooldownTimer";
import { verifyOtp, resendVerificationOtp } from "@/actions/auth";
import { getSafeRedirectUrl } from "@/lib/auth-redirect";

export default function VerifyEmailClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = (searchParams?.get("email") || "").trim();
  const redirectTarget = getSafeRedirectUrl(searchParams?.get("redirect"), "/profile");

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "error" | "success" | "info"; text: string } | null>(null);
  const [verified, setVerified] = useState(false);

  const triggerVerification = useCallback(
    async (codeToVerify: string) => {
      if (!email) {
        setStatusMessage({
          type: "error",
          text: "Missing email address. Please return to registration.",
        });
        return;
      }

      if (codeToVerify.length !== 6) {
        setStatusMessage({
          type: "error",
          text: "Please enter the complete 6-digit code sent to your email.",
        });
        return;
      }

      setLoading(true);
      setStatusMessage(null);

      try {
        const res = await verifyOtp(email, codeToVerify);
        if (res.success) {
          setVerified(true);
          setStatusMessage({
            type: "success",
            text: "Email verified successfully! Taking you to your atelier account...",
          });
          setTimeout(() => {
            router.push(redirectTarget);
            router.refresh();
          }, 1200);
        } else {
          setStatusMessage({ type: "error", text: res.message });
        }
      } catch {
        setStatusMessage({
          type: "error",
          text: "Failed to verify code. Please check your network connection and try again.",
        });
      } finally {
        setLoading(false);
      }
    },
    [email, redirectTarget, router]
  );

  // Auto-submit when user completes all 6 digits
  useEffect(() => {
    if (otp.length === 6 && !loading && !verified && email) {
      triggerVerification(otp);
    }
  }, [otp, loading, verified, email, triggerVerification]);

  const handleManualSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    triggerVerification(otp);
  };

  const handleResend = async () => {
    if (!email) {
      setStatusMessage({ type: "error", text: "No email address specified." });
      return;
    }
    const res = await resendVerificationOtp(email);
    if (res.success) {
      setStatusMessage({
        type: "info",
        text: res.message || "A fresh 6-digit code has been emailed to you.",
      });
    } else {
      setStatusMessage({ type: "error", text: res.message });
    }
  };

  return (
    <AuthShell
      title="Verify Your Email"
      subtitle="Enter the 6-digit verification code sent to your inbox to activate your atelier account"
      badge="Atelier Verification"
      icon={ShieldCheck}
      securityNote="Verification codes expire after 10 minutes and can only be used once."
      footer={
        <div className="space-y-2">
          <p>
            Already verified?{" "}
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
      {/* Email pill with edit link */}
      <div className="flex items-center justify-between p-3 bg-stone-100/80 border border-stone-200/80 rounded-xl text-xs text-stone-700">
        <div className="flex items-center gap-2 truncate pr-2">
          <Mail className="w-4 h-4 text-stone-500 shrink-0" />
          <span className="font-medium text-stone-900 truncate">
            {email || "No email provided"}
          </span>
        </div>
        <Link
          href={`/register${email ? `?email=${encodeURIComponent(email)}` : ""}`}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-600 hover:text-stone-900 underline underline-offset-2 shrink-0"
        >
          <Edit3 className="w-3 h-3" />
          <span>Edit</span>
        </Link>
      </div>

      {statusMessage && (
        <FormMessage type={statusMessage.type} message={statusMessage.text} />
      )}

      {verified ? (
        <div className="py-6 text-center space-y-3">
          <div className="w-12 h-12 mx-auto bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <p className="text-xs text-stone-600">Redirecting to your account dashboard...</p>
        </div>
      ) : (
        <form onSubmit={handleManualSubmit} className="space-y-6" noValidate>
          <div className="space-y-2 text-center">
            <label className="block text-xs font-medium text-stone-700 tracking-wide">
              6-Digit Security Code
            </label>

            <OtpInput
              value={otp}
              onChange={setOtp}
              disabled={loading}
              hasError={statusMessage?.type === "error"}
            />
          </div>

          <button
            type="submit"
            disabled={loading || otp.length < 6}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#11142A] hover:bg-stone-900 text-white text-xs sm:text-sm font-medium tracking-wide uppercase rounded-lg shadow-sm transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Code...</span>
              </>
            ) : (
              <>
                <span>Verify &amp; Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-2">
            <CooldownTimer onResend={handleResend} disabled={loading} />
          </div>
        </form>
      )}
    </AuthShell>
  );
}
