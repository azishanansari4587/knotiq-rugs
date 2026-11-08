"use client";

import { Link } from "@/lib/i18n/navigation";
import { useTranslations } from "@/lib/i18n/context";
import {
  Instagram,
  Facebook,
  Linkedin,
  Loader2,
  ChevronDown,
  ShieldCheck,
  Compass,
  Ruler,
  Headphones,
} from "lucide-react";
import { WhatsApp, Pinterest } from "@/components/ui/brand-icons";
import { toast } from "sonner";
import { subscribeToNewsletter } from "@/actions/newsletter";
import { useState, useEffect } from "react";
import { SITE_LINKS } from "@/lib/site-links";
import { siteConfig } from "@/lib/siteConfig";
import { openCookieSettings } from "@/lib/consent-config";
import LanguageSwitcher from "./LanguageSwitcher";
import CurrencySwitcher from "./CurrencySwitcher";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Footer({ settings }: { settings?: any }) {
  const tFooter = useTranslations("footer");
  const [loading, setLoading] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  const [footerLoadedAt, setFooterLoadedAt] = useState<number>(0);
  useEffect(() => {
    setFooterLoadedAt(Date.now());
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.append("source", "FOOTER");
    formData.append("formLoadedAt", String(footerLoadedAt));

    const res = await subscribeToNewsletter(formData);
    setLoading(false);

    if (res.success) {
      toast.success(res.message || "Please check your inbox to confirm your subscription.");
      (e.target as HTMLFormElement).reset();
    } else {
      toast.error(res.message);
    }
  };

  const socialLinks = [
    {
      label: "Knotiq Rugs on Instagram",
      href: SITE_LINKS.instagram?.url || "https://instagram.com/knotiqrugs",
      icon: Instagram,
    },
    {
      label: "Knotiq Rugs on Pinterest",
      href: SITE_LINKS.pinterest?.url || "https://pinterest.com/knotiqrugs",
      icon: Pinterest,
    },
    {
      label: "Knotiq Rugs on LinkedIn",
      href: SITE_LINKS.linkedin?.url || "https://linkedin.com/company/knotiq-rugs",
      icon: Linkedin,
    },
    {
      label: "Knotiq Rugs on Facebook",
      href: SITE_LINKS.facebook?.url || "https://facebook.com/knotiqrugs",
      icon: Facebook,
    },
    {
      label: "Chat with Knotiq Rugs Concierge on WhatsApp",
      href: SITE_LINKS.whatsapp?.url || "https://wa.me/971544829117",
      icon: WhatsApp,
    },
  ];

  return (
    <footer className="bg-surface-dark text-ink-on-dark border-t border-line-dark w-full max-w-full overflow-hidden">
      {/* 1. QUIET LUXURY TRUST STRIP */}
      <div className="bg-surface border-b border-line-dark py-8 px-4 sm:px-8 lg:px-12 w-full max-w-full overflow-hidden">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-9 h-9 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0 text-ink mt-0.5">
              <ShieldCheck className="w-4 h-4 text-accent-gold" strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink font-sans truncate">
                {tFooter("trustStrip.shippingTitle")}
              </h4>
              <p className="text-[12px] text-ink-muted mt-0.5 leading-relaxed font-sans break-words">
                {tFooter("trustStrip.shippingDesc")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-9 h-9 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0 text-ink mt-0.5">
              <Compass className="w-4 h-4 text-accent-gold" strokeWidth={1.5}/>
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink font-sans truncate">
                {tFooter("trustStrip.atelierTitle")}
              </h4>
              <p className="text-[12px] text-ink-muted mt-0.5 leading-relaxed font-sans break-words">
                {tFooter("trustStrip.atelierDesc")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-9 h-9 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0 text-ink mt-0.5">
              <Ruler className="w-4 h-4 text-accent-gold" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink font-sans truncate">
                {tFooter("trustStrip.bespokeTitle")}
              </h4>
              <p className="text-[12px] text-ink-muted mt-0.5 leading-relaxed font-sans break-words">
                {tFooter("trustStrip.bespokeDesc")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-9 h-9 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0 text-ink mt-0.5">
              <Headphones className="w-4 h-4 text-accent-gold" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink font-sans truncate">
                {tFooter("trustStrip.conciergeTitle")}
              </h4>
              <p className="text-[12px] text-ink-muted mt-0.5 leading-relaxed font-sans break-words">
                {tFooter("trustStrip.conciergeDesc")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN FOOTER COLUMNS */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12">
          
          {/* Column 1 & 2: Brand Story & Atelier Information */}
          <div className="lg:col-span-2 space-y-5">
            <div>
              <span className="text-eyebrow text-accent-gold block mb-2">
                Handcrafted Atelier
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-ink-on-dark">
                Knotiq Rugs
              </h2>
            </div>
            <p className="text-ink-muted-on-dark text-xs sm:text-sm leading-relaxed max-w-md font-sans">
              {tFooter("tagline")}
            </p>
            <div className="text-[12px] text-ink-muted-on-dark space-y-1 pt-1 font-sans">
              <p>
                {tFooter("atelierLocation")}
              </p>
              <p>
                {tFooter("conciergeLocation")} •{" "}
                <a
                  href={`mailto:${settings?.supportEmail || siteConfig.contact.email}`}
                  className="hover:text-ink-on-dark underline underline-offset-2 transition-colors"
                >
                  {settings?.supportEmail || siteConfig.contact.email}
                </a>
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              {socialLinks.map((s, i) => {
                const Icon = s.icon;
                return (
                  <a
                    key={i}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="w-9 h-9 rounded-xs bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/10 text-ink-muted-on-dark hover:text-ink-on-dark flex items-center justify-center transition-all"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Column 3: Shop & Collections */}
          <div className="border-b md:border-b-0 border-white/10 pb-4 md:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("shop")}
              className="w-full flex items-center justify-between font-sans text-xs font-semibold uppercase tracking-wider text-ink-on-dark mb-3 md:mb-5 md:pointer-events-none"
            >
              <span>{tFooter("columns.collectionTitle")}</span>
              <ChevronDown
                className={`w-4 h-4 md:hidden transition-transform duration-200 ${
                  openSection === "shop" ? "rotate-180" : ""
                }`}
              />
            </button>
            <ul
              className={`space-y-2.5 text-xs font-normal ${
                openSection === "shop" ? "block" : "hidden md:block"
              }`}
            >
              <li>
                <Link
                  href="/rugs"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.allRugs")}
                </Link>
              </li>
              <li>
                <Link
                  href="/collections"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.curatedCollections")}
                </Link>
              </li>
              <li>
                <Link
                  href="/category/hand-knotted-rugs"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.handKnotted")}
                </Link>
              </li>
              <li>
                <Link
                  href="/category/hand-tufted-rugs"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.handTufted")}
                </Link>
              </li>
              <li>
                <Link
                  href="/category/hand-loom-rugs"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.handLoom")}
                </Link>
              </li>
              <li>
                <Link
                  href="/category/flat-weave-rugs"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.flatWeave")}
                </Link>
              </li>
              <li>
                <Link
                  href="/offers"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.offersPromos")}
                </Link>
              </li>
              <li>
                <Link
                  href="/customize-inquiry"
                  className="text-accent-gold hover:underline transition-colors"
                >
                  {tFooter("columns.customCommission")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Trade & Atelier */}
          <div className="border-b md:border-b-0 border-white/10 pb-4 md:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("atelier")}
              className="w-full flex items-center justify-between font-sans text-xs font-semibold uppercase tracking-wider text-ink-on-dark mb-3 md:mb-5 md:pointer-events-none"
            >
              <span>{tFooter("columns.tradeTitle")}</span>
              <ChevronDown
                className={`w-4 h-4 md:hidden transition-transform duration-200 ${
                  openSection === "atelier" ? "rotate-180" : ""
                }`}
              />
            </button>
            <ul
              className={`space-y-2.5 text-xs font-normal ${
                openSection === "atelier" ? "block" : "hidden md:block"
              }`}
            >
              <li>
                <Link
                  href="/trade"
                  className="text-accent-gold hover:underline transition-colors"
                >
                  {tFooter("columns.tradeProgram")}
                </Link>
              </li>
              <li>
                <Link
                  href="/wholesale"
                  className="text-accent-gold hover:underline transition-colors"
                >
                  Wholesale Manufacturing (B2B)
                </Link>
              </li>
              <li>
                <Link
                  href="/custom-rugs"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  Bespoke Custom Rugs
                </Link>
              </li>
              <li>
                <Link
                  href="/private-label"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  Private Label &amp; OEM
                </Link>
              </li>
              <li>
                <Link
                  href="/size-guide"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  Rug Size Guide (ft + cm)
                </Link>
              </li>
              <li>
                <Link
                  href="/trade/portal"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.tradePortal")}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.heritage")}
                </Link>
              </li>
              <li>
                <Link
                  href="/artisans"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.artisans")}
                </Link>
              </li>
              <li>
                <Link
                  href="/care-guide"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.careGuide")}
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  Journal & Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  Trade & Sizing FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/connect"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  Atelier Concierge
                </Link>
              </li>
              <li>
                <Link
                  href="/journey"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  Artisan Journey
                </Link>
              </li>
              <li>
                <Link
                  href="/company-profile"
                  className="text-ink-muted-on-dark hover:text-ink-on-dark transition-colors"
                >
                  {tFooter("columns.companyProfile")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Newsletter & Inquiries */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider mb-2.5 text-ink-on-dark">
              {tFooter("newsletter.title")}
            </h3>
            <p className="text-ink-muted-on-dark text-xs mb-4 leading-relaxed font-sans">
              {tFooter("newsletter.desc")}
            </p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  {tFooter("newsletter.placeholder")}
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  name="email"
                  required
                  placeholder={tFooter("newsletter.placeholder")}
                  className="w-full h-11 px-3.5 bg-white/5 border border-white/15 focus:border-white/50 text-white text-xs outline-none rounded-xs placeholder:text-stone-400 font-sans transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-accent-gold hover:bg-amber-600 text-stone-950 text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors flex items-center justify-center cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  tFooter("newsletter.submit")
                )}
              </button>
              <p className="text-[11px] text-ink-muted-on-dark leading-relaxed font-sans">
                {(() => {
                  const rawDisclaimer = tFooter("newsletter.disclaimer");
                  const linkElement = (
                    <Link href="/privacy" className="underline hover:text-white transition-colors">
                      {tFooter("bottomLegal.privacy")}
                    </Link>
                  );
                  if (rawDisclaimer.includes("{privacyLink}")) {
                    const [before, after] = rawDisclaimer.split("{privacyLink}");
                    return (
                      <>
                        {before}
                        {linkElement}
                        {after}
                      </>
                    );
                  }
                  return (
                    <>
                      {rawDisclaimer}{" "}
                      {linkElement}
                    </>
                  );
                })()}
              </p>
            </form>
          </div>

        </div>
      </div>

      {/* 3. TIDY BOTTOM LEGAL BAR */}
      <div className="border-t border-line-dark py-6 px-4 sm:px-8 lg:px-12 text-[11px] text-ink-muted-on-dark">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-start">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <p suppressHydrationWarning>
              {tFooter("bottomLegal.copyright", { year: new Date().getFullYear().toString() })}
            </p>
            <div className="flex items-center gap-2">
              <LanguageSwitcher textColor="text-ink-on-dark" className="border-white/20 bg-white/10 hover:bg-white/20" />
              <CurrencySwitcher textColor="text-ink-on-dark" className="border-white/20 bg-white/10 hover:bg-white/20" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/terms" className="hover:text-ink-on-dark transition-colors">
              {tFooter("bottomLegal.terms")}
            </Link>
            <Link href="/privacy" className="hover:text-ink-on-dark transition-colors">
              {tFooter("bottomLegal.privacy")}
            </Link>
            <Link href="/refund-policy" className="hover:text-ink-on-dark transition-colors">
              {tFooter("bottomLegal.returns")}
            </Link>
            <Link href="/shipping" className="hover:text-ink-on-dark transition-colors">
              {tFooter("bottomLegal.shipping")}
            </Link>
            <button
              type="button"
              onClick={openCookieSettings}
              className="hover:text-ink-on-dark transition-colors cursor-pointer"
            >
              {tFooter("bottomLegal.cookies")}
            </button>
            <Link href="/cookies" className="hover:text-ink-on-dark transition-colors">
              Cookies
            </Link>
            <Link href="/data-deletion" className="hover:text-ink-on-dark transition-colors">
              Data Deletion
            </Link>
            <Link href="/sitemap" className="hover:text-ink-on-dark transition-colors">
              {tFooter("bottomLegal.sitemap")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
