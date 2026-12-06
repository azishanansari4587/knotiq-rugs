"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, ArrowRight, Loader2, KeyRound } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import FormMessage from "@/components/auth/FormMessage";
import OtpInput from "@/components/auth/OtpInput";
import PasswordField from "@/components/auth/PasswordField";
import StrengthMeter, { evaluatePassword } from "@/components/auth/StrengthMeter";
import CooldownTimer from "@/components/auth/CooldownTimer";
import { resetPassword, forgotPassword } from "@/actions/auth";

export default function ResetPasswordClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams?.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "error" | "success" | "info"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setStatusMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setStatusMessage({ type: "error", text: "Email address is required." });
      return;
    }

    if (otp.length < 6) {
      setStatusMessage({ type: "error", text: "Please enter the full 6-digit verification code sent to your email." });
      return;
    }

    if (newPassword.length < 8) {
      setStatusMessage({ type: "error", text: "New password must be at least 8 characters long." });
      return;
    }

    const { score } = evaluatePassword(newPassword);
    if (score < 2) {
      setStatusMessage({
        type: "error",
        text: "Please choose a stronger password matching the security checklist below.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusMessage({ type: "error", text: "Passwords do not match. Please re-enter." });
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", trimmedEmail);
      formData.append("otp", otp);
      formData.append("newPassword", newPassword);

      const res = await resetPassword(formData);

      if (res.success) {
        // Clear sensitive inputs
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        router.push("/password-reset-success");
      } else {
        setStatusMessage({ type: "error", text: res.message });
      }
    } catch {
      setStatusMessage({
        type: "error",
        text: "An unexpected error occurred while resetting your password. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setStatusMessage({ type: "error", text: "Please enter your email address to receive a new code." });
      return;
    }
    const formData = new FormData();
    formData.append("email", email.trim());
    const res = await forgotPassword(formData);
    if (res.success) {
      setStatusMessage({
        type: "info",
        text: "A new 6-digit verification code has been dispatched to your email address.",
      });
    } else {
      setStatusMessage({ type: "error", text: res.message });
    }
  };

  return (
    <AuthShell
      title="Set New Password"
      subtitle="Enter the 6-digit code sent to your email and select your new password"
      badge="Atelier Security"
      icon={KeyRound}
      backHref="/forgot-password"
      backLabel="Change Recovery Email"
      securityNote="All existing active sessions will be terminated immediately upon successful password change."
      footer={
        <p>
          Remember your existing password?{" "}
          <Link
            href="/login"
            className="text-stone-900 font-medium underline underline-offset-4 hover:text-stone-700 transition"
          >
            Sign in
          </Link>
        </p>
      }
    >
      {statusMessage && (
        <FormMessage type={statusMessage.type} message={statusMessage.text} />
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Email field */}
        <div className="space-y-1.5 text-left">
          <label htmlFor="email" className="block text-xs font-medium text-stone-700 tracking-wide">
            Account Email <span className="text-stone-400">*</span>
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

        {/* 6-box OTP Input */}
        <div className="space-y-2 text-left">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-stone-700 tracking-wide">
              6-Digit Reset Code <span className="text-stone-400">*</span>
            </label>
            <span className="text-[11px] text-stone-500">Valid for 10 minutes</span>
          </div>

          <OtpInput
            value={otp}
            onChange={setOtp}
            disabled={loading}
            hasError={statusMessage?.type === "error" && statusMessage.text.toLowerCase().includes("code")}
          />

          <div className="pt-1">
            <CooldownTimer onResend={handleResend} disabled={loading} />
          </div>
        </div>

        {/* New Password & Strength Meter */}
        <div className="space-y-2">
          <PasswordField
            label="New Password"
            name="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            disabled={loading}
            required
          />
          <StrengthMeter password={newPassword} showRules />
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <PasswordField
            label="Confirm New Password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
            autoComplete="new-password"
            disabled={loading}
            required
            error={
              confirmPassword && newPassword !== confirmPassword
                ? "Passwords do not match."
                : undefined
            }
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#11142A] hover:bg-stone-900 text-white text-xs sm:text-sm font-medium tracking-wide uppercase rounded-lg shadow-sm transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating Password...</span>
            </>
          ) : (
            <>
              <span>Update Password</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
