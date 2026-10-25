"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  HelpCircle,
  Mail,
  Loader2,
  Check,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { acceptTradeInvite, ValidateInviteResult } from "@/actions/trade-invite";
import { toast } from "sonner";

interface TradeInviteAcceptanceClientProps {
  token: string;
  initialValidation: ValidateInviteResult;
}

export function TradeInviteAcceptanceClient({
  token,
  initialValidation,
}: TradeInviteAcceptanceClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptAgreement, setAcceptAgreement] = useState(false);
  const [enable2FA, setEnable2FA] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const invite = initialValidation.invite;

  // Password validation checks
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[@$!%*?&^#[\]{}()+_=\-.]/.test(password);
  const isPasswordValid = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial;
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isPasswordValid) {
      setErrorMessage("Please ensure your password meets all cryptographic strength requirements.");
      return;
    }

    if (!passwordsMatch) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (!acceptAgreement) {
      setErrorMessage("You must accept the Trade Master Agreement to activate your account.");
      return;
    }

    startTransition(async () => {
      const res = await acceptTradeInvite({
        token,
        password,
        acceptAgreement,
        enable2FA,
      });

      if (res.success) {
        toast.success(res.message);
        router.push(res.redirectUrl || "/trade/portal/dashboard");
        router.refresh();
      } else {
        setErrorMessage(res.message);
        toast.error(res.message);
      }
    });
  };

  // 1. Invalid or Expired Token State
  if (!initialValidation.valid || !invite) {
    const isExpired = initialValidation.reason === "EXPIRED";
    const isUsed = initialValidation.reason === "USED";

    return (
      <div className="min-h-screen bg-stone-50 py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-stone-200 rounded-lg p-8 shadow-xs text-center space-y-6">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl text-stone-900">
              {isExpired
                ? "Invitation Link Expired"
                : isUsed
                ? "Invitation Already Redeemed"
                : "Invalid Invitation Link"}
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              {initialValidation.message ||
                "This private trade onboarding link is no longer active."}
            </p>
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-md p-4 text-xs text-stone-600 text-left space-y-2">
            <p className="font-semibold text-stone-800">What would you like to do?</p>
            {isUsed ? (
              <p>
                Your account is already active. Please proceed to the trade portal login using your registered business email and password.
              </p>
            ) : (
              <p>
                For security reasons, onboarding invitations expire after 72 hours. Our trade concierge team will gladly issue a refreshed link.
              </p>
            )}
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            {isUsed ? (
              <Button asChild className="w-full bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-wider h-10">
                <Link href="/login">
                  <span>Log In to Trade Portal</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-2" />
                </Link>
              </Button>
            ) : (
              <Button asChild className="w-full bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-wider h-10">
                <a href="mailto:concierge@knotiqrugs.com?subject=Request%20Fresh%20Trade%20Invitation">
                  <Mail className="w-3.5 h-3.5 mr-2" />
                  <span>Request Fresh Invite Link</span>
                </a>
              </Button>
            )}
            <Button variant="outline" asChild className="w-full text-xs h-10">
              <Link href="/trade">Return to Trade Home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Active Invitation Onboarding State
  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber-700 font-semibold">
            Knotiq Rugs Haute Loom Atelier • Trade Credentials
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif text-stone-900 font-normal">
            Activate Your Trade Account
          </h1>
          <p className="text-xs text-stone-600 max-w-md mx-auto">
            Welcome to Knotiq Rugs. Complete your account activation to unlock trade pricing, catalog downloads, and digital RFQs.
          </p>
        </div>

        {/* Partner Commercial Terms Confirmation Card */}
        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-start justify-between border-b border-stone-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-stone-500" />
                <h2 className="font-serif text-lg text-stone-900 font-normal">{invite.companyName}</h2>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Verified Registered Email: <span className="font-mono text-stone-700">{invite.email}</span>
              </p>
            </div>
            <span className="px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
              {invite.track} Track
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1 text-xs">
            <div className="p-3 bg-stone-50 rounded border border-stone-100">
              <span className="text-[10px] text-stone-400 uppercase font-semibold block">Trade Privilege</span>
              <span className="text-sm font-bold text-stone-900 font-mono">
                {invite.discountPercent.toFixed(1)}% OFF
              </span>
            </div>
            <div className="p-3 bg-stone-50 rounded border border-stone-100">
              <span className="text-[10px] text-stone-400 uppercase font-semibold block">Currency</span>
              <span className="text-sm font-bold text-stone-900 font-mono">
                {invite.currency}
              </span>
            </div>
            <div className="p-3 bg-stone-50 rounded border border-stone-100">
              <span className="text-[10px] text-stone-400 uppercase font-semibold block">Terms</span>
              <span className="text-xs font-medium text-stone-800 truncate block">
                {invite.paymentTerms || "Proforma"}
              </span>
            </div>
            <div className="p-3 bg-stone-50 rounded border border-stone-100">
              <span className="text-[10px] text-stone-400 uppercase font-semibold block">Concierge</span>
              <span className="text-xs font-medium text-stone-800 truncate block">
                {invite.assignedManager || "Atelier Master"}
              </span>
            </div>
          </div>
        </div>

        {/* Activation Form */}
        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-stone-100 pb-3">
            <h3 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
              Step 1: Set Account Password
            </h3>
            <p className="text-xs text-stone-500">
              Choose a strong password to protect your wholesale account access.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-medium text-stone-700">
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create password"
                    className="pr-10 text-xs"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-xs font-medium text-stone-700">
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="text-xs"
                  required
                />
              </div>
            </div>

            {/* Password Strength Checklist */}
            <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-md space-y-2 text-xs">
              <span className="font-semibold text-stone-700 text-[11px] uppercase tracking-wider block">
                Security Requirements
              </span>
              <div className="grid grid-cols-2 gap-y-1 gap-x-4 text-[11px]">
                <div className={`flex items-center gap-1.5 ${hasMinLength ? "text-emerald-700" : "text-stone-400"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasMinLength ? "text-emerald-600" : "text-stone-300"}`} />
                  <span>8+ characters</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hasUpper && hasLower ? "text-emerald-700" : "text-stone-400"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasUpper && hasLower ? "text-emerald-600" : "text-stone-300"}`} />
                  <span>Upper & lower case</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hasNumber ? "text-emerald-700" : "text-stone-400"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasNumber ? "text-emerald-600" : "text-stone-300"}`} />
                  <span>At least 1 digit</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hasSpecial ? "text-emerald-700" : "text-stone-400"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasSpecial ? "text-emerald-600" : "text-stone-300"}`} />
                  <span>Special character</span>
                </div>
              </div>
            </div>

            {/* Step 2: Trade Agreement */}
            <div className="space-y-3 pt-2">
              <div className="border-b border-stone-100 pb-2">
                <h3 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
                  Step 2: Knotiq Rugs Haute Loom Master Trade Agreement (v2026.1)
                </h3>
              </div>

              {/* Scrollable Terms Textbox */}
              <div className="h-44 overflow-y-auto border border-stone-200 rounded-md p-4 bg-stone-50/50 text-[11px] text-stone-600 space-y-2.5 leading-relaxed font-sans">
                <p className="font-semibold text-stone-800">
                  1. Confidentiality of Trade Privilege Rates
                </p>
                <p>
                  All commercial pricing, tier multipliers, quotes, and technical loom specifications provided by Knotiq Rugs are strictly confidential proprietary information. The Trade Partner agrees not to publish, disclose, or distribute net pricing publicly or to unauthorized retail consumers.
                </p>

                <p className="font-semibold text-stone-800">
                  2. Bespoke Commissioning & Strike-Off Approvals
                </p>
                <p>
                  Custom sizes, color revisions, and strike-off yarn swatches require formal written or electronic sign-off prior to loom warp setup. Due to the handcrafted nature of artisanal weaving in Bhadohi, slight natural variations in dye lot (+/- 3%) and dimensions (+/- 2%) are standard and celebrated.
                </p>

                <p className="font-semibold text-stone-800">
                  3. Payment Terms & Title Retention
                </p>
                <p>
                  Unless credit terms (e.g. Net 30) have been explicitly granted in writing by the Knotiq Credit Committee, all custom loom production requires a proforma deposit, with the remaining balance due prior to container or air freight release. Title of goods remains with Knotiq Rugs until full settlement.
                </p>

                <p className="font-semibold text-stone-800">
                  4. International Freight & Inspection Window
                </p>
                <p>
                  Shipments are dispatched with courier tracking and insurance under agreed Incoterms (EXW, FOB, CIF, or DDP). Claims regarding visible freight damage must be logged within 7 business days of delivery.
                </p>
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer text-xs text-stone-800">
                  <input
                    type="checkbox"
                    checked={acceptAgreement}
                    onChange={(e) => setAcceptAgreement(e.target.checked)}
                    className="mt-0.5 rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                    required
                  />
                  <span>
                    I confirm that I am authorized to bind <strong>{invite.companyName}</strong>, and I accept the terms of the Knotiq Rugs Haute Loom Master Trade Agreement (Version v2026.1).
                  </span>
                </label>
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-3 cursor-pointer text-xs text-stone-600">
                  <input
                    type="checkbox"
                    checked={enable2FA}
                    onChange={(e) => setEnable2FA(e.target.checked)}
                    className="rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                  />
                  <span>
                    Enable Two-Factor Authentication (2FA) verification prompt on login.
                  </span>
                </label>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isPending || !isPasswordValid || !passwordsMatch || !acceptAgreement}
              className="w-full bg-stone-900 hover:bg-stone-800 text-white text-xs uppercase tracking-wider py-3 h-11"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Activating Account & Logging In...
                </>
              ) : (
                "Activate Account & Enter Trade Portal"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
