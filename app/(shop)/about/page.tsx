

"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import ShopByRoom from "@/components/home/ShopByRoom";

// ================= TODO: APNE FACTS YAHAN BHARO =================
const WHATSAPP = "https://wa.me/971582549695"; // TODO: apna number

const FACTS = [
  { value: "2005", label: "Family in carpets since" },   // TODO: saal
  { value: "6", label: "Weaving techniques" },
  { value: "World", label: "Countries shipped to" },      // TODO
  { value: "200+", label: "Artisans in our network" },   // TODO
];


const FAMILY = {
  heading: "A family of weavers, from Bhadohi.",
  paragraphs: [
    // TODO: apni asli family story likho: kisne shuru kiya, kab, kaise, kya yaad hai
    "Knotiq Rugs was born in Bhadohi, India's carpet city, in a family that has lived around looms for generations. As children, we grew up among the sound of the loom and the smell of fresh wool.",
    "What began as a small family workshop is today a full manufacturing house. We still work the way a family does: we know our weavers by name, we check every rug ourselves, and we treat every order as our own name going out to your home.",
    "Today, Knotiq Rugs makes hand-knotted, hand-tufted, handloom and power loom rugs for homeowners, designers and retailers across the world.",
  ],
  image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1791098173/IMG-20260806-WA0115.jpg_ecggfg.jpg", // TODO: family / workshop ki real photo
  imageAlt: "The Knotiq Rugs family at the workshop in Bhadohi",
};
// =================================================================

const rugTypes = [
  { title: "Hand-Knotted", desc: "Every knot tied by hand. The most durable and heirloom-grade rug, with the finest detail." },
  { title: "Hand-Tufted", desc: "Soft, plush and quicker to make. Ideal for custom designs and modern interiors." },
  { title: "Hand-Hooked", desc: "Loops of yarn hooked through the base by hand. Rich in texture, ideal for bold, playful designs." },
  { title: "Flat Weave", desc: "Reversible, lightweight and pile-free. Easy to clean and perfect for high-traffic spaces." },
  { title: "Handloom", desc: "Woven on traditional looms. Flat, textured and perfect for everyday living." },
  { title: "Power Loom", desc: "Consistent quality at scale. Great value for bulk and project orders." },
];

const processSteps = [
  {
    number: "01",
    title: "Choosing the Fibre",
    image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1790879558/2_w6jlpt.jpg?w=1200&auto=format&fit=crop",
    desc: "We select premium New Zealand wool and other fibres, matched to the rug type and the way it will be used.",
  },
  {
    number: "02",
    title: "Dyeing & Design",
    image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1790879558/1_i6tqos.jpg?w=1200&auto=format&fit=crop",
    desc: "Yarn is dyed to match your colours. Send us a photo or sketch and we turn it into a design and a sample for approval.",
  },
  {
    number: "03",
    title: "Weaving",
    image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1790879558/4_b94uqn.jpg?w=1200&auto=format&fit=crop",
    desc: "Our artisans weave on hand-knotting, tufting, handloom and power loom setups, each with its own pace and character.",
  },
  {
    number: "04",
    title: "Finishing & Dispatch",
    image: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1790879558/3_bihki9.jpg?w=1200&auto=format&fit=crop",
    desc: "Washing, trimming, quality check and careful packing, then shipped to your door anywhere in the world.",
  },
];

const values = [
  { title: "Family first", desc: "Our weavers and staff are treated like family, and so are our customers." },
  { title: "Direct from the maker", desc: "No middlemen. You talk to the people who actually make your rug." },
  { title: "Made your way", desc: "Custom sizes, colours and designs, from a single rug to a full container." },
];

