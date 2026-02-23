"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Play, Check } from "lucide-react"; // Make sure to install lucide-react
import { cn } from "@/lib/utils"; // Ensure you have a utils file or remove cn and use template literals
import ShopByRoom from "@/components/home/ShopByRoom";


// --- DATA ---
const processSteps = [
  {
    number: "01",
    title: "Sourcing the Fiber",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
    desc: "We travel to remote regions to select the finest New Zealand wool and pure silk.",
  },
  {
    number: "02",
    title: "Master Dyeing",
    image: "https://images.unsplash.com/photo-1596552183299-000ef779e88d?w=800&auto=format&fit=crop",
    desc: "Yarns are pot-dyed in small batches using recipes handed down through generations.",
  },
  {
    number: "03",
    title: "Hand-Knotting",
    image: "https://images.unsplash.com/photo-1600166898405-da9535204843?w=800&auto=format&fit=crop",
    desc: "Artisans tie every single knot by hand. A single rug can take up to 6 months to complete.",
  },
  {
    number: "04",
    title: "Washing & Finishing",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&fit=crop",
    desc: "The final vigorous wash and sun-drying reveal the rug's true texture and sheen.",
  },
];

const testimonials = [
  {
    quote: "Mahira Rugs has become synonymous with quality craftsmanship and timeless design.",
    source: "Architectural Digest",
  },
  {
    quote: "The perfect blend of traditional techniques and modern aesthetics.",
    source: "Vogue Living",
  },
  {
    quote: "Every piece tells a story of dedication and artistry.",
    source: "Tariq Dixon, Interior Designer",
  },
];

