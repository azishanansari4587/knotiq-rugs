"use client";

import React, { useState } from "react";
import { Camera, Sparkles, Send, Clock, ShieldCheck } from "lucide-react";
import SeeInRoomModal from "./SeeInRoomModal";

interface SeeInRoomCardProps {
  productName: string;
  productImage?: string;
  selectedSize?: string;
  phone?: string;
}

export default function SeeInRoomCard({
  productName,
  productImage,
  selectedSize,
  phone = "971544829117",
}: SeeInRoomCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Direct WhatsApp URL generator
  const cleanPhone = phone.replace(/\D/g, "") || "971544829117";
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const sizeText = selectedSize ? ` (Size: ${selectedSize})` : "";
  const messageText = `Hi Knotiq Rugs Design Team! 👋\n\nI want to see "${productName}"${sizeText} in my room.\n\nHere is my room photo. Please send me a 3D visualization preview.\nProduct Link: ${currentUrl}`;
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-stone-900 via-stone-950 to-stone-950 p-5 border border-amber-500/30 shadow-xl my-6">
        {/* Background Ambient Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header & Live Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Visual Room Assistance
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
            <Clock className="w-3 h-3 animate-pulse text-emerald-400" />
            ⚡ Preview in 30 Mins
          </span>
        </div>

        {/* Main Title & Subtitle */}
        <div className="flex items-start gap-3.5 my-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30 shadow-inner">
            <Camera className="w-5 h-5" />
          </div>

          <div>
            <h3 className="text-base font-serif font-bold text-stone-100 tracking-tight">
              See This Rug In Your Room
            </h3>
            <p className="text-xs text-stone-300 font-light leading-relaxed mt-0.5">
              Send us your room photo & we&apos;ll show this rug in your room within 30 minutes!
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="mt-4 pt-3 border-t border-stone-800/80 flex flex-col sm:flex-row items-center gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:flex-1"
          >
            <button className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md shadow-emerald-950/40 transition-colors">
              <Send className="w-3.5 h-3.5" />
              Send Room Photo On WhatsApp
            </button>
          </a>

          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto px-4 h-11 bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-xs rounded-xl transition-colors border border-stone-700"
          >
            How It Works
          </button>
        </div>

        {/* Trust Note */}
        <div className="mt-2.5 flex items-center justify-center gap-2 text-[10px] text-stone-400">
          <ShieldCheck className="w-3 h-3 text-amber-400" />
          <span>100% Free Service • Photorealistic 3D Preview by Interior Designers</span>
        </div>
      </div>

      {/* Interactive Modal */}
      <SeeInRoomModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productName={productName}
        productImage={productImage}
        selectedSize={selectedSize}
        phone={phone}
      />
    </>
  );
}
