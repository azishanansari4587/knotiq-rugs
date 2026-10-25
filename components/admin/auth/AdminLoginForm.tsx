"use client";

import { useState, useTransition } from "react";
import { adminLoginAction } from "@/actions/admin-auth";
import { ShieldCheck, Lock, Mail, KeyRound, Loader2, ArrowRight } from "lucide-react";

interface AdminLoginFormProps {
  callbackUrl: string;
}

export default function AdminLoginForm({ callbackUrl }: AdminLoginFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [requiresMfa, setRequiresMfa] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    if (mfaCode) {
      formData.append("mfaCode", mfaCode);
    }
    formData.append("callbackUrl", callbackUrl);

    startTransition(async () => {
      try {
        const result = await adminLoginAction(formData);

        if (!result.success) {
          if (result.requiresMfa) {
            setRequiresMfa(true);
            setError(result.message || "Please enter your two-factor code.");
          } else {
            setError(result.message || "Failed to authenticate.");
          }
          return;
        }

        if (result.redirectUrl) {
          window.location.href = result.redirectUrl;
        }
      } catch (err) {
        setError("An unexpected network error occurred.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="p-3 text-xs rounded-md bg-red-50 border border-red-200 text-red-700 flex items-start gap-2"
        >
          <Lock className="w-4 h-4 mt-0.5 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {!requiresMfa ? (
        <>
          <div className="space-y-1">
            <label
              htmlFor="staff-email"
              className="block text-xs font-medium text-stone-700"
            >
              Staff Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                id="staff-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@knotiqrugs.com"
                className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50/50 border border-stone-200 rounded-md text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-stone-900"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="staff-password"
              className="block text-xs font-medium text-stone-700"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                id="staff-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50/50 border border-stone-200 rounded-md text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-stone-900"
              />
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-2 py-2">
          <div className="flex items-center gap-2 text-stone-800 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Two-Factor Authentication</span>
          </div>
          <p className="text-xs text-stone-500">
            Open your authenticator app (e.g. Google Authenticator) and enter the 6-digit code.
          </p>
          <div className="relative">
            <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              id="mfa-code"
              type="text"
              required
              autoFocus
              maxLength={6}
              autoComplete="one-time-code"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="w-full pl-9 pr-3 py-2 text-sm tracking-widest font-mono text-center bg-stone-50/50 border border-stone-200 rounded-md text-stone-900 placeholder:text-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-stone-900"
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium text-white bg-stone-900 hover:bg-stone-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Verifying Credentials...</span>
          </>
        ) : requiresMfa ? (
          <>
            <span>Authenticate Code</span>
            <ArrowRight className="w-4 h-4" />
          </>
        ) : (
          <>
            <span>Sign In to Admin</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      {requiresMfa && (
        <button
          type="button"
          onClick={() => {
            setRequiresMfa(false);
            setMfaCode("");
            setError(null);
          }}
          className="w-full text-center text-xs text-stone-500 hover:text-stone-800 mt-2 underline"
        >
          &larr; Back to password sign-in
        </button>
      )}
    </form>
  );
}
