import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-session";
import { db } from "@/lib/db";
import { tradeConfig } from "@/lib/tradeConfig";
import { siteConfig } from "@/lib/siteConfig";
import { Clock, ShieldCheck, Mail, ArrowRight, XCircle, FileText } from "lucide-react";
import { WhatsApp } from "@/components/ui/brand-icons";

export const metadata: Metadata = {
  title: "Trade Application Status | Knotiq Rugs Portal",
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function TradePendingPage({ searchParams }: PageProps) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/trade/login?redirect=/trade/portal/pending");
  }

  const { status: statusParam } = (await searchParams) || {};

  const user = await (db as any).user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      role: true,
      tradeStatus: true,
      tradeTrack: true,
      tradeAccount: true,
      tradeApplications: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const effectiveStatus = user?.tradeAccount?.tradeStatus || user?.tradeStatus || "NONE";

  if (effectiveStatus === "APPROVED" || user?.role === "ADMIN") {
    redirect("/trade/portal/dashboard");
  }

  const isSuspended = effectiveStatus === "SUSPENDED" || statusParam === "suspended";
  const isRejected = effectiveStatus === "REJECTED" || statusParam === "rejected";
  const latestApp = user?.tradeApplications?.[0] || null;
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    `Hello Knotiq Trade Team, checking status on our trade account (${user?.email})`
  )}`;

  return (
    <div className="w-full bg-[#fbfbf9] text-stone-900 dark:bg-[#0f1115] dark:text-stone-100 min-h-screen pt-32 pb-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm text-center">
          {isSuspended ? (
            /* --- SUSPENDED STATE --- */
            <>
              <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center mb-6">
                <XCircle className="w-8 h-8" />
              </div>

              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900 mb-4">
                Trade Account Suspended
              </span>

              <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium mb-3">
                Account Privileges On Hold
              </h1>

              <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed max-w-md mx-auto mb-6">
                Trade portal ordering and confidential wholesale pricing for this company have been temporarily suspended. Please connect with your assigned account manager or our Dubai trade desk to restore active status.
              </p>

              <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-left text-xs sm:text-sm space-y-2 mb-8 max-w-md mx-auto">
                <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                  Our concierge team is available to assist with annual account audits, tax verification documents, or active quote clarifications.
                </p>
              </div>
            </>
          ) : isRejected ? (
            /* --- REJECTED STATE --- */
            <>
              <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 mx-auto flex items-center justify-center mb-6">
                <XCircle className="w-8 h-8" />
              </div>

              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-900 mb-4">
                Application Status: Not Approved
              </span>

              <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium mb-3">
                Trade Verification Update
              </h1>

              <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed max-w-md mx-auto mb-6">
                We were unable to verify commercial credentials or trade tax registration for your submitted organization. Knotiq Rugs trade pricing is strictly reserved for certified design studios, furniture retailers, and wholesale distributors.
              </p>

              <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-left text-xs sm:text-sm space-y-2 mb-8 max-w-md mx-auto">
                <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                  If your business documentation has recently changed or you have additional credentials (tax ID, reseller certificate, or corporate website), you may submit an updated dossier or contact our Dubai trade desk.
                </p>
              </div>

              <div className="mb-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/trade/apply"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
                >
                  <span>Re-apply with Documents</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          ) : (
            /* --- PENDING STATE --- */
            <>
              <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center mb-6">
                <Clock className="w-8 h-8" />
              </div>

              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900 mb-4">
                Application Under Review
              </span>

              <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium mb-3">
                Trade Credentials In Verification
              </h1>

              <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed max-w-md mx-auto mb-8">
                Thank you for applying to the Knotiq Rugs B2B Trade Program. Our trade verification committee is currently reviewing your credentials.
              </p>

              {latestApp ? (
                <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-left text-xs sm:text-sm space-y-2 mb-8 max-w-md mx-auto">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                    <span className="text-stone-500">Company:</span>
                    <span className="font-medium text-stone-900 dark:text-stone-100">
                      {latestApp.companyName}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                    <span className="text-stone-500">Track:</span>
                    <span className="font-medium text-stone-900 dark:text-stone-100 uppercase">
                      {latestApp.track}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-stone-200/60 dark:border-stone-750">
                    <span className="text-stone-500">Submitted:</span>
                    <span className="font-medium text-stone-900 dark:text-stone-100">
                      {new Date(latestApp.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-stone-500">Review SLA:</span>
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      Within 24 to 48 Hours
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mb-8">
                  <Link
                    href="/trade/apply"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
                  >
                    <span>Submit Trade Application</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </>
          )}

          {/* Contact Concierge Lounge */}
          <div className="pt-6 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-emerald-700 transition-colors"
            >
              <WhatsApp className="w-4 h-4" />
              <span>Contact Concierge Lounge</span>
            </a>
            <a
              href={`mailto:${tradeConfig.notifyEmail}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold uppercase tracking-wider hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Trade Support</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
