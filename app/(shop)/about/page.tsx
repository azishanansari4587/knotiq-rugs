// "use client";
// import Image from "next/image";
// import Link from "next/link";
// import { useState } from "react";
// import { ArrowRight, Play, Check } from "lucide-react"; // Make sure to install lucide-react
// import { cn } from "@/lib/utils"; // Ensure you have a utils file or remove cn and use template literals
// import ShopByRoom from "@/components/home/ShopByRoom";


// // --- DATA ---
// const processSteps = [
//   {
//     number: "01",
//     title: "Sourcing the Fiber",
//     video: "https://res.cloudinary.com/dp5e3rgbl/video/upload/v1790434529/Knots_zhsmuo.mp4",
//     // image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&auto=format&fit=crop",
//     desc: "We travel to remote regions to select the finest New Zealand wool and pure silk.",
//   },
//   {
//     number: "02",
//     title: "Master Dyeing",
//     image: "https://images.unsplash.com/photo-1596552183299-000ef779e88d?w=800&auto=format&fit=crop",
//     desc: "Yarns are pot-dyed in small batches using recipes handed down through generations.",
//   },
//   {
//     number: "03",
//     title: "Hand-Knotting",
//     image: "https://images.unsplash.com/photo-1600166898405-da9535204843?w=800&auto=format&fit=crop",
//     desc: "Artisans tie every single knot by hand. A single rug can take up to 6 months to complete.",
//   },
//   {
//     number: "04",
//     title: "Washing & Finishing",
//     image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&fit=crop",
//     desc: "The final vigorous wash and sun-drying reveal the rug's true texture and sheen.",
//   },
// ];

// const testimonials = [
//   {
//     quote: "Mahira Rugs has become synonymous with quality craftsmanship and timeless design.",
//     source: "Architectural Digest",
//   },
//   {
//     quote: "The perfect blend of traditional techniques and modern aesthetics.",
//     source: "Vogue Living",
//   },
//   {
//     quote: "Every piece tells a story of dedication and artistry.",
//     source: "Tariq Dixon, Interior Designer",
//   },
// ];

// // --- COMPONENT ---
// const About = () => {
//   const [activeStep, setActiveStep] = useState(0);

//   return (
//     <div className="bg-[#fafaf9] text-stone-900 selection:bg-stone-200">

//       {/* --- HERO SECTION --- */}
//       <section className="relative h-screen w-full overflow-hidden">
//         {/* Animated Background Image */}
//         <div className="absolute inset-0 z-0">
//           <Image
//             src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1920&auto=format&fit=crop"
//             alt="Artisan weaving rug"
//             fill
//             className="object-cover animate-slow-zoom" // Custom animation check karein niche note mein
//             priority
//           />
//           <div className="absolute inset-0 bg-black/30 z-10" />
//           <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
//         </div>

//         {/* Content */}
//         <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-6 pt-20">
//           <span className="text-white/80 text-xs md:text-sm uppercase tracking-[0.3em] mb-6 animate-fade-in-up">
//             Since 2004
//           </span>
//           <h1 className="text-white text-5xl md:text-7xl lg:text-8xl font-serif leading-tight animate-fade-in-up delay-100 max-w-5xl">
//             We believe in the <br />
//             <span className="italic font-light text-stone-200">thoughtfully layered</span> home.
//           </h1>
//         </div>

//         {/* Scroll Indicator */}
//         <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-4 animate-bounce-slow">
//           <span className="text-white/60 text-[10px] uppercase tracking-widest">Scroll</span>
//           <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent" />
//         </div>
//       </section>

//       {/* --- PHILOSOPHY --- */}
//       <section className="py-32 px-6 lg:px-12 bg-white">
//         <div className="max-w-4xl mx-auto text-center space-y-12">
//           <div className="w-px h-24 bg-stone-200 mx-auto mb-8" />

