"use client";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock, Mail, User, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { registerUser, verifyOtp } from "@/actions/auth"; // Import actions
import { toast } from "sonner"; // Assuming you use Sonner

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
  const [email, setEmail] = useState(""); // Email store karna padega OTP ke liye

  // Handle Signup Submit
  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const userEmail = formData.get("email") as string;
    
    const res = await registerUser(formData);
    setLoading(false);

    if (res.success) {
      toast.success("OTP sent to your email!");
      setEmail(userEmail);
      setStep("otp"); // Switch to OTP View
    } else {
      toast.error(res.message);
    }
  };

  // Handle OTP Submit
  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const otp = formData.get("otp") as string;

    const res = await verifyOtp(email, otp);
    setLoading(false);

    if (res.success) {
      toast.success("Account verified successfully!");
      onClose();
      // Yahan automatic login ya switch to sign-in kar sakte ho
      onSwitchToSignIn();
    } else {
      toast.error(res.message);
    }
  };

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
                {/* Progress Dots */}
                <div className="flex justify-center gap-2 mb-8">
                  <div
                    className={`h-1 rounded-full transition-all duration-500 ${
                      step === "signup"
                        ? "w-8 bg-stone-900"
                        : "w-2 bg-stone-200"
                    }`}
                  />
                  <div
                    className={`h-1 rounded-full transition-all duration-500 ${
                      step === "otp" ? "w-8 bg-stone-900" : "w-2 bg-stone-200"
                    }`}
                  />
                </div>

                <AnimatePresence mode="wait">
                  {step === "signup" ? (
                    <motion.div
                      key="signup"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="text-center mb-10">
                        <span className="text-[10px] font-bold tracking-[0.2em] text-stone-500 uppercase mb-3 block">
                          Join the Community
                        </span>
                        <h2 className="font-serif text-3xl md:text-4xl text-stone-900">
                          Create Account
                        </h2>
                      </div>

                      <form onSubmit={handleSignup} className="space-y-6">
                        <div className="grid grid-cols-2 gap-5">
                          <div className="group relative">
                            <User className="absolute left-0 top-3 w-4 h-4 text-stone-400 group-focus-within:text-stone-900 transition-colors" />
                            <input
                              name="firstName"
                              required
                              type="text"
                              placeholder="FIRST NAME"
                              className="w-full pl-7 border-b border-stone-200 py-3 text-sm placeholder:text-stone-300 focus:outline-none focus:border-stone-900 transition-colors bg-transparent uppercase tracking-wide"
                            />
                          </div>
                          <div className="group relative">
                            <input
                              name="lastName"
                              required
                              type="text"
                              placeholder="LAST NAME"
                              className="w-full border-b border-stone-200 py-3 text-sm placeholder:text-stone-300 focus:outline-none focus:border-stone-900 transition-colors bg-transparent uppercase tracking-wide"
                            />
                          </div>
                        </div>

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

                        <div className="group relative">
                          <Lock className="absolute left-0 top-3 w-4 h-4 text-stone-400 group-focus-within:text-stone-900 transition-colors" />
                          <input
                            name="password"
                            required
                            type="password"
                            placeholder="PASSWORD"
                            className="w-full pl-7 border-b border-stone-200 py-3 text-sm placeholder:text-stone-300 focus:outline-none focus:border-stone-900 transition-colors bg-transparent tracking-wide"
                          />
                        </div>

                        <button
                          disabled={loading}
                          type="submit"
                          className="w-full bg-stone-900 text-white py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-stone-800 transition-all active:scale-[0.99] flex justify-center items-center gap-2 mt-4"
                        >
                          {loading ? (
                            <Loader2 className="animate-spin w-4 h-4" />
                          ) : (
                            "Join Splendid"
                          )}
                        </button>
                      </form>
                      <div className="text-center mt-8">
                        <button
                          onClick={onSwitchToSignIn}
                          className="text-xs text-stone-500 hover:text-stone-900 transition-colors border-b border-transparent hover:border-stone-900 pb-0.5"
                        >
                          Already have an account? Sign In
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="otp"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="text-center mb-10">
                        <button
                          onClick={() => setStep("signup")}
                          className="absolute left-0 top-0 text-stone-400 hover:text-stone-900 transition-colors flex items-center gap-1 text-xs uppercase tracking-widest font-bold"
                        >
                          <ArrowLeft className="w-3 h-3" /> Back
                        </button>

                        <span className="text-[10px] font-bold tracking-[0.2em] text-stone-500 uppercase mb-3 block mt-2">
                          Verify Your Identity
                        </span>
                        <h2 className="font-serif text-3xl md:text-4xl text-stone-900">
                          Check Email
                        </h2>
                        <p className="text-stone-500 text-sm font-light mt-4">
                          We&apos;ve sent a secure code to <br />
                          <span className="font-medium text-stone-900">
                            {email}
                          </span>
                        </p>
                      </div>

                      <form onSubmit={handleVerify} className="space-y-8">
                        <div className="relative">
                          <input
                            name="otp"
                            required
                            type="text"
                            placeholder="0 0 0 0 0 0"
                            maxLength={6}
                            className="w-full border-b-2 border-stone-200 py-4 text-center text-3xl font-serif tracking-[0.5em] text-stone-900 placeholder:text-stone-200 focus:outline-none focus:border-stone-900 transition-colors bg-transparent"
                          />
                          <p className="text-[10px] text-stone-400 text-center mt-2 uppercase tracking-widest">
                            Enter 6-Digit Code
                          </p>
                        </div>

                        <button
                          disabled={loading}
                          type="submit"
                          className="w-full bg-stone-900 text-white py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-stone-800 transition-all active:scale-[0.99] flex justify-center items-center gap-2"
                        >
                          {loading ? (
                            <Loader2 className="animate-spin w-4 h-4" />
                          ) : (
                            "Verify & Enter"
                          )}
                        </button>
                      </form>
                      <div className="text-center mt-6">
                        <button className="text-xs text-stone-400 hover:text-stone-900 transition-colors">
                          Didn&apos;t receive code? Resend
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default SignUpModal;
