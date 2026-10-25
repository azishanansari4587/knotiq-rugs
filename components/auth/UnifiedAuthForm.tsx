"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  X,
  KeyRound,
  FileText,
} from "lucide-react";
import { loginUser, registerUser, verifyOtp, forgotPassword } from "@/actions/auth";
import { toast } from "sonner";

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

  const finalRedirect =
    customRedirect || searchParams?.get("redirect") || (mode === "modal" ? pathname : "/");

  const [activeTab, setActiveTab] = useState<"signin" | "register" | "forgot" | "otp">(
    initialTab
  );

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");

  // Validation & Loading
  const [loading, setLoading] = useState(false);
  const [inlineErrors, setInlineErrors] = useState<Record<string, string>>({});

  const modalRef = useRef<HTMLDivElement>(null);

  // Esc Key to close modal + Focus Trap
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

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const validateForm = (action: "signin" | "register" | "forgot"): boolean => {
    const errors: Record<string, string> = {};

    if (!email.trim()) {
      errors.email = "Email address is required.";
    } else if (!validateEmail(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (action === "signin" || action === "register") {
      if (!password) {
        errors.password = "Password is required.";
      } else if (password.length < 8) {
        errors.password = "Password must be at least 8 characters.";
      }
    }

    if (action === "register") {
      if (!firstName.trim()) {
        errors.firstName = "First name is required.";
      }
      if (!lastName.trim()) {
        errors.lastName = "Last name is required.";
      }
      if (password !== confirmPassword) {
        errors.confirmPassword = "Passwords do not match.";
      }
    }

    setInlineErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm("signin")) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);

    try {
      const res = await loginUser(formData);
      if (res.success) {
        toast.success("Welcome back to Knotiq Rugs!");
        if (mode === "modal") {
          onClose?.();
        }
        if (res.role === "ADMIN") {
          window.location.href = "/admin/dashboard";
        } else {
          window.location.href = finalRedirect;
        }
      } else {
        setInlineErrors({ form: res.message || "Invalid credentials." });
        toast.error(res.message || "Failed to sign in");
      }
    } catch {
      setInlineErrors({ form: "Network error. Please try again." });
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm("register")) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    formData.append("firstName", firstName);
    formData.append("lastName", lastName);

    try {
      const res = await registerUser(formData);
      if (res.success) {
        toast.success(res.message || "Verification code dispatched to your email!");
        setActiveTab("otp");
      } else {
        setInlineErrors({ form: res.message || "Registration failed." });
        toast.error(res.message || "Registration failed");
      }
    } catch {
      setInlineErrors({ form: "Something went wrong. Please try again." });
      toast.error("Registration error.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length < 4) {
      setInlineErrors({ otp: "Please enter the verification code." });
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtp(email, otpCode);
      if (res.success) {
        toast.success("Email verified successfully! Please sign in.");
        setActiveTab("signin");
      } else {
        setInlineErrors({ otp: res.message || "Invalid or expired code." });
        toast.error(res.message || "Verification failed");
      }
    } catch {
      toast.error("Failed to verify code.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm("forgot")) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("email", email);

    try {
      const res = await forgotPassword(formData);
      if (res.success) {
        toast.success(res.message || "Password reset instructions sent to your email!");
        setActiveTab("signin");
      } else {
        setInlineErrors({ form: res.message || "Could not process reset request." });
        toast.error(res.message || "Reset request failed");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      ref={modalRef}
      className={`w-full max-w-md bg-white rounded-xl border border-stone-200 shadow-xl overflow-hidden relative ${
        mode === "modal" ? "max-h-[90vh] overflow-y-auto" : ""
      }`}
    >
      {/* Modal Close Button */}
      {mode === "modal" && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-1.5 text-stone-400 hover:text-stone-900 transition rounded-full hover:bg-stone-100"
          aria-label="Close authentication modal"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Top Header */}
      <div className="bg-[#11142A] text-white p-6 sm:p-8 text-center relative space-y-2">
        <span className="text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-amber-300 block">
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
        <p className="text-xs text-neutral-300 max-w-xs mx-auto">
          {activeTab === "signin"
            ? "Sign in to track custom inquiries and access saved rug specifications."
            : activeTab === "register"
            ? "Register to preserve quotes, save favorites across devices, and access trade terms."
            : "Enter your registered email to receive recovery instructions."}
        </p>
      </div>

      {/* Tabs */}
      {(activeTab === "signin" || activeTab === "register") && (
        <div className="flex border-b border-stone-200 bg-stone-50 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setActiveTab("signin");
              setInlineErrors({});
            }}
            className={`flex-1 py-3 text-center transition ${
              activeTab === "signin"
                ? "bg-white text-stone-900 border-b-2 border-[#11142A]"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("register");
              setInlineErrors({});
            }}
            className={`flex-1 py-3 text-center transition ${
              activeTab === "register"
                ? "bg-white text-stone-900 border-b-2 border-[#11142A]"
                : "text-stone-500 hover:text-stone-900"
            }`}
          >
            Register
          </button>
        </div>
      )}

      {/* Account Benefit Reassurance */}
      <div className="px-6 py-3 bg-stone-50/80 border-b border-stone-100 flex items-center justify-around text-[11px] text-stone-600">
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-600" />
          <span>Save Rugs Across Devices</span>
        </span>
        <span className="text-stone-300">&bull;</span>
        <span className="flex items-center gap-1">
          <FileText className="w-3 h-3 text-emerald-700" />
          <span>Track Inquiries</span>
        </span>
        <span className="text-stone-300">&bull;</span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-blue-700" />
          <span>Trade Access</span>
        </span>
      </div>

      <div className="p-6 sm:p-8 space-y-5">
        {inlineErrors.form && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">
            {inlineErrors.form}
          </div>
        )}

        {/* --- SIGN IN FORM --- */}
        {activeTab === "signin" && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
              </div>
              {inlineErrors.email && (
                <p className="text-[11px] text-red-600 mt-1">{inlineErrors.email}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-stone-700">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("forgot");
                    setInlineErrors({});
                  }}
                  className="text-xs text-stone-500 hover:text-stone-900 underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full pl-9 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {inlineErrors.password && (
                <p className="text-[11px] text-red-600 mt-1">{inlineErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#11142A] text-white font-medium text-xs tracking-wider uppercase rounded-sm hover:bg-neutral-800 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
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

        {/* --- REGISTER FORM --- */}
        {activeTab === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1">
                  First Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Sarah"
                    className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                  />
                </div>
                {inlineErrors.firstName && (
                  <p className="text-[11px] text-red-600 mt-1">{inlineErrors.firstName}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Jenkins"
                  className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
                {inlineErrors.lastName && (
                  <p className="text-[11px] text-red-600 mt-1">{inlineErrors.lastName}</p>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah@studio.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
              </div>
              {inlineErrors.email && (
                <p className="text-[11px] text-red-600 mt-1">{inlineErrors.email}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Password (min. 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full pl-9 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {inlineErrors.password && (
                <p className="text-[11px] text-red-600 mt-1">{inlineErrors.password}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
              </div>
              {inlineErrors.confirmPassword && (
                <p className="text-[11px] text-red-600 mt-1">
                  {inlineErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#11142A] text-white font-medium text-xs tracking-wider uppercase rounded-sm hover:bg-neutral-800 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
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

        {/* --- FORGOT PASSWORD FORM --- */}
        {activeTab === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-xs text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
              </div>
              {inlineErrors.email && (
                <p className="text-[11px] text-red-600 mt-1">{inlineErrors.email}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#11142A] text-white font-medium text-xs tracking-wider uppercase rounded-sm hover:bg-neutral-800 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending Instructions...</span>
                </>
              ) : (
                <>
                  <span>Send Recovery Email</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("signin");
                  setInlineErrors({});
                }}
                className="text-xs text-stone-600 hover:text-stone-950 underline"
              >
                &larr; Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* --- OTP VERIFICATION FORM --- */}
        {activeTab === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-stone-700 block mb-1">
                Enter 6-Digit Email Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  maxLength={6}
                  className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-sm text-sm tracking-widest font-mono text-center text-stone-900 focus:outline-hidden focus:ring-1 focus:ring-stone-900"
                />
              </div>
              {inlineErrors.otp && (
                <p className="text-[11px] text-red-600 mt-1">{inlineErrors.otp}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#11142A] text-white font-medium text-xs tracking-wider uppercase rounded-sm hover:bg-neutral-800 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Verify Email &amp; Activate</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
