"use client";

import React, { useState } from "react";
import { loadStripe, StripeElementsOptions } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StripeCheckoutFormProps {
  orderId: string;
  orderNumber: number | string;
  amountFormatted: string;
  onSuccess: (paymentIntentId: string) => void;
  onCancel: () => void;
}

function StripeCheckoutForm({
  orderId,
  orderNumber,
  amountFormatted,
  onSuccess,
  onCancel,
}: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const returnUrl = `${window.location.origin}/orders/${orderId}?status=success`;
      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: returnUrl,
        },
        redirect: "if_required",
      });

      if (result.error) {
        setErrorMessage(result.error.message || "Payment authorization failed");
        setIsSubmitting(false);
      } else if (result.paymentIntent && result.paymentIntent.status === "succeeded") {
        onSuccess(result.paymentIntent.id);
      } else if (result.paymentIntent && result.paymentIntent.status === "processing") {
        onSuccess(result.paymentIntent.id);
      } else {
        // Redirect will happen or status is pending
        setIsSubmitting(false);
      }
    } catch (err: any) {
      console.error("Stripe confirmPayment error:", err);
      setErrorMessage(err.message || "An unexpected payment error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement
        options={{
          layout: "tabs",
        }}
      />

      {errorMessage && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="text-xs text-ink-muted hover:text-ink font-medium"
        >
          Cancel &amp; Select Different Method
        </button>

        <Button
          type="submit"
          disabled={!stripe || !elements || isSubmitting}
          className="bg-ink hover:bg-ink/90 text-surface px-8 py-2 text-xs sm:text-sm font-medium rounded-lg h-11 flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-accent-gold" />
              <span>Authorizing payment...</span>
            </>
          ) : (
            <span>Pay {amountFormatted}</span>
          )}
        </Button>
      </div>
    </form>
  );
}

interface StripePaymentAdapterProps {
  clientSecret: string;
  publishableKey: string;
  orderId: string;
  orderNumber: number | string;
  amountFormatted: string;
  onSuccess: (paymentIntentId: string) => void;
  onCancel: () => void;
}

export default function StripePaymentAdapter({
  clientSecret,
  publishableKey,
  orderId,
  orderNumber,
  amountFormatted,
  onSuccess,
  onCancel,
}: StripePaymentAdapterProps) {
  const [stripePromise] = useState(() => loadStripe(publishableKey));

  const options: StripeElementsOptions = {
    clientSecret,
    appearance: {
      theme: "stripe",
      variables: {
        colorPrimary: "#1F1B16",
        colorBackground: "#FFFFFF",
        colorText: "#1F1B16",
        colorDanger: "#b91c1c",
        fontFamily: "var(--font-sans, system-ui, sans-serif)",
        borderRadius: "8px",
      },
    },
  };

  return (
    <div className="p-5 sm:p-6 rounded-xl border border-line bg-surface-raised space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <div>
          <h3 className="font-serif font-medium text-ink text-sm sm:text-base">
            Secure Card &amp; Wallet Payment
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Order #{orderNumber} • Amount: <strong className="text-ink">{amountFormatted}</strong>
          </p>
        </div>
        <ShieldCheck className="w-5 h-5 text-accent-gold" />
      </div>

      <Elements stripe={stripePromise} options={options}>
        <StripeCheckoutForm
          orderId={orderId}
          orderNumber={orderNumber}
          amountFormatted={amountFormatted}
          onSuccess={onSuccess}
          onCancel={onCancel}
        />
      </Elements>
    </div>
  );
}

