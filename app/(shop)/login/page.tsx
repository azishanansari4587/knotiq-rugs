"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, User, ArrowRight, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { loginUser, registerUser, verifyOtp } from "@/actions/auth";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirectUrl = searchParams.get("redirect") || "/";

  const [activeTab, setActiveTab] = useState<"signin" | "signup" | "otp">("signin");
  const [loading, setLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await loginUser(formData);
      if (res.success) {
        toast.success("Welcome back!");
        if (res.role === "ADMIN") {
          window.location.href = "/admin/dashboard";
        } else {
          window.location.href = redirectUrl;
        }
      } else {
        toast.error(res.message || "Failed to sign in");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;

    try {
      const res = await registerUser(formData);
      if (res.success) {
        toast.success(res.message || "Verification code sent to your email!");
        setRegisteredEmail(email);
        setActiveTab("otp");
      } else {
        toast.error(res.message || "Registration failed");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await verifyOtp(registeredEmail, otpCode);
      if (res.success) {
        toast.success("Account verified successfully! Please sign in.");
        setActiveTab("signin");
      } else {
        toast.error(res.message || "Invalid or expired code");
      }
    } catch {
      toast.error("Failed to verify code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-28 md:py-36">
      <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden">
        {/* Top Header */}
        <div className="bg-stone-900 text-white p-8 text-center relative">
          <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-stone-400 block mb-2">
            Knotiq Rugs &bull; Handcrafted Luxury
          </span>
          <h1 className="font-serif text-3xl font-normal">
            {activeTab === "signin"
              ? "Welcome Back"
              : activeTab === "signup"
              ? "Create Account"
              : "Verify Your Email"}
          </h1>
          <p className="text-xs text-stone-300 mt-2">
            {activeTab === "signin"
              ? "Sign in to access your cart, wishlist, and orders"
              : activeTab === "signup"
              ? "Join us for exclusive bespoke rugs and updates"
              : `Enter the 6-digit code sent to ${registeredEmail}`}
          </p>
        </div>

        {/* Tab Switcher */}
        {activeTab !== "otp" && (
          <div className="flex border-b border-stone-200">
            <button
              type="button"
              onClick={() => setActiveTab("signin")}
              className={`flex-1 py-3.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                activeTab === "signin"
                  ? "border-b-2 border-stone-900 text-stone-900 bg-white"
                  : "text-stone-400 hover:text-stone-700 bg-stone-50"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("signup")}
              className={`flex-1 py-3.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                activeTab === "signup"
                  ? "border-b-2 border-stone-900 text-stone-900 bg-white"
                  : "text-stone-400 hover:text-stone-700 bg-stone-50"
              }`}
            >
              Register
            </button>
          </div>
        )}

        <div className="p-8">
          {/* SIGN IN FORM */}
          {activeTab === "signin" && (
            <form onSubmit={handleSignIn} className="space-y-5">
              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <Input
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="pl-10 h-11 border-stone-300 focus-visible:ring-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <Input
                    name="password"
                    type="password"
                    required
                    placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                    className="pl-10 h-11 border-stone-300 focus-visible:ring-stone-900"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-medium transition-all"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Sign In <ArrowRight className="ml-2 w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* SIGN UP FORM */}
          {activeTab === "signup" && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-stone-700 block mb-1.5">
                    First Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-stone-400" />
                    <Input
                      name="firstName"
                      required
                      placeholder="John"
                      className="pl-9 h-11 border-stone-300 focus-visible:ring-stone-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-700 block mb-1.5">
                    Last Name
                  </label>
                  <Input
                    name="lastName"
                    placeholder="Doe"
                    className="h-11 border-stone-300 focus-visible:ring-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <Input
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="pl-10 h-11 border-stone-300 focus-visible:ring-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <Input
                    name="password"
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    className="pl-10 h-11 border-stone-300 focus-visible:ring-stone-900"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-medium transition-all mt-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Create Account <ArrowRight className="ml-2 w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* OTP VERIFICATION FORM */}
          {activeTab === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label className="text-xs font-medium text-stone-700 block mb-1.5">
                  6-Digit Verification Code
                </label>
                <Input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.trim())}
                  required
                  placeholder="123456"
                  className="h-12 text-center text-xl tracking-[0.4em] font-mono border-stone-300 focus-visible:ring-stone-900"
                />
              </div>

              <Button
                type="submit"
                disabled={loading || otpCode.length < 6}
                className="w-full h-11 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-medium transition-all"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Verify & Continue <CheckCircle2 className="ml-2 w-4 h-4" />
                  </>
                )}
              </Button>

              <button
                type="button"
                onClick={() => setActiveTab("signup")}
                className="w-full text-center text-xs text-stone-500 hover:text-stone-900 transition-colors"
              >
                Change Email / Back
              </button>
            </form>
          )}

          {/* Footer Info */}
          <div className="mt-8 pt-6 border-t border-stone-100 text-center text-xs text-stone-500">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="underline hover:text-stone-900">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-stone-900">
              Privacy Policy
            </Link>
            .
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-stone-50">
          <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
