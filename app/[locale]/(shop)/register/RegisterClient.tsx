"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, User, ArrowRight, Loader2, Sparkles, Building2 } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import FormMessage from "@/components/auth/FormMessage";
import PasswordField from "@/components/auth/PasswordField";
import StrengthMeter, { evaluatePassword } from "@/components/auth/StrengthMeter";
import { registerUser } from "@/actions/auth";
import { getSafeRedirectUrl } from "@/lib/auth-redirect";

export default function RegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams?.get("redirect");
  const redirectTarget = getSafeRedirectUrl(rawRedirect, "/profile");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(searchParams?.get("email") || "");
  const [password, setPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setErrorMessage(null);

    const trimmedFirst = firstName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFirst) {
      setErrorMessage("Please enter your first name.");
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    const { score } = evaluatePassword(password);
    if (score < 2) {
      setErrorMessage("Please select a stronger password matching the requirements below.");
      return;
    }

    if (!agreedToTerms) {
      setErrorMessage("Please accept the Terms of Service and Privacy Policy to continue.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("firstName", trimmedFirst);
      formData.append("lastName", lastName.trim());
      formData.append("email", trimmedEmail);
      formData.append("password", password);

      const res = await registerUser(formData);

      if (res.success) {
        // Redirect to email verification
        const verifyUrl = `/verify-email?email=${encodeURIComponent(trimmedEmail)}${
          rawRedirect ? `&redirect=${encodeURIComponent(redirectTarget)}` : ""
        }`;
        router.push(verifyUrl);
      } else {
        setErrorMessage(res.message);
      }
    } catch {
      setErrorMessage("Failed to create account. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create Atelier Account"
      subtitle="Register to curate bespoke rugs, request custom dimensions, and track master weaving progress"
      badge="Atelier Membership"
      icon={Sparkles}
      footer={
        <div className="space-y-3">
          <p>
            Already have an atelier account?{" "}
            <Link
              href={`/login${rawRedirect ? `?redirect=${encodeURIComponent(rawRedirect)}` : ""}`}
              className="text-stone-900 font-medium underline underline-offset-4 hover:text-stone-700 transition"
            >
              Sign In
            </Link>
          </p>
          <div className="pt-2 border-t border-stone-200/60">
            <Link
              href="/trade/apply"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-stone-600 hover:text-stone-900 transition"
            >
              <Building2 className="w-3.5 h-3.5 text-stone-500" />
              <span>Are you an Interior Designer or Architect? Apply for Trade Status</span>
            </Link>
          </div>
        </div>
      }
    >
      {errorMessage && <FormMessage type="error" message={errorMessage} />}

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
        {/* Name Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          <div className="space-y-1.5">
            <label htmlFor="firstName" className="block text-xs font-medium text-stone-700 tracking-wide">
              First Name <span className="text-stone-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <User className="w-4 h-4" />
              </div>
              <input
                id="firstName"
                name="firstName"
                type="text"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Jane"
                required
                disabled={loading}
                className="w-full pl-10 pr-3 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200 transition-colors disabled:opacity-50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="lastName" className="block text-xs font-medium text-stone-700 tracking-wide">
              Last Name
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Doe"
              disabled={loading}
              className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-stone-900 focus:ring-2 focus:ring-stone-200 transition-colors disabled:opacity-50"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5 text-left">
          <label htmlFor="register-email" className="block text-xs font-medium text-stone-700 tracking-wide">
            Email Address <span className="text-stone-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="register-email"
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

        {/* Password */}
        <div className="space-y-1.5">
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
          <StrengthMeter password={password} showRules />
        </div>

        {/* Terms and Privacy Checkbox */}
        <div className="pt-2 text-left">
          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-stone-600 leading-normal">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              disabled={loading}
              className="mt-0.5 rounded-xs border-stone-300 text-stone-900 focus:ring-stone-800 w-4 h-4 cursor-pointer"
            />
            <span>
              I agree to the Knotiq Rugs{" "}
              <Link href="/terms" target="_blank" className="text-stone-900 underline underline-offset-2">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" target="_blank" className="text-stone-900 underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !agreedToTerms}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#11142A] hover:bg-stone-900 text-white text-xs sm:text-sm font-medium tracking-wide uppercase rounded-lg shadow-sm transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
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
    </AuthShell>
  );
}
