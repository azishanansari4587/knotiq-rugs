/* eslint-disable @typescript-eslint/no-explicit-any */
import { Phone, MapPin, Mail, Instagram, Facebook, Linkedin } from "lucide-react";
import {
  IconBrandWhatsapp as WhatsApp,
  IconBrandTiktok as Tiktok,
  IconBrandSnapchat as Snapchat,
  IconBrandEtsy as Etsy,
  IconBrandPinterest as Pinterest,
} from "@tabler/icons-react";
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
    { key: "linkedin", label: "LinkedIn", icon: Linkedin, defaultUrl: "https://linkedin.com/company/knotiqrugs" },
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
    <div className="space-y-12 h-full">
      {/* Call Section */}
      <div className="group">
        <div className="flex items-center gap-3 mb-3">
          <Phone className="w-5 h-5 text-stone-400 group-hover:text-stone-900 transition-colors" />
          <h3 className="font-serif text-xl text-stone-900">Call / WhatsApp</h3>
        </div>
        <div className="pl-8">
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="text-lg font-medium text-stone-900 hover:text-stone-600 transition-colors border-b border-transparent hover:border-stone-600 inline-block"
          >
            {phone}
          </a>
          <div className="mt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 hover:underline"
            >
              Direct Concierge WhatsApp →
            </a>
          </div>
          {siteConfig.contact.hours && (
            <p className="text-sm text-stone-500 mt-2 font-light tracking-wide">
              {siteConfig.contact.hours}
            </p>
          )}
        </div>
      </div>

      {/* Email Section */}
      <div className="group">
        <div className="flex items-center gap-3 mb-3">
          <Mail className="w-5 h-5 text-stone-400 group-hover:text-stone-900 transition-colors" />
          <h3 className="font-serif text-xl text-stone-900">Email Us</h3>
        </div>
        <div className="pl-8">
          <a
            href={`mailto:${email}`}
            className="text-lg font-medium text-stone-900 hover:text-stone-600 transition-colors border-b border-transparent hover:border-stone-600 inline-block"
          >
            {email}
          </a>
          <p className="text-sm text-stone-500 mt-2 font-light tracking-wide">
            Direct responses within 24 business hours.
          </p>
        </div>
      </div>

      {/* Atelier & Concierge Locations */}
      <div className="group">
        <div className="flex items-center gap-3 mb-3">
          <MapPin className="w-5 h-5 text-stone-400 group-hover:text-stone-900 transition-colors" />
          <h3 className="font-serif text-xl text-stone-900">Locations</h3>
        </div>
        <address className="pl-8 not-italic text-stone-600 leading-relaxed font-light text-sm space-y-2">
          <div>
            <strong className="font-medium text-stone-800">Concierge & Client Services:</strong>
            <br />
            Dubai, United Arab Emirates
          </div>
          <div>
            <strong className="font-medium text-stone-800">Master Manufacturing Atelier:</strong>
            <br />
            Bhadohi, Uttar Pradesh, India (Carpet City)
          </div>
        </address>
      </div>

      {/* Social Links */}
      <div className="pt-8 border-t border-stone-200">
        <h3 className="font-serif text-xl text-stone-900 mb-6">Follow Us</h3>
        <div className="grid grid-cols-4 gap-4 w-fit">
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
      className="w-10 h-10 flex items-center justify-center rounded-full border border-stone-200 text-stone-500 hover:text-white hover:bg-stone-900 hover:border-stone-900 transition-all duration-300"
    >
      <Icon className="w-4 h-4" />
    </a>
  );
}