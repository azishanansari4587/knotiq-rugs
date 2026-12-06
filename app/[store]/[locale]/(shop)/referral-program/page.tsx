import { Metadata } from "next";
import { PartnerApplicationForm } from "@/components/referral/PartnerApplicationForm";
import { Sparkles, ShieldCheck, HeartHandshake, Award } from "lucide-react";

export const metadata: Metadata = {
  title: "Partner & Influencer Program | Knotiq Rugs Atelier",
  description:
    "Join the Knotiq Rugs Partner Program. Curate bespoke hand-knotted rugs for your audience, offering an exclusive 10% client discount and earning 15% atelier commission.",
};

export default function ReferralProgramPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1B16]">
      {/* Hero Section */}
      <section className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-stone-200">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <p className="text-xs uppercase font-bold tracking-[0.2em] text-[#A88A4E]">
            Artisan Atelier &bull; Influencer & Designer Program
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-light text-[#1F1B16] leading-tight">
            Curate Timeless Artistry.<br />
            <span className="italic font-normal text-[#1B2A41]">Earn 15% Partner Commission.</span>
          </h1>
          <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto font-sans leading-relaxed">
            Partner with Knotiq Rugs to bring generational Bhadohi handcraft and architectural luxury to your audience. Provide an exclusive 10% collector discount on qualifying orders while earning 15% commission on every delivered piece.
          </p>
        </div>
      </section>

      {/* Program Highlights */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-white border border-stone-200/80 rounded-2xl shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-[#A88A4E] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#1F1B16]">10% Buyer Privilege</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Your clients and audience receive an extra 10% bespoke atelier discount applied seamlessly on eligible hand-knotted in-stock rugs.
            </p>
          </div>

          <div className="p-8 bg-white border border-stone-200/80 rounded-2xl shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1B2A41] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#1F1B16]">15% Atelier Commission</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Earn 15% commission calculated directly on the net merchandise value. Paid out reliably in your currency of choice after the 14-day client satisfaction hold.
            </p>
          </div>

          <div className="p-8 bg-white border border-stone-200/80 rounded-2xl shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#1F1B16]">Transparent Ledger</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Access your personal partner portal anytime. Track real-time link clicks, qualifying conversions, pending holds, and verified payout references.
            </p>
          </div>
        </div>
      </section>

      {/* Application Form Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6">
          <div className="border-b border-stone-100 pb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A88A4E]">
              Join the Atelier Circle
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F1B16] mt-1">
              Apply for Partnership
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Whether you are an interior architect, design creator, or luxury curator, our concierge team welcomes your application.
            </p>
          </div>

          <PartnerApplicationForm />
        </div>
      </section>
    </div>
  );
}

