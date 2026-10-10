import Link from "next/link";
import { MessageCircle, Mail, Phone,} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rug FAQ and Buying Guide | Delivery Info | Knotiq Rugs",
  description:
    "Find answers to frequently asked questions about handmade rug ordering, custom sizing, international delivery times, and carpet maintenance tips.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/faq",
  },
};


// Data ko Categories mein divide kiya taaki user kho na jaye
const faqCategories = [
  {
    title: "Ordering & Shipping",
    items: [
      {
        question: "How do I place an order?",
        answer: "You can order directly from Knotiq Rugs. Send us your requirements through our contact page or WhatsApp, and our team will share designs, pricing and a confirmation within 24-48 hours."
      },
      {
        question: "Do you offer custom sizes, colours and designs?",
        answer: "Yes. We manufacture hand-knotted, hand-tufted, handloom and power loom rugs, and all of them can be made in custom sizes, colours and designs. Share your reference image or sketch and we will send a quote and a sample for approval."
      },
      {
        question: "How long does production and shipping take?",
        answer: "In-stock items ship within 3-5 business days. For made-to-order rugs, production time depends on the construction: power loom and hand-tufted rugs are the quickest, handloom takes a little longer, and hand-knotted rugs take the longest. We confirm the exact timeline when you place your order."
      },
      {
        question: "What types of rugs do you manufacture?",
        answer: "We are a manufacturer of hand-knotted, hand-tufted, handloom and power loom rugs. Each type differs in look, durability and price, so tell us your budget and use and we will help you pick the right one."
      },
      
      {
        question: "Do you ship internationally?",
        answer: "Yes, we ship worldwide. Shipping cost and delivery time depend on destination and order size. We provide full export documentation and tracking for every shipment."
      },
      {
        question: "What is your return policy?",
        answer: "Custom and made-to-order rugs are made specifically for you and cannot be returned. If your rug arrives damaged or differs from the approved sample, contact us within 7 days of delivery with photos and we will resolve it."
      },
    ]
  },
  {
    title: "Product & Care",
    items: [
      {
        question: "What materials do you use?",
        answer: "We work with premium New Zealand wool, along with other materials such as cotton, jute and viscose depending on the rug type and design. Tell us your requirement and we will suggest the best material."
      },
      {
        question: "How do I care for my rug?",
        answer: "Vacuum regularly without a beater bar, rotate the rug every few months for even wear, and blot spills immediately with a clean cloth. Do not rub. Light shedding in the first few weeks is normal for wool rugs. For deep stains, use a professional rug cleaner."
      },
      {
        question: "Can I get a sample before ordering?",
        answer: "Absolutely. We believe touch and feel matter. You can request swatches of our wool and designs before placing your order."
      },
    ]
  },
  {
    title: "Trade & Bulk Orders",
    items: [
      {
        question: "Do you offer trade and wholesale pricing?",
        answer: "Yes, we offer special pricing for interior designers, architects, retailers and bulk buyers. Contact us with your requirements and quantity to get a wholesale quote."
      },
      {
        question: "What is your minimum order quantity?",
        answer: "There is no minimum for retail orders. For wholesale and trade pricing, please contact us and we will share the MOQ for your design."
      },
    ]
  }
];

const FAQ = () => {
  return (
    <div className="min-h-screen w-full bg-[#fafaf9] text-stone-900 selection:bg-stone-200">
      
      {/* Header Section */}
      <div className="pt-32 lg:pt-48 pb-12 bg-white border-b border-stone-100">
        <header className="px-6 lg:px-12 text-center max-w-4xl mx-auto">
          <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase mb-4 block">
            Support Center
          </span>
          <h1 className="font-serif text-4xl md:text-6xl text-stone-900 mb-6">
            Frequently Asked Questions
          </h1>
          <p className="text-stone-600 font-light text-lg leading-relaxed max-w-2xl mx-auto">
            Find answers to common questions about our craftsmanship, ordering process, and care guides.
          </p>
        </header>
        
      </div>

      {/* Main Content Grid */}
      <main className="max-w-7xl mx-auto px-6 lg:px-12 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
          
          {/* Left Sidebar (Sticky Contact Box) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-40 order-2 lg:order-1">
            <div className="bg-white p-8 border border-stone-200 shadow-sm rounded-xl overflow-hidden relative group">
              {/* Decorative background element */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-stone-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
              
              <h3 className="font-serif text-2xl mb-4 relative z-10">Still need help?</h3>
              <p className="text-stone-500 text-sm font-light mb-8 leading-relaxed relative z-10">
                Can&apos;t find the answer you&apos;re looking for? Our concierge team is here to assist you personally.
              </p>
              
              <div className="space-y-4 relative z-10">
                  <Link
                  href="https://wa.me/971582549695?text=Hi%2C%20I%20want%20to%20know%20more%20about%20your%20rugs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 text-stone-600 hover:text-stone-900 transition-colors p-3 hover:bg-stone-50 rounded-lg -ml-3">
                    <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-900">
                        <MessageCircle size={18} />
                    </div>
                    <div>
                        <span className="block text-sm font-bold text-stone-900">Chat with us</span>
                        <span className="text-xs text-stone-500">Available 9am - 6pm</span>
                    </div>
                  </Link>

                  <Link href="mailto:info@knotiqrugs.com" className="flex items-center gap-4 text-stone-600 hover:text-stone-900 transition-colors p-3 hover:bg-stone-50 rounded-lg -ml-3">
                    <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-900">
                        <Mail size={18} />
                    </div>
                    <div>
                        <span className="block text-sm font-bold text-stone-900">Email us</span>
                        <span className="text-xs text-stone-500">Response within 24h</span>
                    </div>
                  </Link>

                  <Link href="tel:+971 582549695" className="flex items-center gap-4 text-stone-600 hover:text-stone-900 transition-colors p-3 hover:bg-stone-50 rounded-lg -ml-3">
                    <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-900">
                        <Phone size={18} />
                    </div>
                    <div>
                        <span className="block text-sm font-bold text-stone-900">Call us</span>
                        <span className="text-xs text-stone-500">Mon-Fri Toll Free</span>
                    </div>
                  </Link>
              </div>
            </div>
          </aside>

          {/* Right Content (Accordions) */}
          <div className="lg:col-span-8 space-y-16 order-1 lg:order-2">
            {faqCategories.map((category, catIndex) => (
              <div key={catIndex} className="animate-in fade-in slide-in-from-bottom-8 duration-700" style={{ animationDelay: `${catIndex * 150}ms` }}>
                <h2 className="text-sm font-bold tracking-widest uppercase text-stone-400 mb-6 border-b border-stone-200 pb-2">
                    {category.title}
                </h2>
                
                <Accordion type="single" collapsible className="w-full">
                  {category.items.map((faq, index) => (
                    <AccordionItem 
                      key={index} 
                      value={`item-${catIndex}-${index}`} 
                      className="border-b border-stone-200 last:border-0 mb-4"
                    >
                      <AccordionTrigger className="hover:no-underline py-6 group">
                        <div className="flex items-center justify-between w-full text-left">
                            <span className="font-serif text-lg md:text-xl text-stone-800 group-hover:text-stone-600 transition-colors pr-8">
                                {faq.question}
                            </span>
                            {/* Custom Plus/Minus Icon Logic handled by Shadcn usually, but adding visual flair here if needed via CSS or relying on default rotation */}
                        </div>
                      </AccordionTrigger>
                      
                      <AccordionContent className="text-stone-500 font-light leading-relaxed text-base md:text-lg pb-8 max-w-2xl">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>

        </div>
      </main>

    </div>
  );
};

export default FAQ;