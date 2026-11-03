"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Truck, RotateCcw, FileText, Mail, Phone, ShieldCheck } from "lucide-react";

type Section = {
  title: string;
  points?: string[];
  note?: string;
};

type Tab = {
  id: string;
  label: string;
  icon: React.ReactNode;
  sections: Section[];
};

const COMPANY = "Knotiq Rugs";
const EMAIL = "info@knotiqrugs.com";
const WHATSAPP = "+971 544829117"; // [TODO_CONFIRM: primary contact number]

const tabs: Tab[] = [
  {
    id: "shipping",
    label: "Shipping Policy",
    icon: <Truck className="w-4 h-4" />,
    sections: [
      {
        title: "1. 100% Free Insured Shipping Worldwide",
        points: [
          "Free Shipping on all orders — both domestic across India and international exports worldwide.",
          "Every shipment is fully insured door-to-door against loss or transit damage at zero extra cost to the buyer.",
          "No minimum purchase threshold required for free shipping.",
        ],
      },
      {
        title: "2. Export Destinations & Shipping Countries",
        points: [
          "North America: United States (all 50 states) and Canada.",
          "Middle East & GCC: United Arab Emirates (Dubai, Abu Dhabi, Sharjah), Saudi Arabia, Qatar, Kuwait, Bahrain, and Oman.",
          "United Kingdom: England, Scotland, Wales, and Northern Ireland.",
          "European Union: Germany, France, Italy, Spain, Netherlands, Switzerland, Belgium, Austria, Sweden, and Ireland.",
          "Asia Pacific: Australia, New Zealand, Singapore, Japan, and Hong Kong.",
          "Domestic India: All states, union territories, and pin codes covered with express doorstep courier.",
          "Worldwide Export: We ship to over 50+ countries via DHL Express, FedEx International Priority, and Aramex.",
        ],
      },
      {
        title: "3. Delivery Lead Times",
        points: [
          "Ready-to-Ship / In-Stock Rugs: Dispatched within 2–3 business days. Doorstep delivery takes 5–7 business days worldwide via DHL/FedEx Express.",
          "Custom & Made-to-Order Rugs: Hand-tufted & flat-weave rugs take 20–30 days of loom craftsmanship. Hand-knotted heirloom masterpieces take 30–50 days depending on knot density ([TODO_CONFIRM: KPSI range per construction]) and size.",
          "Once crafting is complete, custom orders are air-expressed directly from our Bhadohi manufacturing atelier with 5–7 business days delivery.",
          "Full door-to-door tracking number and courier dispatch alerts sent via Email and WhatsApp.",
        ],
      },
      {
        title: "4. Customs, Duties & Export Documentation",
        points: [
          "All rugs are exported under authentic Indian Handcrafted Textile HS Codes (Harmonized System Code 5701 / 5702 / 5703) with complete commercial invoice and Certificate of Origin.",
          "Depending on the destination country, local import duties, VAT/GST or clearance fees may apply according to local customs law.",
        ],
      },
      {
        title: "5. Address Accuracy",
        points: [
          "Please provide a complete and correct address and phone number. We are not responsible for lost or delayed parcels due to wrong or incomplete details.",
          "Re-shipping because of an incorrect address will be charged to the buyer.",
        ],
      },
      {
        title: "6. Risk of Loss & Transit Damage",
        points: [
          "Once the parcel is handed over to the courier, tracking details are shared with the buyer and responsibility for transit passes to the carrier.",
          "If the parcel arrives visibly damaged, the buyer must (a) note it with the courier at delivery if possible, and (b) email us photos and an unboxing video within 48 hours of delivery. Claims after this period may not be accepted.",
          "We will help file the claim with the courier. Replacement or refund is subject to the courier's claim outcome.",
        ],
      },
      {
        title: "7. Tracking",
        points: [
          "Tracking details are sent by email/WhatsApp after dispatch. Tracking updates are controlled by the courier.",
        ],
      },
    ],
  },
  {
    id: "returns",
    label: "Return & Refund Policy",
    icon: <RotateCcw className="w-4 h-4" />,
    sections: [
      {
        title: "1. Eligibility",
        points: [
          "We accept returns only if the item received is materially different from what was ordered (wrong size, design or colour confirmed in the order), or the item has a genuine manufacturing defect.",
        ],
        note: "Request must be made within 7 days of delivery by email with order number, clear photos and an unboxing video. Requests after 7 days will not be accepted.",
      },
      {
        title: "2. Non-Returnable Items",
        points: [
          "Custom, made-to-order and personalised rugs (custom size, colour or design).",
          "Rugs that have been used, washed, cut, altered, stained, or have pet or smoke odour.",
          "Items without original packaging, or damaged due to misuse or improper care.",
          "Clearance and sale items.",
          "Bulk, wholesale and export orders, unless a written agreement says otherwise.",
        ],
      },
      {
        title: "3. Natural Variations (Not Defects)",
        points: [
          "Slight differences in colour or shade from photos or screens (monitor settings vary).",
          "Size variation of up to ±3% (handmade product).",
          "Minor variation in pattern, pile height or finish.",
          "Initial shedding or fluffing in hand-tufted wool rugs (reduces with regular vacuuming).",
          "Natural creases from packaging, which settle after laying flat for a few days.",
        ],
        note: "Our rugs are handmade from natural wool. The above are normal and are not grounds for return or refund.",
      },
      {
        title: "4. Return Process",
        points: [
          "Email us first. Do not ship anything back without written approval and a Return Authorization number.",
          "Returns sent without approval will not be accepted.",
          "Item must be returned in original condition and packaging within 10 days of approval.",
        ],
      },
      {
        title: "5. Return Shipping Cost",
        points: [
          "If the error or defect is ours, we will bear reasonable return shipping cost, or arrange a replacement/repair.",
          "For all other approved returns, the buyer pays return shipping, and original shipping charges are non-refundable.",
          "Return shipments lost in transit are the buyer's responsibility, so we recommend a tracked and insured service.",
        ],
      },
      {
        title: "6. Refunds",
        points: [
          "Refund is processed within 7-10 business days after we receive and inspect the item.",
          "Refund is made to the original payment method, excluding shipping charges, customs duties, and payment gateway fees.",
          "If the item fails inspection (used, damaged, altered), the refund may be rejected or reduced, and the item may be sent back at the buyer's cost.",
          "Where possible, we may offer repair, partial refund or replacement instead of a full refund.",
        ],
      },
      {
        title: "7. Order Cancellation",
        points: [
          "Ready stock orders: can be cancelled within 24 hours of placing the order, if not yet dispatched.",
          "Custom orders: cannot be cancelled once production has started. Advance payment is non-refundable after production begins.",
        ],
      },
      {
        title: "8. Chargebacks & Disputes",
        points: [
          `Please contact us first at ${EMAIL} so we can resolve any issue directly. Our unboxing video, tracking records and order confirmation will be used as evidence in case of any payment dispute or chargeback.`,
        ],
      },
    ],
  },
  {
    id: "terms",
    label: "General Terms",
    icon: <FileText className="w-4 h-4" />,
    sections: [
      {
        title: "Force Majeure",
        points: [
          "We are not liable for delays or non-performance caused by events beyond our control, such as natural disasters, strikes, pandemics, government restrictions, transport disruption or raw material shortage.",
        ],
      },
      {
        title: "Limitation of Liability",
        points: [
          "Our liability is limited to the value of the product purchased. We are not liable for indirect or consequential losses.",
        ],
      },
      {
        title: "Governing Law",
        points: [
          "These policies are governed by the laws of India. Any dispute is subject to the exclusive jurisdiction of the courts at Bhadohi, Uttar Pradesh.",
        ],
      },
      {
        title: "Changes",
        points: [
          "We may update these policies at any time. The policy in effect at the time of your order applies.",
        ],
      },
      {
        title: "Contact",
        points: [`${COMPANY}, Bhadohi, Uttar Pradesh, India | ${EMAIL} | ${WHATSAPP}`],
      },
    ],
  },
];

