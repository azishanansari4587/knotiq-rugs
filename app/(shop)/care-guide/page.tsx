"use client";

import Image from "next/image";
import Link from "next/link";
import { 
  Sparkles, 
  Sun, 
  Droplets, 
  RotateCcw, 
  Scissors, 
  ShieldCheck, 
  Ban, 
  CheckCircle2 
} from "lucide-react";

export default function CareGuidePage() {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-800 py-32">
      
      {/* ========================================
          1. HERO SECTION
      ======================================== */}
      <section className="relative h-[60vh] w-full flex items-center justify-center overflow-hidden">
        {/* Background Image Placeholder */}
        <div className="absolute inset-0 bg-stone-900">
             {/* Replace with real image: /images/care-hero.jpg */}
             <Image 
                src="https://images.pexels.com/photos/2343468/pexels-photo-2343468.jpeg" 
                alt="Rug Care Background"
                fill
                className="object-cover opacity-60"
             />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-3xl">
          <span className="text-amber-400 font-bold tracking-[0.2em] uppercase text-sm mb-4 block">
            Maintenance Guide
          </span>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6 leading-tight">
            Preserving the Legacy of Your Rug
          </h1>
          <p className="text-stone-200 text-lg md:text-xl font-light">
            A hand-knotted rug is meant to last generations. Here is how you can ensure it stays timeless.
          </p>
        </div>
      </section>

      {/* ========================================
          2. THE 4 GOLDEN RULES (Grid)
      ======================================== */}
      <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-serif font-bold text-stone-900 mb-4">The Golden Rules</h2>
          <div className="h-1 w-20 bg-amber-700 mx-auto rounded-full"></div>
        </div>

        {/* Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
            {
            icon: Sparkles,
            title: "Regular Vacuuming",
            desc: "Vacuum once a week on low suction. Avoid using rotary brushes (beater bars) on fringes.",
            },
            {
            icon: RotateCcw,
            title: "Rotate Often",
            desc: "Rotate your rug 180° every 6 months to ensure even wear and prevent sun fading in one spot.",
            },
            {
            icon: Droplets,
            title: "Instant Action",
            desc: "Blot spills immediately with a white cloth. Never rub the stain, as it pushes deeper into fibers.",
            },
            {
            icon: Sun,
            title: "Sun Protection",
            desc: "Direct UV rays can fade natural dyes. Use blinds or UV-protective window film for best results.",
            },
        ].map((rule, index) => (
            <div
            key={index}
            className="group relative rounded-xl"
            >
            {/* 🔥 1. GLOWING GRADIENT LAYER */}
            {/* Fix: '-z-10' hata diya. 'blur-sm' add kiya glow ke liye. */}
            <div className="absolute -inset-[3px] rounded-xl bg-gradient-to-r from-amber-300 via-orange-500 to-amber-300 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-[2px]" />

            {/* 🧊 2. WHITE CARD CONTENT */}
            {/* Fix: 'relative' diya taaki ye gradient ke upar auri 'bg-white' taaki beech ka gradient chup jaye */}
            <div className="relative h-full bg-white p-8 rounded-xl shadow-sm flex flex-col items-center">
                
                {/* Icon Circle */}
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-amber-50 transition-colors duration-300">
                <rule.icon className="w-8 h-8 text-stone-600 group-hover:text-amber-700 transition-colors duration-300" />
                </div>

                {/* Title */}
                <h3 className="font-serif text-xl font-bold mb-3 text-stone-900">
                {rule.title}
                </h3>

                {/* Description */}
                <p className="text-stone-600 text-sm leading-relaxed text-center">
                {rule.desc}
                </p>
            </div>
            </div>
        ))}
        </div>
      </section>

      {/* ========================================
          3. STAIN SOS GUIDE (Detailed)
      ======================================== */}
      <section className="bg-stone-900 text-white py-20">
        <div className="container mx-auto px-4 md:px-8 max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                
                {/* Left: Image */}
                <div className="relative h-[500px] w-full rounded-2xl overflow-hidden shadow-2xl border border-stone-700">
                    <Image 
                        src="https://images.pexels.com/photos/7546767/pexels-photo-7546767.jpeg"
                        alt="Cleaning a rug"
                        fill
                        className="object-cover"
                    />
                </div>

                {/* Right: Content */}
                <div>
                    <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6 text-amber-50">
                        Emergency Stain Guide
                    </h2>
                    <p className="text-stone-300 mb-8">
                        Accidents happen. Here is how to handle common spills on wool and silk rugs. 
                        <br/><span className="text-amber-400 text-sm font-bold uppercase mt-2 block">Warning: Always test on a small hidden area first.</span>
                    </p>

                    <div className="space-y-4">
                        {/* Stain Item 1 */}
                        <div className="p-4 bg-stone-800 rounded-lg border border-stone-700">
                            <h4 className="font-bold text-white flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-red-500"></span> 
                                Red Wine / Coffee
                            </h4>
                            <p className="text-sm text-stone-400 mt-2">
                                Blot immediately. Mix mild detergent, white vinegar, and lukewarm water. Dab gently. Do not scrub.
                            </p>
                        </div>

                        {/* Stain Item 2 */}
                        <div className="p-4 bg-stone-800 rounded-lg border border-stone-700">
                            <h4 className="font-bold text-white flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-yellow-500"></span> 
                                Pet Accidents
                            </h4>
                            <p className="text-sm text-stone-400 mt-2">
                                Blot up moisture. Use a mixture of white vinegar and water (1:1) to neutralize odor. Call a professional if deep.
                            </p>
                        </div>

                         {/* Stain Item 3 */}
                         <div className="p-4 bg-stone-800 rounded-lg border border-stone-700">
                            <h4 className="font-bold text-white flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-500"></span> 
                                Mud / Dirt
                            </h4>
                            <p className="text-sm text-stone-400 mt-2">
                                Let it dry completely first! Once dry, vacuum the dirt up. If you wipe wet mud, it will stain permanently.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* ========================================
          4. DO's and DON'Ts (Comparison)
      ======================================== */}
      <section className="py-20 px-4 md:px-8 max-w-5xl mx-auto">
        <h2 className="text-3xl font-serif font-bold text-center mb-12 text-stone-900">
            Quick Reference
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* DO'S */}
            <div className="bg-emerald-50/50 p-8 rounded-2xl border border-emerald-100">
                <h3 className="text-xl font-bold text-emerald-800 mb-6 flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6" /> Please Do
                </h3>
                <ul className="space-y-4">
                    {[
                        "Use a high-quality rug pad underneath.",
                        "Clean spills immediately by blotting.",
                        "Vacuum weekly without the beater bar.",
                        "Professional cleaning every 3-5 years.",
                    ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-stone-700 text-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0"></span>
                            {item}
                        </li>
                    ))}
                </ul>
            </div>

            {/* DON'TS */}
            <div className="bg-red-50/50 p-8 rounded-2xl border border-red-100">
                <h3 className="text-xl font-bold text-red-800 mb-6 flex items-center gap-2">
                    <Ban className="w-6 h-6" /> Please Avoid
                </h3>
                <ul className="space-y-4">
                    {[
                        "Never use harsh chemicals like bleach.",
                        "Don't put potted plants directly on the rug.",
                        "Avoid dry cleaning (use water extraction).",
                        "Don't pull loose threads (cut them with scissors).",
                    ].map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-stone-700 text-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0"></span>
                            {item}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
      </section>

      {/* ========================================
          5. CTA SECTION
      ======================================== */}
      <section className="bg-stone-200 py-16 text-center">
        <div className="container mx-auto px-4">
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
                Need Professional Restoration?
            </h2>
            <p className="text-stone-600 mb-8 max-w-2xl mx-auto">
                We offer expert washing and repair services for your precious hand-knotted rugs.
            </p>
            <Link 
                href="/contact" 
                className="inline-block bg-stone-900 text-white px-8 py-3 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-stone-800 transition-colors"
            >
                Contact Support
            </Link>
        </div>
      </section>

    </main>
  );
}