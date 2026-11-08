/* eslint-disable @typescript-eslint/no-explicit-any */
import { Phone, MapPin, Mail, Instagram, Facebook, Linkedin } from "lucide-react";
import {
  IconBrandWhatsapp as WhatsApp,
  IconBrandTiktok as Tiktok,
  IconBrandSnapchat as Snapchat,
  IconBrandEtsy as Etsy,
  IconBrandPinterest as Pinterest,
} from "@/components/ui/brand-icons";
import { getSocialUrl } from "@/lib/social-helpers";

import { siteConfig } from "@/lib/siteConfig";

export default function ContactInfo({ settings }: { settings?: any }) {
  const phone = settings?.supportPhone || siteConfig.contact.phone;
  const email = settings?.supportEmail || siteConfig.contact.email;
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}`;
  const rawSocial = settings?.socialLinks;

  const ALL_CONTACT_SOCIALS = [
    { key: "whatsapp", label: "WhatsApp", icon: WhatsApp, defaultUrl: whatsappUrl },
    { key: "instagram", label: "Instagram", icon: Instagram, defaultUrl: "https://instagram.com/knotiqrugs" },
    { key: "facebook", label: "Facebook", icon: Facebook, defaultUrl: "https://facebook.com/knotiqrugs" },
    { key: "linkedin", label: "LinkedIn", icon: Linkedin, defaultUrl: "https://linkedin.com/company/knotiq-rugs" },
    { key: "pinterest", label: "Pinterest", icon: Pinterest, defaultUrl: "https://pinterest.com/knotiqrugs" },
    { key: "tiktok", label: "TikTok", icon: Tiktok, defaultUrl: "" },
    { key: "etsy", label: "Etsy", icon: Etsy, defaultUrl: "" },
    { key: "snapchat", label: "Snapchat", icon: Snapchat, defaultUrl: "" },
  ];

  const displaySocials = ALL_CONTACT_SOCIALS.map((item) => {
    const configuredUrl = getSocialUrl(rawSocial, item.key);
    const isExplicitlyDisabled =
      rawSocial && typeof rawSocial === "object" && rawSocial[item.key]?.enabled === false;
    if (isExplicitlyDisabled) return null;
    const finalUrl = configuredUrl || item.defaultUrl;
    return finalUrl ? { ...item, url: finalUrl } : null;
  }).filter(Boolean) as { key: string; label: string; icon: any; url: string }[];

  return (
    <div className="space-y-10 h-full">
      {/* Call Section */}
      <div className="group">
        <div className="flex items-center gap-3 mb-2.5">
          <Phone className="w-4 h-4 text-accent-terracotta" />
          <h3 className="font-serif text-lg text-ink font-medium">Direct Line / WhatsApp</h3>
        </div>
        <div className="pl-7">
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="text-base font-medium text-ink hover:text-accent-terracotta transition-colors inline-block"
          >
            {phone}
          </a>
          <div className="mt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-900 hover:underline"
            >
              Direct Concierge WhatsApp &rarr;
            </a>
          </div>
          {siteConfig.contact.hours && (
            <p className="text-xs text-ink-muted mt-2 font-light">
              {siteConfig.contact.hours}
            </p>
          )}
        </div>
      </div>

      {/* Email Section */}
      <div className="group">
        <div className="flex items-center gap-3 mb-2.5">
          <Mail className="w-4 h-4 text-accent-terracotta" />
          <h3 className="font-serif text-lg text-ink font-medium">Email Consultation</h3>
        </div>
        <div className="pl-7">
          <a
            href={`mailto:${email}`}
            className="text-base font-medium text-ink hover:text-accent-terracotta transition-colors inline-block"
          >
            {email}
          </a>
          <p className="text-xs text-ink-muted mt-1.5 font-light">
            Direct responses within 24 business hours.
          </p>
        </div>
      </div>

      {/* Atelier & Concierge Locations */}
      <div className="group">
        <div className="flex items-center gap-3 mb-2.5">
          <MapPin className="w-4 h-4 text-accent-terracotta" />
          <h3 className="font-serif text-lg text-ink font-medium">Atelier &amp; Concierge</h3>
        </div>
        <address className="pl-7 not-italic text-ink-muted leading-relaxed font-light text-xs sm:text-sm space-y-3">
          <div>
            <strong className="font-medium text-ink block mb-0.5">Global Concierge:</strong>
            Dubai, United Arab Emirates
          </div>
          <div>
            <strong className="font-medium text-ink block mb-0.5">Master Weaving Atelier:</strong>
            Station Road, Bhadohi, Uttar Pradesh 221401, India (Carpet City)
          </div>
        </address>
      </div>

      {/* Social Links */}
      <div className="pt-8 border-t border-line">
        <h4 className="text-xs uppercase tracking-wider font-semibold text-ink mb-4">Follow Knotiq Ateliers</h4>
        <div className="flex flex-wrap gap-2.5">
          {displaySocials.map((item) => (
            <SocialLink key={item.key} href={item.url} icon={item.icon} label={item.label} />
          ))}
        </div>
      </div>
    </div>
  );
}

// Helper Component for Social Icons
function SocialLink({ href, icon: Icon, label }: { href: string; icon: any; label?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label || "Social link"}
      className="w-9 h-9 flex items-center justify-center rounded-xs border border-line bg-surface-raised text-ink-muted hover:text-bg hover:bg-accent-navy hover:border-accent-navy transition-colors"
    >
      <Icon className="w-4 h-4" />
    </a>
  );
}