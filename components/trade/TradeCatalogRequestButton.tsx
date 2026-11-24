"use client";

import React, { useState } from "react";
import { BookOpen } from "lucide-react";
import CatalogRequestModal from "@/components/modals/CatalogRequestModal";

interface TradeCatalogRequestButtonProps {
  source?: string;
  className?: string;
  label?: string;
}

export function TradeCatalogRequestButton({
  source = "trade",
  className,
  label = "Request trade catalogue and spec sheet",
}: TradeCatalogRequestButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={
          className ||
          "inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xs bg-surface border border-line text-ink hover:border-ink text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer"
        }
      >
        <BookOpen className="w-3.5 h-3.5 text-accent-terracotta" />
        <span>{label}</span>
      </button>

      <CatalogRequestModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        source={source}
        title="Request Trade Catalogue & Spec Sheet"
        description="Receive our complete wholesale rug lookbook, weave specifications, and commercial procurement guide."
      />
    </>
  );
}
