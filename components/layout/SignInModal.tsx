"use client";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Lock, Mail, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { loginUser } from "@/actions/auth";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignUp?: () => void;
  onSwitchToForgot?: () => void;
}

const SignInModal: React.FC<SignInModalProps> = ({
  isOpen,
  onClose,
  onSwitchToSignUp,
  onSwitchToForgot,
}) => {

  const [loading, setLoading] = useState(false);
  const router = useRouter(); // 👈 2. Router initialize kar

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const res = await loginUser(formData);
    setLoading(false);

    if (res.success) {
      toast.success("Welcome back to Splendid Rugs!");
      onClose();
      // ✅ 3. REDIRECT LOGIC YAHAN HAI
      if (res.role === "ADMIN") {
        // Agar Admin hai -> Admin Dashboard
        router.push("/admin/dashboard");
      } else {
        // Agar Customer hai -> Home Page (Refresh taaki TopBar update ho jaye)
        window.location.href = "/"; 
      } 
    } else {
      toast.error(res.message);
    }
  };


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
                <div className="text-center mb-10">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-stone-500 uppercase mb-3 block">
                    Welcome Back
                  </span>
                  <h2 className="font-serif text-3xl md:text-4xl text-stone-900">
                    Sign In
                  </h2>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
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

                  <div className="flex justify-end">
                    <button 
                      type="button" 
                      onClick={onSwitchToForgot} // 👈 3. Yahan connect kar diya
                      className="text-[10px] uppercase tracking-wider text-stone-400 hover:text-stone-900 transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    disabled={loading}
                    type="submit"
                    className="w-full bg-stone-900 text-white py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-stone-800 transition-all active:scale-[0.99] flex justify-center items-center gap-2 mt-4"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin w-4 h-4" />
                    ) : (
                      "Sign In"
                    )}
                  </button>
                </form>

                <div className="text-center mt-10 pt-6 border-t border-stone-100">
                  <p className="text-xs text-stone-500 mb-2">New to Splendid Rugs?</p>
                  <button
                    onClick={onSwitchToSignUp}
                    className="text-xs font-bold tracking-widest uppercase text-stone-900 border-b border-stone-900 hover:text-stone-600 hover:border-stone-600 transition-colors pb-0.5"
                  >
                    Create an Account
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default SignInModal;
