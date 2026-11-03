"use client";

import React, { useEffect, useState } from "react";
import { Loader2, AlertCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RazorpayPaymentAdapterProps {
  orderId: string;
  orderNumber: number | string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  amount: number;
  amountFormatted: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: (response: {
    paymentId: string;
    razorpayOrderId: string;
    signature: string;
  }) => void;
  onCancel: () => void;
}

export default function RazorpayPaymentAdapter({
  orderId,
  orderNumber,
  razorpayOrderId,
  razorpayKeyId,
  amount,
  amountFormatted,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onCancel,
}: RazorpayPaymentAdapterProps) {
  const [isLoadingScript, setIsLoadingScript] = useState(true);
  const [scriptError, setScriptError] = useState<string | null>(null);

  useEffect(() => {
    // Check if script is already injected
    if ((window as any).Razorpay) {
      setIsLoadingScript(false);
      openRazorpay();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      setIsLoadingScript(false);
      openRazorpay();
    };
    script.onerror = () => {
      setIsLoadingScript(false);
      setScriptError("Failed to load Razorpay secure checkout script. Please disable ad-blockers and try again.");
    };

    document.body.appendChild(script);

    return () => {
      // Don't remove script to allow caching across retries
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openRazorpay = () => {
    if (!(window as any).Razorpay) return;

    const options = {
      key: razorpayKeyId,
      amount: Math.round(amount * 100),
      currency: "INR",
      name: "Knotiq Rugs",
      description: `Order #${orderNumber}`,
      image: "https://www.knotiqrugs.com/favicon.ico",
      order_id: razorpayOrderId,
      handler: function (response: any) {
        onSuccess({
          paymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          signature: response.razorpay_signature,
        });
      },
      prefill: {
        name: customerName,
        email: customerEmail,
        contact: customerPhone,
      },
      notes: {
        orderId,
        orderNumber: String(orderNumber),
      },
      theme: {
        color: "#1F1B16",
      },
      modal: {
        ondismiss: function () {
          // Modal closed without completing payment
        },
      },
    };

    try {
      const rzpInstance = new (window as any).Razorpay(options);
      rzpInstance.open();
    } catch (err: any) {
      console.error("Error opening Razorpay checkout:", err);
      setScriptError("Error opening Razorpay payment window: " + (err.message || "Unknown"));
    }
  };

  return (
    <div className="p-5 sm:p-6 rounded-xl border border-line bg-surface-raised space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <div>
          <h3 className="font-serif font-medium text-ink text-sm sm:text-base">
            Razorpay Domestic Payment
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Order #{orderNumber} • Amount: <strong className="text-ink">{amountFormatted}</strong>
          </p>
        </div>
        <ShieldCheck className="w-5 h-5 text-accent-gold" />
      </div>

      {isLoadingScript ? (
        <div className="py-8 flex flex-col items-center justify-center gap-3 text-ink-muted">
          <Loader2 className="w-6 h-6 animate-spin text-accent-gold" />
          <p className="text-xs">Connecting to Razorpay gateway...</p>
        </div>
      ) : scriptError ? (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{scriptError}</span>
        </div>
      ) : (
        <div className="py-4 text-center space-y-3">
          <p className="text-xs text-ink-muted leading-relaxed">
            The secure Razorpay payment window has been launched. If it was closed or blocked by your browser, click below to reopen.
          </p>
          <Button
            type="button"
            onClick={openRazorpay}
            className="bg-ink hover:bg-ink/90 text-surface px-6 py-2 text-xs sm:text-sm font-medium rounded-lg h-10"
          >
            Reopen Payment Window ({amountFormatted})
          </Button>
        </div>
      )}

      <div className="pt-2 flex justify-start">
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-ink-muted hover:text-ink font-medium"
        >
          Cancel &amp; Select Different Method
        </button>
      </div>
    </div>
  );
}

