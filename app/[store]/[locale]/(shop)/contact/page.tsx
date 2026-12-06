import ContactForm from "@/components/ContactForm";
import ContactInfo from "@/components/ContactInfo";
import { getCachedSettings } from "@/lib/cache-helpers";
import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface ContactPageProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/contact", locale, store);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "تواصل مع مستشاري السجاد | خدمة العملاء والكونسيرج | نوتيك راجز Knotiq Rugs"
    : "Contact Rug Specialists | Customer Support | Knotiq Rugs";

  const description = isAr
    ? "تواصل مع خبراء نوتيك راجز للحصول على استشارات تفصيل السجاد، طلب عينات الخيوط، والاستفسار عن الشحن الدولي خلال 24 ساعة."
    : "Get in touch with our rug specialists for custom sizing advice, bespoke quotations, sample requests, and global order support within 24 hours.";

  return {
    title,
    description,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      ...ogLocales,
    },
  };
}

export default async function ContactPage() {
  const settings = await getCachedSettings();

  return (
    <div className="min-h-screen w-full bg-bg text-ink selection:bg-surface-raised">
      <div className="pt-36 lg:pt-44">
        {/* Page Header */}
        <header className="px-4 sm:px-6 lg:px-12 mb-14 text-center">
          <div className="max-w-3xl mx-auto space-y-3.5">
            <span className="text-eyebrow text-accent-terracotta block">
              Concierge &bull; Atelier Consultation
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-ink font-medium tracking-tight">
              Get in Touch
            </h1>
            <p className="text-ink-muted font-light text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
              Whether you are planning a bespoke residential commission, requesting 18&quot; &times; 18&quot; yarn swatches, or seeking trade pricing, our specialists respond within 24 hours.
            </p>
          </div>
        </header>

        {/* Main Content Card */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
          <div className="bg-surface p-6 sm:p-10 lg:p-16 border border-line rounded-xs shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              {/* Left Sidebar - Contact Info */}
              <aside className="lg:col-span-4 lg:border-r border-line lg:pr-10">
                <ContactInfo settings={settings} />
              </aside>

              {/* Right Content - Form */}
              <section className="lg:col-span-8">
                <ContactForm />
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}