//           <div className="space-y-8">
//             <p className="font-serif text-2xl md:text-4xl text-stone-800 leading-snug">
//               That the best spaces come together with <span className="italic text-stone-500">intention.</span>
//             </p>
//             <p className="font-serif text-2xl md:text-4xl text-stone-800 leading-snug">
//               That craftsmanship is something worth <span className="italic text-stone-500">committing to.</span>
//             </p>
//             <p className="font-serif text-2xl md:text-4xl text-stone-800 leading-snug">
//               That a good rug does more than tie the room together—it <span className="italic text-stone-500">grounds it.</span>
//             </p>
//           </div>

//           <div className="pt-8">
//             <Image
//               src="/signature.png" // Replace with a signature image or remove
//               alt="Signature"
//               width={200}
//               height={100}
//               className="mx-auto opacity-50" // Fallback if no image
//             />
//           </div>
//         </div>
//       </section>

//       {/* --- FOUNDER STORY --- */}
//       <section className="py-24 px-6 lg:px-12 bg-[#f5f5f4]">
//         <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
//           <div className="relative aspect-[4/5] lg:aspect-square w-full">
//             {/* Decorative Frame */}
//             <div className="absolute inset-0 border border-stone-300 translate-x-4 translate-y-4" />
//             <div className="relative w-full h-full bg-stone-200 overflow-hidden group cursor-pointer shadow-2xl">
//               <Image
//                 src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop"
//                 alt="Founder"
//                 fill
//                 className="object-cover transition-transform duration-1000 group-hover:scale-105"
//               />
//               <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors flex items-center justify-center">
//                 <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
//                   <Play className="w-6 h-6 text-white ml-1 fill-current" />
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="space-y-8">
//             <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase">Our Story</span>
//             <h2 className="font-serif text-4xl md:text-5xl text-stone-900 leading-tight">
//               Bringing new life to <br /> an old craft.
//             </h2>
//             <div className="space-y-6 text-stone-600 font-light text-lg leading-relaxed">
//               <p>
//                 20 years ago, we made the leap to start Mahira Rugs. We didn&apos;t just want to sell rugs; we wanted to honor the people who made them.
//               </p>
//               <p>
//                 Today, we serve a community of designers, decorators, and homebodies; people who care deeply about objects acquired for their home—from the materials we source to the textures we develop.
//               </p>
//             </div>
//             <div className="pt-4">
//               <Link href="/collections" className="group inline-flex items-center gap-2 text-stone-900 border-b border-stone-900 pb-1 hover:text-stone-600 hover:border-stone-600 transition-colors">
//                 Explore Collections
//                 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
//               </Link>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* --- PROCESS (Interactive) --- */}
//       <section className="py-32 px-6 lg:px-12 bg-white">
//         <div className="max-w-7xl mx-auto">
//           <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
//             <div>
//               <span className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase mb-4 block">The Process</span>
//               <h2 className="font-serif text-4xl md:text-5xl text-stone-900">Committed to the craft.</h2>
//             </div>
//             <div className="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200 rounded-full">
//               <Check className="w-4 h-4 text-stone-900" />
//               <span className="text-xs font-bold uppercase tracking-wider text-stone-600">GoodWeave Certified</span>
//             </div>
//           </div>

//           <div className="grid lg:grid-cols-12 gap-12 lg:gap-24">
//             {/* Sidebar Navigation */}
//             <div className="lg:col-span-4 space-y-2">
//               {processSteps.map((step, index) => (
//                 <button
//                   key={index}
//                   onClick={() => setActiveStep(index)}
//                   className={cn(
//                     "w-full text-left py-6 px-6 border-l-2 transition-all duration-500 group",
//                     activeStep === index
//                       ? "border-stone-900 bg-stone-50"
//                       : "border-stone-100 hover:border-stone-300"
//                   )}
//                 >
//                   <span className={cn(
//                     "text-xs font-bold uppercase tracking-widest block mb-1 transition-colors",
//                     activeStep === index ? "text-stone-400" : "text-stone-300"
//                   )}>
//                     Step {step.number}
//                   </span>
//                   <span className={cn(
//                     "font-serif text-xl transition-colors",
//                     activeStep === index ? "text-stone-900" : "text-stone-400 group-hover:text-stone-600"
//                   )}>
//                     {step.title}
//                   </span>
//                 </button>
//               ))}
//             </div>

