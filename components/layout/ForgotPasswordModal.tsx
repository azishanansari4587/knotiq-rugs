"use client";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X, Loader2, Mail, Lock, KeyRound, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { forgotPassword, resetPassword } from "@/actions/auth";
import { toast } from "sonner";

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

  // Step 1: Send OTP
  const handleRequestOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const userEmail = formData.get("email") as string;

    const res = await forgotPassword(formData);
    setLoading(false);

    if (res.success) {
      setEmail(userEmail);
      toast.success("Reset code sent to your email.");
      setStep("reset");
    } else {
      toast.error(res.message);
    }
  };

  // Step 2: Reset Password
  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    // Email state se pass kar rahe hain kyunki form mein hidden ho sakta hai
    formData.append("email", email); 

    const res = await resetPassword(formData);
    setLoading(false);

    if (res.success) {
      toast.success("Password reset successful! Please login.");
      onClose();
      onBackToSignIn(); // Login screen par le jao
      setStep("email"); // Reset state
    } else {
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
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white w-full max-w-[480px] shadow-2xl shadow-stone-900/20 pointer-events-auto relative overflow-hidden"
            >
              {/* Top Decor Line */}
              <div className="absolute top-0 left-0 w-full h-1 bg-stone-900" />

              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-5 right-5 text-stone-400 hover:text-stone-900 transition-transform hover:rotate-90 duration-300 p-1 z-20"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-8 md:p-12 relative">
                
                <AnimatePresence mode="wait">
                  {step === "email" ? (
                    // --- STEP 1: EMAIL INPUT ---
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <button
                          onClick={onBackToSignIn}
                          className="text-stone-400 hover:text-stone-900 transition-colors flex items-center gap-1 text-xs uppercase tracking-widest font-bold mb-6"
                        >
                          <ArrowLeft className="w-3 h-3" /> Back to Login
                      </button>

                      <div className="text-center mb-8">
                        <span className="text-[10px] font-bold tracking-[0.2em] text-stone-500 uppercase mb-3 block">
                          Recovery
                        </span>
                        <h2 className="font-serif text-3xl text-stone-900">
                          Forgot Password?
                        </h2>
                        <p className="text-stone-500 text-sm font-light mt-3">
                          Enter your email and we&apos;ll send you a code to reset your password.
                        </p>
                      </div>

                      <form onSubmit={handleRequestOtp} className="space-y-6">
                        <div className="group relative">
                          <Mail className="absolute left-0 top-3 w-4 h-4 text-stone-400 group-focus-within:text-stone-900 transition-colors" />
                          <input
                            name="email"
                            required
                            type="email"
                            placeholder="EMAIL ADDRESS"
                            className="w-full pl-7 border-b border-stone-200 py-3 text-sm placeholder:text-stone-300 focus:outline-none focus:border-stone-900 transition-colors bg-transparent tracking-wide"
                          />
                        </div>

                        <button
                          disabled={loading}
                          type="submit"
                          className="w-full bg-stone-900 text-white py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-stone-800 transition-all active:scale-[0.99] flex justify-center items-center gap-2 mt-4"
                        >
                          {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Send Code"}
                        </button>
                      </form>
                    </motion.div>
                  ) : (
                    // --- STEP 2: OTP & NEW PASSWORD ---
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="text-center mb-8">
                         <button
                          onClick={() => setStep("email")}
                          className="text-stone-400 hover:text-stone-900 transition-colors flex items-center gap-1 text-xs uppercase tracking-widest font-bold mb-6 mx-auto"
                        >
                          <ArrowLeft className="w-3 h-3" /> Change Email
                        </button>

                        <h2 className="font-serif text-3xl text-stone-900">
                          Reset Password
                        </h2>
                        <p className="text-stone-500 text-sm font-light mt-2">
                          Code sent to <span className="font-medium text-stone-900">{email}</span>
                        </p>
                      </div>

                      <form onSubmit={handleResetPassword} className="space-y-6">
                        
                        {/* OTP Input */}
                        <div className="relative">
                          <input
                            name="otp"
                            required
                            type="text"
                            placeholder="0 0 0 0 0 0"
                            maxLength={6}
                            className="w-full border-b-2 border-stone-200 py-3 text-center text-2xl font-serif tracking-[0.5em] text-stone-900 placeholder:text-stone-200 focus:outline-none focus:border-stone-900 transition-colors bg-transparent"
                          />
                          <p className="text-[10px] text-stone-400 text-center mt-2 uppercase tracking-widest">
                            Enter 6-Digit Code
                          </p>
                        </div>

                        {/* New Password */}
                        <div className="group relative mt-6">
                          <Lock className="absolute left-0 top-3 w-4 h-4 text-stone-400 group-focus-within:text-stone-900 transition-colors" />
                          <input
                            name="newPassword"
                            required
                            type="password"
                            placeholder="NEW PASSWORD"
                            className="w-full pl-7 border-b border-stone-200 py-3 text-sm placeholder:text-stone-300 focus:outline-none focus:border-stone-900 transition-colors bg-transparent tracking-wide"
                          />
                        </div>

                        <button
                          disabled={loading}
                          type="submit"
                          className="w-full bg-stone-900 text-white py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-stone-800 transition-all active:scale-[0.99] flex justify-center items-center gap-2 mt-4"
                        >
                          {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Set New Password"}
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