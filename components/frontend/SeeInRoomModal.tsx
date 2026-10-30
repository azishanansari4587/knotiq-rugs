"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Camera, Sparkles, Clock, Send, CheckCircle2, ShieldCheck } from "lucide-react";
import Image from "next/image";

interface SeeInRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  productImage?: string;
  selectedSize?: string;
  phone?: string;
}

export default function SeeInRoomModal({
  isOpen,
  onClose,
  productName,
  productImage,
  selectedSize,
  phone = "971544829117",
}: SeeInRoomModalProps) {
  // Format WhatsApp phone number (clean digits)
  const cleanPhone = phone.replace(/\D/g, "") || "971544829117";

  // Build pre-filled WhatsApp message
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const sizeText = selectedSize ? ` (Size: ${selectedSize})` : "";
  const messageText = `Hi Knotiq Rugs Design Team! 👋\n\nI want to see "${productName}"${sizeText} in my room.\n\nHere is my room photo. Please send me a 3D visualization preview.\nProduct Link: ${currentUrl}`;
  
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-stone-950 text-stone-100 border border-amber-500/30 p-6 rounded-3xl shadow-2xl">
        {/* Header */}
        <DialogHeader className="text-left space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-semibold uppercase tracking-widest w-fit">
            <Sparkles className="w-3.5 h-3.5" />
            3D Room Visualization Service
          </div>
          <DialogTitle className="text-2xl font-serif font-bold text-stone-100 tracking-tight">
            See This Rug In Your Room
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-400 leading-relaxed">
            Unsure how <span className="text-amber-300 font-medium">{productName}</span> will look with your furniture & decor? Our design experts will visualize it for you!
          </DialogDescription>
        </DialogHeader>

        {/* Product Preview Snippet */}
        <div className="flex items-center gap-3 p-3 bg-stone-900/80 rounded-2xl border border-stone-800 my-2">
          {productImage && (
            <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-stone-700 bg-stone-800">
              <Image src={productImage} alt={productName} fill className="object-cover" sizes="56px" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-semibold text-stone-100 truncate">{productName}</h4>
            {selectedSize && (
              <p className="text-[11px] text-stone-400 font-light">Selected Size: {selectedSize}</p>
            )}
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-medium mt-1">
              <Clock className="w-3 h-3" /> Photorealistic Preview in 30 Mins
            </span>
          </div>
        </div>

        {/* How It Works Steps */}
        <div className="space-y-3 my-2">
          <h4 className="text-xs font-semibold text-stone-300 uppercase tracking-wider">
            How It Works (2 Simple Steps):
          </h4>

          <div className="flex items-start gap-3 p-3 bg-stone-900/40 rounded-xl border border-stone-800/60">
            <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 font-bold text-xs flex items-center justify-center shrink-0 border border-amber-500/30">
              1
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-200 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-amber-400" /> Snap or Pick a Room Photo
              </p>
              <p className="text-[11px] text-stone-400 font-light mt-0.5">
                Take a quick photo of your living room, bedroom, or dining space from your phone.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-stone-900/40 rounded-xl border border-stone-800/60">
            <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 border border-emerald-500/30">
              2
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-200 flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-emerald-400" /> Send via WhatsApp
              </p>
              <p className="text-[11px] text-stone-400 font-light mt-0.5">
                Click below to send your photo to our design team. We&apos;ll return a photorealistic preview within 30 minutes!
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full"
          >
            <Button className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all">
              <Send className="w-4 h-4" /> Send Room Photo On WhatsApp
            </Button>
          </a>

          <div className="flex items-center justify-center gap-4 mt-3 text-[10px] text-stone-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-amber-400" /> 100% Free Service
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" /> No Purchase Obligation
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