// --- COMPONENT ---
const About = () => {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="bg-[#fafaf9] text-stone-900 selection:bg-stone-200">

      {/* --- HERO SECTION --- */}
      <section className="relative h-screen w-full overflow-hidden">
        {/* Animated Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1920&auto=format&fit=crop"
            alt="Artisan weaving rug"
            fill
            className="object-cover animate-slow-zoom" // Custom animation check karein niche note mein
            priority
          />
          <div className="absolute inset-0 bg-black/30 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
        </div>

        {/* Content */}
        <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-6 pt-20">
          <span className="text-white/80 text-xs md:text-sm uppercase tracking-[0.3em] mb-6 animate-fade-in-up">
            Since 2004
          </span>
          <h1 className="text-white text-5xl md:text-7xl lg:text-8xl font-serif leading-tight animate-fade-in-up delay-100 max-w-5xl">
            We believe in the <br />
            <span className="italic font-light text-stone-200">thoughtfully layered</span> home.
          </h1>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-4 animate-bounce-slow">
          <span className="text-white/60 text-[10px] uppercase tracking-widest">Scroll</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent" />
        </div>
      </section>

      {/* --- PHILOSOPHY --- */}
      <section className="py-32 px-6 lg:px-12 bg-white">
        <div className="max-w-4xl mx-auto text-center space-y-12">
          <div className="w-px h-24 bg-stone-200 mx-auto mb-8" />

          <div className="space-y-8">
            <p className="font-serif text-2xl md:text-4xl text-stone-800 leading-snug">
              That the best spaces come together with <span className="italic text-stone-500">intention.</span>
            </p>
            <p className="font-serif text-2xl md:text-4xl text-stone-800 leading-snug">
              That craftsmanship is something worth <span className="italic text-stone-500">committing to.</span>
            </p>
            <p className="font-serif text-2xl md:text-4xl text-stone-800 leading-snug">
              That a good rug does more than tie the room together—it <span className="italic text-stone-500">grounds it.</span>
            </p>
          </div>

          <div className="pt-8">
            <Image
              src="/signature.png" // Replace with a signature image or remove
              alt="Signature"
              width={200}
              height={100}
              className="mx-auto opacity-50" // Fallback if no image
            />
          </div>
        </div>
      </section>

      {/* --- FOUNDER STORY --- */}
      <section className="py-24 px-6 lg:px-12 bg-[#f5f5f4]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative aspect-[4/5] lg:aspect-square w-full">
            {/* Decorative Frame */}
            <div className="absolute inset-0 border border-stone-300 translate-x-4 translate-y-4" />
            <div className="relative w-full h-full bg-stone-200 overflow-hidden group cursor-pointer shadow-2xl">
              <Image
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop"
                alt="Founder"
                fill
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Play className="w-6 h-6 text-white ml-1 fill-current" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase">Our Story</span>
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900 leading-tight">
              Bringing new life to <br /> an old craft.
            </h2>
            <div className="space-y-6 text-stone-600 font-light text-lg leading-relaxed">
              <p>
                20 years ago, we made the leap to start Mahira Rugs. We didn&apos;t just want to sell rugs; we wanted to honor the people who made them.
              </p>
              <p>
                Today, we serve a community of designers, decorators, and homebodies; people who care deeply about objects acquired for their home—from the materials we source to the textures we develop.
              </p>
            </div>
            <div className="pt-4">
              <Link href="/collections" className="group inline-flex items-center gap-2 text-stone-900 border-b border-stone-900 pb-1 hover:text-stone-600 hover:border-stone-600 transition-colors">
                Explore Collections
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* --- PROCESS (Interactive) --- */}
      <section className="py-32 px-6 lg:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase mb-4 block">The Process</span>
              <h2 className="font-serif text-4xl md:text-5xl text-stone-900">Committed to the craft.</h2>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200 rounded-full">
              <Check className="w-4 h-4 text-stone-900" />
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600">GoodWeave Certified</span>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-24">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-4 space-y-2">
              {processSteps.map((step, index) => (
                <button
                  key={index}
                  onClick={() => setActiveStep(index)}
                  className={cn(
                    "w-full text-left py-6 px-6 border-l-2 transition-all duration-500 group",
                    activeStep === index
                      ? "border-stone-900 bg-stone-50"
                      : "border-stone-100 hover:border-stone-300"
                  )}
                >
                  <span className={cn(
                    "text-xs font-bold uppercase tracking-widest block mb-1 transition-colors",
                    activeStep === index ? "text-stone-400" : "text-stone-300"
                  )}>
                    Step {step.number}
                  </span>
                  <span className={cn(
                    "font-serif text-xl transition-colors",
                    activeStep === index ? "text-stone-900" : "text-stone-400 group-hover:text-stone-600"
                  )}>
                    {step.title}
                  </span>
                </button>
              ))}
            </div>

            {/* Main Image Display */}
            <div className="lg:col-span-8 relative h-[500px] lg:h-[600px] w-full bg-stone-100 overflow-hidden shadow-2xl">
              {processSteps.map((step, index) => (
                <div
                  key={index}
                  className={cn(
                    "absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out",
                    activeStep === index ? "opacity-100 z-10" : "opacity-0 z-0"
                  )}
                >
                  <Image
                    src={step.image}
                    alt={step.title}
                    fill
                    className="object-cover"
                  />
                  {/* Text Overlay */}
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-8 md:p-12">
                    <p className="text-white text-lg md:text-xl font-light max-w-2xl leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- TESTIMONIALS --- */}
      <section className="py-32 px-6 lg:px-12 bg-[#fafaf9] border-t border-stone-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 lg:gap-24 divide-y md:divide-y-0 md:divide-x divide-stone-200">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="flex flex-col items-center text-center px-6 pt-8 md:pt-0">
                <span className="text-4xl text-stone-300 font-serif mb-6">“</span>
                <blockquote className="font-serif text-xl text-stone-800 leading-relaxed mb-8 flex-1">
                  {testimonial.quote}
                </blockquote>
                <cite className="text-stone-500 text-xs uppercase tracking-[0.2em] not-italic border-t border-stone-200 pt-4 w-full max-w-[100px]">
                  {testimonial.source}
                </cite>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ShopByRoom />

      {/* --- CTA GALLERY --- */}
      {/* <section className="w-full py-8 px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Trade Account", subtitle: "For Designers", img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop" },
            { title: "Our Showrooms", subtitle: "Visit Us", img: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=600&auto=format&fit=crop" },
            { title: "Catalogs", subtitle: "Browse Online", img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&auto=format&fit=crop" },
            { title: "New Arrivals", subtitle: "Shop Now", img: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&auto=format&fit=crop" }
          ].map((item, i) => (
            <Link key={i} href="#" className="group relative aspect-[3/4] lg:aspect-square overflow-hidden block">
              <Image
                src={item.img}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
              />
              <div className="absolute inset-0 bg-stone-900/20 group-hover:bg-stone-900/40 transition-colors duration-500" />

              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                <span className="text-white/80 text-xs uppercase tracking-widest mb-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                  {item.subtitle}
                </span>
                <span className="text-white font-serif text-3xl group-hover:-translate-y-2 transition-transform duration-500">
                  {item.title}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section> */}

    </div>
  );
};

export default About;