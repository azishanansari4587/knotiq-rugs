import Link from "next/link";
import { MessageCircle, Mail, Phone,} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata = {
  title: "FAQ's | Mahira Rugs",
  description: "Get in touch with our team for bespoke rugs and trade inquiries.",
};


// Data ko Categories mein divide kiya taaki user kho na jaye
const faqCategories = [
  {
    title: "Ordering & Shipping",
    items: [
      {
        question: "How do I place an order?",
        answer: "You can place an order through any of our authorized retailers. Contact us to find a retailer near you, or reach out to our sales team directly for assistance with custom requirements."
      },
      {
        question: "How long does shipping take?",
        answer: "Shipping times vary depending on product availability. In-stock items typically ship within 3-5 business days. Made-to-order or custom rugs may take 8-12 weeks due to the artisanal nature of our production."
      },
      {
        question: "What is your return policy?",
        answer: "Our return policy varies by retailer. However, for direct trade orders, we typically offer a 14-day inspection period. Please contact the specific store where you made your purchase for their guidelines."
      },
    ]
  },
  {
    title: "Product Care",
    items: [
      {
        question: "How do I care for my rug?",
        answer: "Regular vacuuming (without a beater bar) and prompt attention to spills will help maintain your rug's beauty. For specific care instructions based on material (Wool, Silk, Jute), please refer to the care guide included with your purchase."
      },
      {
        question: "Can I see samples before ordering?",
        answer: "Absolutely. We believe touch and feel are essential. Many of our retail partners offer swatches, and trade members can request samples of our most popular designs directly."
      },
    ]
  },
  {
    title: "Trade & Professionals",
    items: [
      {
        question: "Do you offer trade discounts?",
        answer: "Yes, we offer exclusive pricing and services for qualified trade professionals, interior designers, and architects. You can apply for a trade account directly through our website."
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
                  <Link href="/contact" className="flex items-center gap-4 text-stone-600 hover:text-stone-900 transition-colors p-3 hover:bg-stone-50 rounded-lg -ml-3">
                    <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-900">
                        <MessageCircle size={18} />
                    </div>
                    <div>
                        <span className="block text-sm font-bold text-stone-900">Chat with us</span>
                        <span className="text-xs text-stone-500">Available 9am - 6pm</span>
                    </div>
                  </Link>

                  <Link href="mailto:support@mahirarugs.com" className="flex items-center gap-4 text-stone-600 hover:text-stone-900 transition-colors p-3 hover:bg-stone-50 rounded-lg -ml-3">
                    <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-900">
                        <Mail size={18} />
                    </div>
                    <div>
                        <span className="block text-sm font-bold text-stone-900">Email us</span>
                        <span className="text-xs text-stone-500">Response within 24h</span>
                    </div>
                  </Link>

                  <Link href="tel:+1234567890" className="flex items-center gap-4 text-stone-600 hover:text-stone-900 transition-colors p-3 hover:bg-stone-50 rounded-lg -ml-3">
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