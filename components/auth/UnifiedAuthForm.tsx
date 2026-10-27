"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  User,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";
import { loginUser, registerUser, verifyOtp, forgotPassword } from "@/actions/auth";
import { toast } from "sonner";
import PasswordField from "@/components/auth/PasswordField";
import OtpInput from "@/components/auth/OtpInput";
import StrengthMeter, { evaluatePassword } from "@/components/auth/StrengthMeter";
import FormMessage from "@/components/auth/FormMessage";
import { getSafeRedirectUrl } from "@/lib/auth-redirect";

interface UnifiedAuthFormProps {
  initialTab?: "signin" | "register" | "forgot";
  mode?: "page" | "modal";
  onClose?: () => void;
  redirectUrl?: string;
}

export default function UnifiedAuthForm({
  initialTab = "signin",
  mode = "page",
  onClose,
  redirectUrl: customRedirect,
}: UnifiedAuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const finalRedirect = getSafeRedirectUrl(
    customRedirect || searchParams?.get("redirect"),
    mode === "modal" ? pathname : "/profile"
  );

  const [activeTab, setActiveTab] = useState<"signin" | "register" | "forgot" | "otp">(
    initialTab
  );

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [otpCode, setOtpCode] = useState("");

  // Validation & Loading
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);

  // Esc Key to close modal
  useEffect(() => {
    if (mode !== "modal") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, onClose]);

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Email address is required.");
      return;
    }

    if (!password) {
      setErrorMessage("Password is required.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("email", trimmedEmail);
    formData.append("password", password);

    try {
      const res = await loginUser(formData);
      if (res.success) {
        toast.success("Signed in successfully!");
        if (mode === "modal") {
          onClose?.();
        }
        let dest = finalRedirect;
        if (res.role === "ADMIN" && (dest === "/" || dest === "/profile")) {
          dest = "/admin/dashboard";
        }
        router.push(dest);
        router.refresh();
      } else {
        if (res.message && res.message.toLowerCase().includes("not verified")) {
          setActiveTab("otp");
          setErrorMessage("Please enter the verification code sent to your email.");
        } else {
          setErrorMessage(res.message);
        }
      }
    } catch {
      setErrorMessage("Network error during sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedFirst = firstName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFirst) {
      setErrorMessage("First name is required.");
      return;
    }

    if (!trimmedEmail || !validateEmail(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    const { score } = evaluatePassword(password);
    if (score < 2) {
      setErrorMessage("Please choose a stronger password matching the checklist.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("email", trimmedEmail);
    formData.append("password", password);
    formData.append("firstName", trimmedFirst);
    formData.append("lastName", lastName.trim());

    try {
      const res = await registerUser(formData);
      if (res.success) {
        toast.success("Verification code sent to your email!");
        setActiveTab("otp");
      } else {
        setErrorMessage(res.message);
      }
    } catch {
      setErrorMessage("Registration failed. Please check your network connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (otpCode.length < 6) {
      setErrorMessage("Please enter the complete 6-digit code.");
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtp(email, otpCode);
      if (res.success) {
        toast.success("Account verified successfully!");
        if (mode === "modal") {
          onClose?.();
        }
        router.push(finalRedirect);
        router.refresh();
      } else {
        setErrorMessage(res.message);
      }
    } catch {
      setErrorMessage("Failed to verify code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !validateEmail(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("email", trimmedEmail);

    try {
      const res = await forgotPassword(formData);
      if (res.success) {
        setSuccessMessage("If an account exists, a 6-digit reset code has been sent.");
        toast.success(res.message);
      } else {
        setErrorMessage(res.message);
      }
    } catch {
      setErrorMessage("Could not process reset request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      ref={modalRef}
      className={`w-full max-w-md bg-[#FAF8F5] rounded-2xl border border-stone-200/90 shadow-xl overflow-hidden relative ${
        mode === "modal" ? "max-h-[90vh] overflow-y-auto" : ""
      }`}
    >
      {/* Modal Close Button */}
      {mode === "modal" && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-1.5 text-stone-400 hover:text-stone-900 transition rounded-full hover:bg-stone-200/50"
          aria-label="Close authentication modal"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Top Header */}
      <div className="bg-[#11142A] text-white p-6 sm:p-7 text-center relative space-y-2">
        <span className="text-[10px] font-mono font-medium tracking-[0.2em] uppercase text-stone-300 block">
          Knotiq Rugs Atelier
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white">
          {activeTab === "signin"
            ? "Welcome Back"
            : activeTab === "register"
            ? "Create Atelier Account"
            : activeTab === "forgot"
            ? "Reset Password"
            : "Verify Email"}
        </h2>
        <p className="text-xs text-stone-300 max-w-xs mx-auto">
          {activeTab === "signin"
            ? "Sign in to track custom inquiries and access saved rug specifications."
            : activeTab === "register"
            ? "Register to preserve custom sizes, save favorites, and track weaving."
            : activeTab === "forgot"
            ? "Enter your registered email to receive recovery instructions."
            : `Enter the 6-digit code sent to ${email || "your email"}`}
        </p>
      </div>

      {/* Tab Switcher */}
      {activeTab !== "otp" && activeTab !== "forgot" && (
        <div className="flex border-b border-stone-200 bg-stone-100/70 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setActiveTab("signin");
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 text-center transition border-b-2 ${
              activeTab === "signin"
                ? "border-stone-900 text-stone-900 bg-white"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("register");
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 text-center transition border-b-2 ${
              activeTab === "register"
                ? "border-stone-900 text-stone-900 bg-white"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            Create Account
          </button>
        </div>
      )}

      {/* Main Form Body */}
      <div className="p-6 sm:p-8 space-y-5">
        {errorMessage && <FormMessage type="error" message={errorMessage} />}
        {successMessage && <FormMessage type="success" message={successMessage} />}

        {/* 1. SIGN IN TAB */}
        {activeTab === "signin" && (
          <form onSubmit={handleSignIn} className="space-y-4" noValidate>
            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-medium text-stone-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-3 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span />
                <Link
                  href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ""}`}
                  className="text-xs text-stone-600 hover:text-stone-900 underline underline-offset-2"
                >
                  Forgot password?
                </Link>
              </div>
              <PasswordField
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#11142A] hover:bg-stone-900 text-white py-3 text-xs font-medium tracking-wide uppercase rounded-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* 2. REGISTER TAB */}
        {activeTab === "register" && (
          <form onSubmit={handleRegister} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-3 text-left">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-stone-700">First Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-stone-400" />
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Jane"
                    required
                    disabled={loading}
                    className="w-full pl-9 pr-2.5 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-stone-700">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  disabled={loading}
                  className="w-full px-3 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-medium text-stone-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-3 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <PasswordField
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                disabled={loading}
                required
              />
              <StrengthMeter password={password} showRules={false} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#11142A] hover:bg-stone-900 text-white py-3 text-xs font-medium tracking-wide uppercase rounded-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* 3. OTP TAB */}
        {activeTab === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-5" noValidate>
            <div className="space-y-2 text-center">
              <label className="block text-xs font-medium text-stone-700">6-Digit Verification Code</label>
              <OtpInput value={otpCode} onChange={setOtpCode} disabled={loading} autoFocus />
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length < 6}
              className="w-full bg-[#11142A] hover:bg-stone-900 text-white py-3 text-xs font-medium tracking-wide uppercase rounded-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                "Verify Code"
              )}
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setActiveTab("register")}
                className="text-xs text-stone-500 hover:text-stone-800 underline underline-offset-4"
              >
                Change registration details
              </button>
            </div>
          </form>
        )}

        {/* 4. FORGOT TAB (Fallback) */}
        {activeTab === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-4" noValidate>
            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-medium text-stone-700">Account Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                <input
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-3 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#11142A] hover:bg-stone-900 text-white py-3 text-xs font-medium tracking-wide uppercase rounded-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Reset Code"}
            </button>

            <div className="text-center pt-1">
              <Link
                href={`/reset-password${email ? `?email=${encodeURIComponent(email)}` : ""}`}
                className="text-xs text-stone-700 hover:text-stone-900 underline underline-offset-4 font-medium"
              >
                Already have a code? Set new password
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
