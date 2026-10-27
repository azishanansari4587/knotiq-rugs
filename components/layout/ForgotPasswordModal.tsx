"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X, Loader2, Mail, ArrowLeft, KeyRound } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { forgotPassword, resetPassword } from "@/actions/auth";
import { toast } from "sonner";
import OtpInput from "@/components/auth/OtpInput";
import PasswordField from "@/components/auth/PasswordField";
import StrengthMeter from "@/components/auth/StrengthMeter";
import FormMessage from "@/components/auth/FormMessage";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToSignIn: () => void;
}

const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  onBackToSignIn,
}) => {
  const [step, setStep] = useState<"email" | "reset">("email");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Step 1: Send OTP
  const handleRequestOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const userEmail = (formData.get("email") as string || "").trim();

    const res = await forgotPassword(formData);
    setLoading(false);

    if (res.success) {
      setEmail(userEmail);
      toast.success("Reset code sent to your email.");
      setStep("reset");
    } else {
      setError(res.message);
      toast.error(res.message);
    }
  };

  // Step 2: Reset Password
  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (otp.length < 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("email", email);
    formData.append("otp", otp);
    formData.append("newPassword", newPassword);

    const res = await resetPassword(formData);
    setLoading(false);

    if (res.success) {
      toast.success("Password reset successful! Please login.");
      onClose();
      onBackToSignIn();
      setStep("email");
      setOtp("");
      setNewPassword("");
    } else {
      setError(res.message);
      toast.error(res.message);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-[9998] transition-all duration-500"
          />

          {/* Modal Content */}
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="bg-[#FAF8F5] border border-stone-200 w-full max-w-[440px] shadow-2xl rounded-2xl pointer-events-auto relative overflow-hidden"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-900 transition p-1.5 z-20 rounded-full hover:bg-stone-200/50"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-6 sm:p-8">
                {error && (
                  <div className="mb-4">
                    <FormMessage type="error" message={error} />
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {step === "email" ? (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -15 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <button
                        type="button"
                        onClick={onBackToSignIn}
                        className="text-stone-500 hover:text-stone-900 transition-colors flex items-center gap-1.5 text-xs font-medium"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
                      </button>

                      <div className="text-center space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-100 rounded-full text-[11px] font-medium uppercase text-stone-700">
                          <KeyRound className="w-3 h-3" />
                          <span>Recovery</span>
                        </div>
                        <h2 className="font-serif text-2xl text-stone-900">
                          Forgot Password?
                        </h2>
                        <p className="text-stone-600 text-xs leading-relaxed max-w-xs mx-auto">
                          Enter your email to receive a secure 6-digit verification code.
                        </p>
                      </div>

                      <form onSubmit={handleRequestOtp} className="space-y-4">
                        <div className="space-y-1 text-left">
                          <label className="block text-xs font-medium text-stone-700">
                            Email Address
                          </label>
                          <div className="relative">
                            <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                            <input
                              name="email"
                              required
                              type="email"
                              inputMode="email"
                              placeholder="name@example.com"
                              className="w-full pl-10 pr-3 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                            />
                          </div>
                        </div>

                        <button
                          disabled={loading}
                          type="submit"
                          className="w-full bg-[#11142A] hover:bg-stone-900 text-white py-3 text-xs font-medium tracking-wide uppercase rounded-lg shadow-sm transition flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="animate-spin w-4 h-4" />
                              <span>Sending Code...</span>
                            </>
                          ) : (
                            "Send Reset Code"
                          )}
                        </button>
                      </form>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 15 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      <button
                        type="button"
                        onClick={() => setStep("email")}
                        className="text-stone-500 hover:text-stone-900 transition-colors flex items-center gap-1.5 text-xs font-medium"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Change Email
                      </button>

                      <div className="text-center space-y-1">
                        <h2 className="font-serif text-2xl text-stone-900">
                          Set New Password
                        </h2>
                        <p className="text-stone-600 text-xs">
                          Code sent to <span className="font-semibold text-stone-900">{email}</span>
                        </p>
                      </div>

                      <form onSubmit={handleResetPassword} className="space-y-4">
                        <div className="space-y-1 text-left">
                          <label className="block text-xs font-medium text-stone-700">
                            6-Digit Verification Code
                          </label>
                          <OtpInput value={otp} onChange={setOtp} disabled={loading} autoFocus />
                        </div>

                        <div className="space-y-1 text-left">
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
                          <StrengthMeter password={newPassword} showRules={false} />
                        </div>

                        <button
                          disabled={loading || otp.length < 6 || newPassword.length < 8}
                          type="submit"
                          className="w-full bg-[#11142A] hover:bg-stone-900 text-white py-3 text-xs font-medium tracking-wide uppercase rounded-lg shadow-sm transition flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="animate-spin w-4 h-4" />
                              <span>Updating...</span>
                            </>
                          ) : (
                            "Confirm New Password"
                          )}
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ForgotPasswordModal;