"use client";

import { useState, useEffect } from "react";
import { Tag, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { validateStorefrontCoupon } from "@/actions/coupon";
import { PricingEngineLineItem } from "@/lib/checkout/pricing-engine";

interface CouponInputProps {
    lines: PricingEngineLineItem[];
    currency?: string;
    destinationCountry?: string;
    initialCode?: string | null;
    onApplyCoupon: (code: string, discountInfo: {
        code: string;
        couponId: string;
        type: string;
        discountAmount: number;
        freeShipping: boolean;
        savingsFormatted: string;
    }) => void;
    onRemoveCoupon: () => void;
    appliedCode?: string | null;
    appliedDiscountFormatted?: string | null;
    className?: string;
}

export function CouponInput({
    lines,
    currency = "INR",
    destinationCountry = "IN",
    initialCode,
    onApplyCoupon,
    onRemoveCoupon,
    appliedCode,
    appliedDiscountFormatted,
    className = "",
}: CouponInputProps) {
    const [code, setCode] = useState(initialCode || "");
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Auto-apply initial code (e.g. from ?coupon=URL param) if provided and not yet applied
    useEffect(() => {
        if (initialCode && !appliedCode && lines.length > 0) {
            void handleApply(initialCode);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialCode]);

    const handleApply = async (codeToApply?: string) => {
        const clean = (codeToApply || code).trim().toUpperCase();
        if (!clean) {
            setErrorMessage("Please enter a coupon code");
            return;
        }

        setIsLoading(true);
        setErrorMessage(null);

        const res = await validateStorefrontCoupon({
            code: clean,
            lines,
            currency,
            destinationCountry,
        });

        if (res.success && res.data) {
            toast.success(res.message);
            onApplyCoupon(clean, res.data);
            setCode("");
            setErrorMessage(null);
        } else {
            setErrorMessage(res.error || "Invalid coupon code");
        }
        setIsLoading(false);
    };

    const handleRemove = () => {
        onRemoveCoupon();
        setCode("");
        setErrorMessage(null);
        toast.info("Coupon removed.");
    };

    return (
        <div className={`space-y-2 ${className}`}>
            {appliedCode ? (
                <div className="flex items-center justify-between p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl transition-all">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800">
                            <Tag className="w-4 h-4" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-xs sm:text-sm text-emerald-950 tracking-wider">
                                    {appliedCode}
                                </span>
                                <Badge className="bg-emerald-600 text-white text-[10px] px-1.5 py-0.5">
                                    Applied
                                </Badge>
                            </div>
                            {appliedDiscountFormatted && (
                                <p className="text-xs text-emerald-700 font-medium mt-0.5">
                                    You save {appliedDiscountFormatted} on this order
                                </p>
                            )}
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemove}
                        className="h-8 w-8 p-0 text-stone-400 hover:text-stone-700 hover:bg-emerald-100/50 rounded-full"
                        title="Remove coupon"
                    >
                        <X className="w-4 h-4" />
                    </Button>
                </div>
            ) : (
                <div>
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                            <Input
                                placeholder="Referral / promo code"
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value.toUpperCase());
                                    if (errorMessage) setErrorMessage(null);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        void handleApply();
                                    }
                                }}
                                className="pl-9 font-mono uppercase text-xs sm:text-sm bg-white border-stone-200 rounded-lg focus-visible:ring-stone-400"
                            />
                        </div>

                        <Button
                            type="button"
                            onClick={() => void handleApply()}
                            disabled={isLoading || !code.trim() || lines.length === 0}
                            className="bg-stone-900 text-white hover:bg-stone-800 text-xs sm:text-sm px-4 h-10 rounded-lg shrink-0"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                "Apply"
                            )}
                        </Button>
                    </div>

                    {errorMessage && (
                        <p className="text-xs text-red-600 font-medium mt-1.5 flex items-center gap-1.5 animate-in fade-in">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600 inline-block" />
                            {errorMessage}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
