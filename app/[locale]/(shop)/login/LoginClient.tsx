"use client";

import React, { useState } from "react";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { Mail, ArrowRight, Loader2, Sparkles, Building2 } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import FormMessage from "@/components/auth/FormMessage";
import PasswordField from "@/components/auth/PasswordField";
import { loginUser } from "@/actions/auth";
import { GuestStorage } from "@/lib/guest-storage";
import { mergeGuestCartAction } from "@/actions/cart";
import { getSafeRedirectUrl } from "@/lib/auth-redirect";

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams?.get("redirect");
  const redirectTarget = getSafeRedirectUrl(rawRedirect, "/profile");
  const isSessionExpired = searchParams?.get("expired") === "true";
  const isUnauthorized = searchParams?.get("unauthorized") === "true";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    isSessionExpired
      ? "Your session has expired. Please sign in again to continue."
      : isUnauthorized
      ? "Sign-in required to access that atelier section."
      : null
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("email", trimmedEmail);
      formData.append("password", password);

      const res = await loginUser(formData);

      if (res && res.success) {
        // Merge any guest cart items into DB
        try {
          const guestList = GuestStorage.getQuoteList();
          if (guestList.length > 0) {
            await mergeGuestCartAction(guestList.map((g) => ({ productId: g.productId, size: g.size, color: g.color, quantity: g.quantity })));
            GuestStorage.clearQuoteList();
          }
        } catch (e) { console.warn("Guest cart merge error:", e); }
        // If staff role, redirect to admin if redirect is default
        let dest = redirectTarget;
        const userRole = "role" in res ? (res.role as string) : undefined;
        if (userRole === "ADMIN" && (!rawRedirect || rawRedirect === "/" || rawRedirect === "/profile")) {
          dest = "/admin/dashboard";
        }
        router.push(dest);
        router.refresh();
      } else if (res) {
        // If unverified, guide them directly to verify-email
        if (res.message && res.message.toLowerCase().includes("not verified")) {
          router.push(`/verify-email?email=${encodeURIComponent(trimmedEmail)}`);
          return;
        }
        setErrorMessage(res.message);
      }
    } catch {
      setErrorMessage("An unexpected network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Atelier Sign In"
      subtitle="Sign in to your Knotiq account to access saved rugs, bespoke inquiries, and orders"
      badge="Atelier Customer"
      icon={Sparkles}
      footer={
        <div className="space-y-3">
          <p>
            Don&apos;t have an atelier account?{" "}
            <Link
              href={`/register${rawRedirect ? `?redirect=${encodeURIComponent(rawRedirect)}` : ""}`}
              className="text-stone-900 font-medium underline underline-offset-4 hover:text-stone-700 transition"
            >
              Create Account
            </Link>
          </p>
          <div className="pt-2 border-t border-stone-200/60">
            <Link
              href="/trade/login"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-stone-600 hover:text-stone-900 transition"
            >
              <Building2 className="w-3.5 h-3.5 text-stone-500" />
              <span>Interior Designer or Wholesaler? Access Trade Portal</span>
            </Link>
          </div>
        </div>
      }
    >
      {errorMessage && <FormMessage type="error" message={errorMessage} />}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Email */}
        <div className="space-y-1.5 text-left">
          <label htmlFor="login-email" className="block text-xs font-medium text-stone-700 tracking-wide">
            Email Address <span className="text-stone-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="login-email"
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
          <div className="flex items-center justify-between">
            <span />
            <Link
              href={`/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ""}`}
              className="text-xs text-stone-600 hover:text-stone-900 underline underline-offset-2 transition"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordField
            label="Password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            disabled={loading}
            required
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
    </AuthShell>
  );
}
