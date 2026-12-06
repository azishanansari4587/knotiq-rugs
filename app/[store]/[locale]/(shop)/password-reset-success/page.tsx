import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { siteConfig } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Password Updated Successfully | Knotiq Rugs Atelier",
  description: "Your Knotiq Rugs account password has been updated successfully.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PasswordResetSuccessPage() {
  const supportEmail = siteConfig.contact.email || "info@knotiqrugs.com";

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-24 sm:py-28 md:py-36">
      <AuthShell
        title="Password Updated"
        subtitle="Your atelier credentials have been changed successfully. You can now sign in with your new password."
        badge="Security Confirmed"
        icon={<CheckCircle2 className="w-4 h-4 text-stone-800" />}
      >
        <div className="space-y-6 text-center">
          <div className="w-16 h-16 mx-auto bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2 text-xs text-stone-600 leading-relaxed bg-stone-100/70 p-4 rounded-xl border border-stone-200/80 text-left">
            <div className="flex items-center gap-2 font-medium text-stone-900">
              <ShieldCheck className="w-4 h-4 text-stone-700" />
              <span>Security Assurance</span>
            </div>
            <p>
              All previous active sessions across other devices or browsers have been terminated.
            </p>
            <p className="text-[11px] text-stone-500 pt-1">
              If you did not authorize this change, please email us immediately at{" "}
              <a
                href={`mailto:${supportEmail}`}
                className="text-stone-900 underline underline-offset-2 font-medium"
              >
                {supportEmail}
              </a>
              .
            </p>
          </div>

          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#11142A] hover:bg-stone-900 text-white text-xs sm:text-sm font-medium tracking-wide uppercase rounded-lg shadow-sm transition-all"
          >
            <span>Sign In to Your Account</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </AuthShell>
    </div>
  );
}
