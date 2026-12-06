import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Clock, Phone, Calendar, ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import { siteConfig } from "@/lib/siteConfig";

/**
 * [TODO_CONFIRM: real showroom address + phone]
 * The showrooms page is set to NOINDEX, NOFOLLOW pending authentic physical addresses.
 */
interface ShowroomsProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: ShowroomsProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/showrooms", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "معارض السجاد الفاخر والمواعيد الخاصة | نوتيك راجز Knotiq Rugs" : "Luxury Rug Showrooms | Private Appointments | Knotiq Rugs";
  const description = isAr ? "استكشف خيارات زيارة صالات العرض والمواعيد الخاصة لسجاد نوتيك راجز الفاخر." : "Private viewing appointments and studio consultations for Knotiq Rugs luxury handcrafted collections.";
  return {
    title,
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export default function ShowroomsPage() {
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    "Hello Knotiq Rugs Concierge, I would like to schedule a private rug consultation."
  )}`;

  return (
    <div className="bg-[#fafaf9] min-h-screen pt-24 pb-20">
      {/* Hero Section */}
      <div className="relative h-[45vh] min-h-[320px] w-full bg-stone-900 flex items-center justify-center text-center px-4">
        <div className="max-w-3xl space-y-4">
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
            Private Viewings &amp; Consultations
          </span>
          <h1 className="text-3xl md:text-5xl font-serif text-white tracking-tight">
            Atelier Consultations &amp; Showrooms
          </h1>
          <p className="text-stone-300 text-sm md:text-base font-light max-w-xl mx-auto leading-relaxed">
            Experience our hand-knotted textures, inspect yarn swatches, and review custom architectural renderings with our design specialists.
          </p>
        </div>
      </div>

      {/* Notice & Private Booking Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 md:p-12 shadow-xs text-center space-y-6">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-800 mx-auto flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>

          <h2 className="text-2xl md:text-3xl font-serif text-stone-900">
            By Private Appointment Only
          </h2>

          <p className="text-stone-600 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            To deliver an uncompromising bespoke experience, studio viewings and physical sample inspections in Bhadohi and Dubai are hosted by personal appointment.
          </p>

          {/* <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-500 max-w-md mx-auto">
            <span>[TODO_CONFIRM: real showroom address + phone with business owner]</span>
          </div> */}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#25D366] text-white text-sm font-medium hover:bg-[#20ba5a] transition-colors w-full sm:w-auto shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Concierge (+971 544829117)</span>
            </a>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition-colors w-full sm:w-auto"
            >
              <span>Submit Viewing Request</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