const About = () => {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="bg-[#fafaf9] text-stone-900 selection:bg-stone-200">

      {/* HERO */}
      <section className="relative h-screen w-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://res.cloudinary.com/dp5e3rgbl/image/upload/v1774041443/catalogues/gjr1wan7bjbjy978rg76.jpg?q=80&w=1920&auto=format&fit=crop"
            alt="Knotiq Rugs"
            fill
            className="object-cover animate-slow-zoom"
            priority
          />
          <div className="absolute inset-0 bg-black/40 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
        </div>
        <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-6 pt-20">
          <span className="text-white/80 text-xs md:text-sm uppercase tracking-[0.3em] mb-6">
            Bhadohi, India
          </span>
          <h1 className="text-white text-5xl md:text-7xl font-serif leading-tight max-w-5xl">
            Woven by a family, <br />
            <span className="italic font-light text-stone-200">made for your home.</span>
          </h1>
        </div>
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-4 animate-bounce-slow">
          <span className="text-white/60 text-[10px] uppercase tracking-widest">Scroll</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent" />
        </div>
      </section>

      {/* INTRO */}
      <section className="py-28 px-6 lg:px-12 bg-white">
        <div className="max-w-4xl mx-auto text-center space-y-10">
          <div className="w-px h-20 bg-stone-200 mx-auto" />
          <p className="font-serif text-2xl md:text-4xl text-stone-800 leading-snug">
            Knotiq Rugs is a manufacturer of <span className="italic text-stone-500">hand-knotted, hand-tufted, handloom and power loom</span> rugs, made in the heart of Bhadohi.
          </p>
          <p className="text-stone-600 font-light text-lg leading-relaxed max-w-2xl mx-auto">
            Behind every rug is a family, a loom and a craft passed down through generations.
          </p>
        </div>
      </section>

      {/* FAMILY STORY */}
      <section className="py-24 px-6 lg:px-12 bg-[#f5f5f4]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative aspect-[4/5] lg:aspect-square w-full">
            <div className="absolute inset-0 border border-stone-300 translate-x-4 translate-y-4" />
            <div className="relative w-full h-full bg-stone-200 overflow-hidden shadow-2xl">
              <Image src={FAMILY.image} alt={FAMILY.imageAlt} fill className="object-cover" />
            </div>
          </div>

          <div className="space-y-8">
            <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase">Our Story</span>
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900 leading-tight">
              {FAMILY.heading}
            </h2>
            <div className="space-y-6 text-stone-600 font-light text-lg leading-relaxed">
              {FAMILY.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {/* <Link
              href="/collections"
              className="group inline-flex items-center gap-2 text-stone-900 border-b border-stone-900 pb-1 hover:text-stone-600 hover:border-stone-600 transition-colors"
            >
              Explore Collections
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link> */}
          </div>
        </div>
      </section>

      {/* FACTS */}
      <section className="py-16 px-6 lg:px-12 bg-white border-y border-stone-200">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {FACTS.map((f) => (
            <div key={f.label}>
              <div className="font-serif text-4xl md:text-5xl text-stone-900">{f.value}</div>
              <div className="mt-2 text-xs uppercase tracking-widest text-stone-500">{f.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* RUG TYPES */}
      <section className="py-28 px-6 lg:px-12 bg-[#fafaf9]">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase mb-4 block">What We Make</span>
          <h2 className="font-serif text-4xl md:text-5xl text-stone-900 mb-14">Six crafts, one workshop.</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rugTypes.map((t) => (
              <div key={t.title} className="bg-white border border-stone-200 p-8 hover:shadow-lg transition-shadow">
                <h3 className="font-serif text-2xl text-stone-900 mb-3">{t.title}</h3>
                <p className="text-stone-600 font-light leading-relaxed">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="py-28 px-6 lg:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase mb-4 block">The Process</span>
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900">From fibre to your floor.</h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-24">
            <div className="lg:col-span-4 space-y-2">
              {processSteps.map((step, index) => (
                <button
                  key={step.number}
                  onClick={() => setActiveStep(index)}
                  className={cn(
                    "w-full text-left py-6 px-6 border-l-2 transition-all duration-500 group",
                    activeStep === index ? "border-stone-900 bg-stone-50" : "border-stone-100 hover:border-stone-300"
                  )}
                >
                  <span className={cn("text-xs font-bold uppercase tracking-widest block mb-1", activeStep === index ? "text-stone-400" : "text-stone-300")}>
                    Step {step.number}
                  </span>
                  <span className={cn("font-serif text-xl", activeStep === index ? "text-stone-900" : "text-stone-400 group-hover:text-stone-600")}>
                    {step.title}
                  </span>
                </button>
              ))}
            </div>

            <div className="lg:col-span-8 relative h-[500px] lg:h-[600px] w-full bg-stone-100 overflow-hidden shadow-2xl">
              {processSteps.map((step, index) => (
                <div
                  key={step.number}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-700",
                    activeStep === index ? "opacity-100 z-10" : "opacity-0 z-0"
                  )}
                >
                  <Image src={step.image} alt={step.title} fill className="object-cover" />
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-8 md:p-12">
                    <p className="text-white text-lg md:text-xl font-light max-w-2xl leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VALUES (testimonials ki jagah) */}
      <section className="py-28 px-6 lg:px-12 bg-[#fafaf9] border-t border-stone-200">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12 lg:gap-24 divide-y md:divide-y-0 md:divide-x divide-stone-200 text-center">
          {values.map((v) => (
            <div key={v.title} className="px-6 pt-8 md:pt-0">
              <h3 className="font-serif text-2xl text-stone-900 mb-4">{v.title}</h3>
              <p className="text-stone-600 font-light leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-[#2a835f] text-center">
        <h2 className="font-serif text-3xl md:text-5xl text-white mb-6">Let&apos;s make your rug together.</h2>
        <p className="text-stone-300 font-light max-w-xl mx-auto mb-10">
          Tell us your size, colours and design. We will send a quote and a sample.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-white text-stone-900 px-8 py-3 hover:bg-stone-200 transition-colors"
          >
            <MessageCircle size={18} /> Chat on WhatsApp
          </a>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center border border-white/40 text-white px-8 py-3 hover:bg-white/10 transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </section>

      <ShopByRoom />
    </div>
  );
};

export default About;