"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { CheckCircle2, ShieldCheck, Sparkles, Clock, Truck, Heart } from "lucide-react";

interface MilestonePlanExplainerDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MilestonePlanExplainerDialog({
  isOpen,
  onClose,
}: MilestonePlanExplainerDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg bg-[#FAF7F2] text-[#1F1B16] border-[#E2D9CB] p-6 sm:p-8 rounded-lg shadow-xl">
        <DialogHeader className="text-left space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A88A4E] font-semibold">
              Knotiq Atelier Exclusive
            </span>
          </div>
          <DialogTitle className="font-serif text-2xl sm:text-3xl font-medium text-[#1F1B16] leading-tight">
            How Staged Payment Works
          </DialogTitle>
          <DialogDescription className="text-xs text-[#5F574D] leading-relaxed">
            A transparent, collector-first payment model. Direct collection with our Bhadohi atelier—zero interest, zero financing fees, and zero third-party credit checks.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-4">
          {/* Stage 1 */}
          <div className="flex items-start gap-3.5 p-3.5 rounded-md bg-white border border-[#E2D9CB]">
            <div className="w-8 h-8 rounded-full bg-[#1B2A41]/10 text-[#1B2A41] flex items-center justify-center shrink-0 mt-0.5 font-serif font-semibold text-sm">
              1
            </div>
            <div>
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1F1B16]">
                  Stage 1: Atelier Deposit (50%)
                </h4>
                <span className="text-[10px] font-mono text-[#A88A4E] font-medium">Due at Checkout</span>
              </div>
              <p className="text-xs text-[#5F574D] mt-1 leading-relaxed">
                Secures fine New Zealand wool, initiates custom dye-lot matching, and commissions your designated master weaver’s loom.
              </p>
            </div>
          </div>

          {/* Stage 2 */}
          <div className="flex items-start gap-3.5 p-3.5 rounded-md bg-white border border-[#E2D9CB]">
            <div className="w-8 h-8 rounded-full bg-[#A88A4E]/15 text-[#A88A4E] flex items-center justify-center shrink-0 mt-0.5 font-serif font-semibold text-sm">
              2
            </div>
            <div>
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1F1B16]">
                  Stage 2: Pre-Dispatch Settlement (40%)
                </h4>
                <span className="text-[10px] font-mono text-[#A88A4E] font-medium">Before Shipping</span>
              </div>
              <p className="text-xs text-[#5F574D] mt-1 leading-relaxed">
                When weaving and finishing are complete, your rug undergoes master inspection. Once passed, we notify you with a secure link to settle Stage 2 before air/surface courier dispatch.
              </p>
            </div>
          </div>

          {/* Stage 3 */}
          <div className="flex items-start gap-3.5 p-3.5 rounded-md bg-white border border-[#E2D9CB]">
            <div className="w-8 h-8 rounded-full bg-[#2C6E49]/15 text-[#2C6E49] flex items-center justify-center shrink-0 mt-0.5 font-serif font-semibold text-sm">
              3
            </div>
            <div>
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1F1B16]">
                  Stage 3: Post-Delivery Completion (10%)
                </h4>
                <span className="text-[10px] font-mono text-[#2C6E49] font-medium">7 Days Post-Delivery</span>
              </div>
              <p className="text-xs text-[#5F574D] mt-1 leading-relaxed">
                Delivered straight to your residence. Unroll, admire the texture under your natural room lighting, and complete the final 10% within 7 days of verified delivery.
              </p>
            </div>
          </div>
        </div>

        {/* Quiet Luxury Guarantee Footer */}
        <div className="mt-6 pt-4 border-t border-[#E2D9CB] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#5F574D]">
          <span className="flex items-center gap-1.5 font-medium text-[#1F1B16]">
            <ShieldCheck className="w-4 h-4 text-[#2C6E49]" />
            100% Direct Atelier &bull; Zero APR &bull; No Debt
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs uppercase tracking-wider font-semibold text-[#1B2A41] hover:underline"
          >
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