//             {/* Main Image Display */}
//             {/* Main Video Display */}
//             <div className="lg:col-span-8 relative h-[500px] lg:h-[600px] w-full bg-stone-100 overflow-hidden shadow-2xl">
//               {processSteps.map((step, index) => (
//                 <div
//                   key={index}
//                   className={cn(
//                     "absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out",
//                     activeStep === index ? "opacity-100 z-10" : "opacity-0 z-0"
//                   )}
//                 >
//                   <video
//                     src={step.video}
//                     autoPlay={activeStep === index}
//                     muted
//                     loop
//                     playsInline
//                     className="absolute inset-0 w-full h-full object-cover"
//                   />
//                   {/* Text Overlay */}
//                   <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-8 md:p-12">
//                     <p className="text-white text-lg md:text-xl font-light max-w-2xl leading-relaxed">
//                       {step.desc}
//                     </p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* --- TESTIMONIALS --- */}
//       <section className="py-32 px-6 lg:px-12 bg-[#fafaf9] border-t border-stone-200">
//         <div className="max-w-7xl mx-auto">
//           <div className="grid md:grid-cols-3 gap-12 lg:gap-24 divide-y md:divide-y-0 md:divide-x divide-stone-200">
//             {testimonials.map((testimonial, index) => (
//               <div key={index} className="flex flex-col items-center text-center px-6 pt-8 md:pt-0">
//                 <span className="text-4xl text-stone-300 font-serif mb-6">“</span>
//                 <blockquote className="font-serif text-xl text-stone-800 leading-relaxed mb-8 flex-1">
//                   {testimonial.quote}
//                 </blockquote>
//                 <cite className="text-stone-500 text-xs uppercase tracking-[0.2em] not-italic border-t border-stone-200 pt-4 w-full max-w-[100px]">
//                   {testimonial.source}
//                 </cite>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       <ShopByRoom />

//       {/* --- CTA GALLERY --- */}
//       {/* <section className="w-full py-8 px-4">
//         <div className="grid md:grid-cols-2 lg:grid-cols-4">
//           {[
//             { title: "Trade Account", subtitle: "For Designers", img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop" },
//             { title: "Our Showrooms", subtitle: "Visit Us", img: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=600&auto=format&fit=crop" },
//             { title: "Catalogs", subtitle: "Browse Online", img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&auto=format&fit=crop" },
//             { title: "New Arrivals", subtitle: "Shop Now", img: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=600&auto=format&fit=crop" }
//           ].map((item, i) => (
//             <Link key={i} href="#" className="group relative aspect-[3/4] lg:aspect-square overflow-hidden block">
//               <Image
//                 src={item.img}
//                 alt={item.title}
//                 fill
//                 className="object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
//               />
//               <div className="absolute inset-0 bg-stone-900/20 group-hover:bg-stone-900/40 transition-colors duration-500" />

//               <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
//                 <span className="text-white/80 text-xs uppercase tracking-widest mb-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
//                   {item.subtitle}
//                 </span>
//                 <span className="text-white font-serif text-3xl group-hover:-translate-y-2 transition-transform duration-500">
//                   {item.title}
//                 </span>
//               </div>
//             </Link>
//           ))}
//         </div>
//       </section> */}

//     </div>
//   );
// };

// export default About;


"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import ShopByRoom from "@/components/home/ShopByRoom";

// ================= TODO: APNE FACTS YAHAN BHARO =================
const WHATSAPP = "https://wa.me/916387972245"; // TODO: apna number

const FACTS = [
  { value: "2005", label: "Family in carpets since" },   // TODO: saal
  { value: "6", label: "Weaving techniques" },
  { value: "Worldwide", label: "Countries shipped to" },      // TODO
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