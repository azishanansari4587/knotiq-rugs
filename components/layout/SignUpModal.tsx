"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Loader2, Mail, User, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { registerUser, verifyOtp, resendVerificationOtp } from "@/actions/auth";
import { toast } from "sonner";
import OtpInput from "@/components/auth/OtpInput";
import PasswordField from "@/components/auth/PasswordField";
import StrengthMeter from "@/components/auth/StrengthMeter";
import FormMessage from "@/components/auth/FormMessage";
import CooldownTimer from "@/components/auth/CooldownTimer";

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignIn: () => void;
}

const SignUpModal: React.FC<SignUpModalProps> = ({
  isOpen,
  onClose,
  onSwitchToSignIn,
}) => {
  const [step, setStep] = useState<"signup" | "otp">("signup");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Handle Signup Submit
  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!firstName.trim()) {
      setError("Please enter your first name.");
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("firstName", firstName.trim());
    formData.append("lastName", lastName.trim());
    formData.append("email", email.trim());
    formData.append("password", password);

    const res = await registerUser(formData);
    setLoading(false);

    if (res.success) {
      toast.success("Verification code sent to your email!");
      setStep("otp");
    } else {
      setError(res.message);
      toast.error(res.message);
    }
  };

  // Handle OTP Submit
  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (otp.length < 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setLoading(true);
    const res = await verifyOtp(email, otp);
    setLoading(false);

    if (res.success) {
      toast.success("Account verified successfully!");
      onClose();
      onSwitchToSignIn();
    } else {
      setError(res.message);
      toast.error(res.message);
    }
  };

  const handleResend = async () => {
    const res = await resendVerificationOtp(email);
    if (res.success) {
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          {/* Backdrop with Blur */}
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
              className="bg-[#FAF8F5] border border-stone-200 w-full max-w-[460px] shadow-2xl rounded-2xl pointer-events-auto relative overflow-hidden"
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
                  {step === "signup" ? (
                    <motion.div
                      key="signup"
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -15 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      <div className="text-center space-y-1.5 mb-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-100 rounded-full text-[11px] font-medium uppercase text-stone-700">
                          <Sparkles className="w-3 h-3 text-stone-800" />
                          <span>Atelier Membership</span>
                        </div>
                        <h2 className="font-serif text-2xl text-stone-900">
                          Create Account
                        </h2>
                      </div>

                      <form onSubmit={handleSignup} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3 text-left">
                          <div className="space-y-1">
                            <label className="block text-xs font-medium text-stone-700">First Name</label>
                            <div className="relative">
                              <User className="absolute left-3 top-3 w-4 h-4 text-stone-400" />
                              <input
                                name="firstName"
                                required
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="Jane"
                                className="w-full pl-9 pr-2.5 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="block text-xs font-medium text-stone-700">Last Name</label>
                            <input
                              name="lastName"
                              type="text"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              placeholder="Doe"
                              className="w-full px-3 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                            />
                          </div>
                        </div>

                        <div className="space-y-1 text-left">
                          <label className="block text-xs font-medium text-stone-700">Email Address</label>
                          <div className="relative">
                            <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                            <input
                              name="email"
                              required
                              type="email"
                              inputMode="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="name@example.com"
                              className="w-full pl-10 pr-3 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                            />
                          </div>
                        </div>

                        <div className="space-y-1 text-left">
                          <PasswordField
                            label="Create Password"
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            autoComplete="new-password"
                            disabled={loading}
                            required
                          />
                          <StrengthMeter password={password} showRules={false} />
                        </div>

                        <button
                          disabled={loading}
                          type="submit"
                          className="w-full bg-[#11142A] hover:bg-stone-900 text-white py-3 text-xs font-medium tracking-wide uppercase rounded-lg shadow-sm transition flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="animate-spin w-4 h-4" />
                              <span>Creating Account...</span>
                            </>
                          ) : (
                            "Join Knotiq Atelier"
                          )}
                        </button>
                      </form>

                      <div className="text-center pt-2">
                        <button
                          type="button"
                          onClick={onSwitchToSignIn}
                          className="text-xs text-stone-600 hover:text-stone-900 underline underline-offset-4"
                        >
                          Already have an account? Sign In
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="otp"
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 15 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      <button
                        type="button"
                        onClick={() => setStep("signup")}
                        className="text-stone-500 hover:text-stone-900 transition-colors flex items-center gap-1.5 text-xs font-medium"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back
                      </button>

                      <div className="text-center space-y-1">
                        <h2 className="font-serif text-2xl text-stone-900">
                          Verify Your Email
                        </h2>
                        <p className="text-stone-600 text-xs">
                          6-digit code sent to <span className="font-semibold text-stone-900">{email}</span>
                        </p>
                      </div>

                      <form onSubmit={handleVerify} className="space-y-4">
                        <div className="space-y-2 text-left">
                          <label className="block text-xs font-medium text-stone-700">
                            6-Digit Security Code
                          </label>
                          <OtpInput value={otp} onChange={setOtp} disabled={loading} autoFocus />
                        </div>

                        <button
                          disabled={loading || otp.length < 6}
                          type="submit"
                          className="w-full bg-[#11142A] hover:bg-stone-900 text-white py-3 text-xs font-medium tracking-wide uppercase rounded-lg shadow-sm transition flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="animate-spin w-4 h-4" />
                              <span>Verifying...</span>
                            </>
                          ) : (
                            "Verify & Activate"
                          )}
                        </button>

                        <div className="pt-1">
                          <CooldownTimer onResend={handleResend} disabled={loading} />
                        </div>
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

export default SignUpModal;
