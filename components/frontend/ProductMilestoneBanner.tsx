"use client";

import { useState } from "react";
import { Sparkles, HelpCircle } from "lucide-react";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import { MilestonePlanExplainerDialog } from "@/components/checkout/MilestonePlanExplainerDialog";

interface ProductMilestoneBannerProps {
  price: number;
  isPriced: boolean;
  isCustomSize?: boolean;
  isSampleSize?: boolean;
}

export function ProductMilestoneBanner({
  price,
  isPriced,
  isCustomSize = false,
  isSampleSize = false,
}: ProductMilestoneBannerProps) {
  const [isExplainerOpen, setIsExplainerOpen] = useState(false);

  if (!isPriced || price <= 0) return null;

  if (isSampleSize) {
    return (
      <div className="mt-3 p-3 bg-surface border border-line rounded-xs text-[11px] text-ink-muted flex items-center justify-between">
        <span>Staged milestone payment (50% / 40% / 10%) is valid for all standard rug sizes. Sample swatches are payable in full.</span>
        <button
          type="button"
          onClick={() => setIsExplainerOpen(true)}
          className="text-accent-navy hover:underline shrink-0 ml-2 font-medium cursor-pointer"
        >
          How it works
        </button>
        <MilestonePlanExplainerDialog
          isOpen={isExplainerOpen}
          onClose={() => setIsExplainerOpen(false)}
        />
      </div>
    );
  }

  if (isCustomSize) {
    return (
      <div className="mt-3 p-3 bg-surface border border-line rounded-xs text-[11px] text-ink-muted flex items-center justify-between">
        <span>Staged milestone payment (50% / 40% / 10%) is available for standard catalog sizes.</span>
        <button
          type="button"
          onClick={() => setIsExplainerOpen(true)}
          className="text-accent-navy hover:underline shrink-0 ml-2 font-medium cursor-pointer"
        >
          How it works
        </button>
        <MilestonePlanExplainerDialog
          isOpen={isExplainerOpen}
          onClose={() => setIsExplainerOpen(false)}
        />
      </div>
    );
  }

  const stage1Deposit = price * 0.5;

  return (
    <>
      <div className="mt-3 p-3.5 bg-surface border border-line rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
        <div className="flex items-start gap-2.5">
          <div className="w-5 h-5 rounded-full bg-accent-gold/20 text-accent-gold flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-3 h-3" />
          </div>
          <div>
            <p className="text-xs font-semibold text-ink">
              Pay in 3 stages: 50% now &bull; 40% before dispatch &bull; 10% after delivery
            </p>
            <p className="text-[11px] text-ink-muted mt-0.5 flex items-center gap-1.5 flex-wrap">
              <span>Pay deposit of</span>
              <ClientSafePrice
                amount={stage1Deposit}
                isPriceVisible={true}
                className="font-semibold text-ink inline-block"
              />
              <span>today to begin weaving. Zero interest.</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExplainerOpen(true)}
          className="text-xs uppercase tracking-wider font-semibold text-accent-navy hover:underline shrink-0 self-start sm:self-auto cursor-pointer"
        >
          How it works
        </button>
      </div>

      <MilestonePlanExplainerDialog
        isOpen={isExplainerOpen}
        onClose={() => setIsExplainerOpen(false)}
      />
    </>
  );
}

