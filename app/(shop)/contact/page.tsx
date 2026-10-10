import ContactForm from "@/components/ContactForm"; // Make sure path is correct
import ContactInfo from "@/components/ContactInfo"; // Make sure path is correct
import { getCachedSettings } from "@/lib/cache-helpers";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Rug Specialists | Customer Support | Knotiq Rugs",
  description:
    "Get in touch with our rug specialists for custom sizing advice, bespoke quotations, sample requests, and global order support within 24 hours.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/contact",
  },
};

export default async function ContactPage() {
  const settings = await getCachedSettings();

  return (
    <div className="min-h-screen w-full bg-stone-50 text-stone-900 selection:bg-stone-200">
      <div className="pt-32 lg:pt-48">
        
        {/* Page Header */}
        <header className="px-6 lg:px-12 mb-16 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase">
              Support & Inquiries
            </span>
            <h1 className="font-serif text-5xl md:text-6xl text-stone-900">
              Get in Touch
            </h1>
            <p className="text-stone-600 font-light text-lg max-w-xl mx-auto leading-relaxed">
              Whether you have a question about our collections, pricing, or need assistance, our team is here to help.
            </p>
          </div>
        </header>
  
        {/* Main Content Card */}
        <main className="max-w-7xl mx-auto px-6 lg:px-12 pb-24">
          <div className="bg-white p-8 lg:p-16 shadow-xl shadow-stone-200/50 border border-stone-100 rounded-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
              
              {/* Left Sidebar - Contact Info */}
              <aside className="lg:col-span-4 lg:border-r border-stone-100 lg:pr-12">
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