function AccordionItem({ section, defaultOpen }: { section: Section; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-stone-200 rounded-xl bg-white overflow-hidden shadow-xs hover:border-stone-300 transition-all">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 text-left hover:bg-stone-50/80 transition-colors"
      >
        <span className="font-semibold text-stone-800 text-base sm:text-lg">{section.title}</span>
        <span
          className={`text-stone-400 hover:text-stone-700 text-2xl font-light leading-none transition-transform duration-200 ml-4 flex-shrink-0 ${
            open ? "rotate-45 text-stone-900" : ""
          }`}
        >
          +
        </span>
      </button>
      {open && (
        <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-stone-100 bg-stone-50/30">
          {section.points && (
            <ul className="list-disc pl-5 space-y-2.5 text-stone-600 text-sm sm:text-base leading-relaxed">
              {section.points.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          )}
          {section.note && (
            <div className="mt-4 text-sm font-medium text-amber-900 bg-amber-50/90 border border-amber-200 rounded-lg p-4 leading-relaxed">
              <strong className="block text-xs uppercase tracking-wider text-amber-800 font-bold mb-1">
                Important Notice:
              </strong>
              {section.note}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function PoliciesClient() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [activeId, setActiveId] = useState(tabs[0].id);

  useEffect(() => {
    if (tabParam && tabs.some((t) => t.id === tabParam)) {
      setActiveId(tabParam);
    }
  }, [tabParam]);

  const active = tabs.find((t) => t.id === activeId) || tabs[0];

  return (
    <div className="min-h-screen bg-[#fafaf9] pt-32 md:pt-36 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-700 text-xs font-semibold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2a835f]" />
            Official Brand Policies
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-stone-900 font-normal tracking-tight">
            Shipping & Return Policy
          </h1>
          <p className="mt-3 text-stone-500 text-base sm:text-lg max-w-xl mx-auto font-light">
            {COMPANY} &middot; Hand-tufted rugs, handcrafted in Bhadohi, India
          </p>
        </header>

        {/* Tab Selection */}
        <div role="tablist" className="flex flex-wrap gap-2.5 mb-8 justify-center">
          {tabs.map((t) => {
            const isCurrent = t.id === activeId;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={isCurrent}
                onClick={() => setActiveId(t.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-all shadow-xs ${
                  isCurrent
                    ? "bg-stone-900 text-white border-stone-900 shadow-md"
                    : "bg-white text-stone-700 border-stone-200 hover:border-stone-400 hover:bg-stone-50"
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Accordions */}
        <div className="space-y-3.5" key={active.id}>
          {active.sections.map((s, i) => (
            <AccordionItem key={s.title} section={s} defaultOpen={i === 0} />
          ))}
        </div>

        {/* Contact Support Assistance Card */}
        <div className="mt-12 bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="font-serif text-lg text-stone-900 font-semibold mb-1">
              Have questions about your order or delivery?
            </h3>
            <p className="text-stone-500 text-sm leading-relaxed">
              Our artisan care team is here to assist with tracking, custom orders, or any policy inquiries.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 items-center w-full sm:w-auto">
            <Link
              href="mailto:info@knotiqrugs.com"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-4 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Support</span>
            </Link>
            <Link
              href="https://wa.me/971544829117"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-4 py-2.5 rounded-full bg-[#2a835f] hover:bg-[#226c4e] text-white transition-colors shadow-xs"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>WhatsApp Us</span>
            </Link>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-stone-400 font-light">
          Last updated: October 2026 &middot; &copy; {COMPANY}. All rights reserved.
        </p>
      </div>
    </div>
  );
}
