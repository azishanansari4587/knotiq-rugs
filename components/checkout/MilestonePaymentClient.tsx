"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldCheck, CreditCard, Lock, Loader2, ArrowRight, Sparkles, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { initiateInstallmentPayment, verifyMilestoneRazorpayPayment, verifyMilestoneStripePayment } from "@/actions/milestone-payment";

interface MilestonePaymentClientProps {
  token: string;
  installment: {
    id: string;
    stage: number;
    stageEnum: string;
    percent: number;
    amountDecimal: number;
    amountCents: number;
    currency: string;
    status: string;
    dueTrigger: string;
    dueAt: string | null;
    paidAt: string | null;
  };
  order: {
    id: string;
    orderNumber: number;
    currency: string;
    totalAmount: number;
    amountPaidDecimal: number;
    balanceDecimal: number;
    status: string;
    customerName: string;
    customerEmail: string | null;
    items: Array<{
      name: string;
      size: string | null;
      color: string | null;
      quantity: number;
      price: number;
      image: string | null;
    }>;
  };
  stagesSummary: Array<{
    stage: number;
    percent: number;
    amountDecimal: number;
    status: string;
    dueTrigger: string;
  }>;
}

function formatMoney(amount: number, currency: string) {
  try {
    const isZeroDecimal = ["JPY", "KRW"].includes(currency.toUpperCase());
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
  }
}

function StripeMilestoneForm({
  clientSecret,
  publishableKey,
  token,
  amount,
  currency,
  stage,
}: {
  clientSecret: string;
  publishableKey: string;
  token: string;
  amount: number;
  currency: string;
  stage: number;
}) {
  const stripePromise = loadStripe(publishableKey);

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: "flat",
          variables: {
            colorPrimary: "#1F1B16",
            colorBackground: "#FFFFFF",
            colorText: "#1F1B16",
            colorDanger: "#B5573A",
            fontFamily: "Inter, sans-serif",
            borderRadius: "6px",
          },
        },
      }}
    >
      <StripeCheckoutButton token={token} amount={amount} currency={currency} stage={stage} />
    </Elements>
  );
}

function StripeCheckoutButton({
  token,
  amount,
  currency,
  stage,
}: {
  token: string;
  amount: number;
  currency: string;
  stage: number;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsSubmitting(true);
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      if (error) {
        toast.error(error.message || "Payment authorization failed");
        setIsSubmitting(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === "succeeded") {
        const verifyRes = await verifyMilestoneStripePayment({
          token,
          paymentIntentId: paymentIntent.id,
        });

        if (verifyRes.success) {
          toast.success(`Stage ${stage} payment confirmed!`);
          window.location.reload();
        } else {
          toast.error(verifyRes.error || "Payment verification pending.");
          window.location.reload();
        }
      }
    } catch (err: any) {
      toast.error(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      <PaymentElement />
      <Button
        type="submit"
        disabled={isSubmitting || !stripe || !elements}
        className="w-full bg-[#1F1B16] hover:bg-[#111C2E] text-[#FAF7F2] py-6 text-sm uppercase tracking-wider font-medium rounded-md transition-colors"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            Authorizing...
          </>
        ) : (
          `Pay Stage ${stage} • ${formatMoney(amount, currency)}`
        )}
      </Button>
    </form>
  );
}

export default function MilestonePaymentClient({
  token,
  installment,
  order,
  stagesSummary,
}: MilestonePaymentClientProps) {
  const [selectedProvider, setSelectedProvider] = useState<"stripe" | "razorpay">("stripe");
  const [isInitiating, setIsInitiating] = useState(false);
  const [stripeSecret, setStripeSecret] = useState<string | null>(null);
  const [stripeKey, setStripeKey] = useState<string | null>(null);
  const [isPaid, setIsPaid] = useState(installment.status === "PAID");

  const stageTitles: Record<number, { title: string; trigger: string; desc: string }> = {
    1: {
      title: "Stage 1: Atelier Deposit (50%)",
      trigger: "Order Confirmation",
      desc: "Allocated to wool sourcing, dye formulation, and loom preparation.",
    },
    2: {
      title: "Stage 2: Pre-Dispatch Settlement (40%)",
      trigger: "Completed & Inspected",
      desc: "Required before the atelier releases your rug for insured global dispatch.",
    },
    3: {
      title: "Stage 3: Post-Delivery Completion (10%)",
      trigger: "7 Days Post-Delivery",
      desc: "Due after you receive and admire your bespoke rug in your space.",
    },
  };

  const handlePayWithRazorpay = async () => {
    setIsInitiating(true);
    try {
      const res = await initiateInstallmentPayment({ token, provider: "razorpay" });
      if (!res.success || !res.razorpayOrderId || !res.razorpayKeyId) {
        toast.error(res.error || "Unable to initialize Razorpay.");
        setIsInitiating(false);
        return;
      }

      const options = {
        key: res.razorpayKeyId,
        amount: res.amount * 100,
        currency: res.currency,
        name: "Knotiq Rugs Atelier",
        description: `Order #${order.orderNumber} - Stage ${installment.stage} (${installment.percent}%)`,
        order_id: res.razorpayOrderId,
        handler: async function (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          try {
            const verifyRes = await verifyMilestoneRazorpayPayment({
              token,
              paymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
            });

            if (verifyRes.success) {
              toast.success(`Stage ${installment.stage} payment received!`);
              setIsPaid(true);
              window.location.reload();
            } else {
              toast.error(verifyRes.error || "Verification issue; please check with concierge.");
            }
          } catch {
            toast.error("Failed to verify Razorpay transaction.");
          }
        },
        prefill: {
          name: order.customerName,
          email: order.customerEmail || "",
        },
        theme: {
          color: "#1F1B16",
        },
        modal: {
          ondismiss: function () {
            setIsInitiating(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err.message || "Failed to start Razorpay checkout");
      setIsInitiating(false);
    }
  };

  const handleStartStripe = async () => {
    if (stripeSecret && stripeKey) return;
    setIsInitiating(true);
    try {
      const res = await initiateInstallmentPayment({ token, provider: "stripe" });
      if (!res.success || !res.clientSecret || !res.publishableKey) {
        toast.error(res.error || "Unable to initialize Stripe.");
        setIsInitiating(false);
        return;
      }

      setStripeSecret(res.clientSecret);
      setStripeKey(res.publishableKey);
    } catch (err: any) {
      toast.error(err.message || "Stripe initialization failed.");
    } finally {
      setIsInitiating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1B16] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Atelier Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block">
            <span className="font-serif text-3xl font-semibold tracking-wider text-[#1F1B16]">
              KNOTIQ
            </span>
            <span className="block text-[10px] uppercase tracking-[0.25em] text-[#5F574D]">
              Atelier Bhadohi
            </span>
          </Link>
          <div className="flex items-center justify-center gap-2 text-xs text-[#5F574D] pt-2">
            <span>Milestone Plan</span>
            <span>&bull;</span>
            <span>Order #{order.orderNumber}</span>
          </div>
        </div>

        {/* Milestone Stage Tracker Card */}
        <div className="bg-[#FFFFFF] border border-[#E2D9CB] rounded-md p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-[#E2D9CB] pb-4">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#A88A4E] font-medium">
                Atelier Payment Progression
              </span>
              <h1 className="font-serif text-2xl font-medium text-[#1F1B16] mt-0.5">
                {stageTitles[installment.stage]?.title || `Stage ${installment.stage}`}
              </h1>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#5F574D] block">Amount Due</span>
              <span className="font-serif text-2xl font-semibold text-[#1F1B16]">
                {formatMoney(installment.amountDecimal, installment.currency)}
              </span>
            </div>
          </div>

          {/* 3-Stage Visual Pipeline */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {stagesSummary.map((st) => {
              const isCurrent = st.stage === installment.stage;
              const isSettled = st.status === "PAID";
              return (
                <div
                  key={st.stage}
                  className={`p-4 rounded-md border transition-all ${
                    isSettled
                      ? "border-[#2C6E49]/30 bg-[#2C6E49]/5"
                      : isCurrent
                      ? "border-[#1F1B16] bg-[#F2ECE2] shadow-xs"
                      : "border-[#E2D9CB] bg-white opacity-60"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-medium text-[#5F574D]">
                      Stage {st.stage} ({st.percent}%)
                    </span>
                    {isSettled ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2C6E49]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                      </span>
                    ) : isCurrent ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B5573A]">
                        <Clock className="w-3.5 h-3.5" /> Due Now
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#5F574D]">Scheduled</span>
                    )}
                  </div>
                  <div className="font-serif text-lg font-semibold text-[#1F1B16]">
                    {formatMoney(st.amountDecimal, installment.currency)}
                  </div>
                  <p className="text-[11px] text-[#5F574D] mt-1 leading-snug">
                    {stageTitles[st.stage]?.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Order Details Preview */}
          <div className="bg-[#FAF7F2] p-4 rounded-md border border-[#E2D9CB] space-y-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#5F574D]">
              Bespoke Piece(s) in this Order
            </span>
            <div className="divide-y divide-[#E2D9CB]">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    {item.image && (
                      <div className="relative w-12 h-12 rounded border border-[#E2D9CB] overflow-hidden shrink-0">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-[#1F1B16]">{item.name}</p>
                      <p className="text-[#5F574D] text-[11px]">
                        {item.size || "Standard Size"} {item.color ? `· ${item.color}` : ""} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium text-[#1F1B16]">
                    {formatMoney(item.price, order.currency)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-[#E2D9CB] text-xs">
              <span className="text-[#5F574D]">Order Total ({order.currency}):</span>
              <span className="font-semibold text-[#1F1B16]">
                {formatMoney(order.totalAmount, order.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Form Card */}
        {isPaid ? (
          <div className="bg-[#FFFFFF] border border-[#2C6E49]/30 rounded-md p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-[#2C6E49]/10 text-[#2C6E49] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-[#1F1B16]">
              Stage {installment.stage} Payment Confirmed
            </h2>
            <p className="text-xs text-[#5F574D] max-w-md mx-auto leading-relaxed">
              {installment.stage === 2
                ? "Your Stage 2 pre-dispatch payment has cleared. Atelier quality dispatch lock is released and tracking details will be emailed momentarily."
                : installment.stage === 3
                ? "Your 3-stage milestone plan is now fully completed. Thank you for collecting with Knotiq Rugs."
                : "Your deposit is received and weaving has commenced."}
            </p>
            <div className="pt-2">
              <Link
                href={`/orders/${order.id}`}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-medium text-[#1B2A41] hover:underline"
              >
                Track Atelier Progress <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#E2D9CB] rounded-md p-6 shadow-sm space-y-6">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#5F574D]">
                Select Secure Payment Option
              </span>
              <h2 className="font-serif text-xl font-medium text-[#1F1B16] mt-0.5">
                Complete Stage {installment.stage} ({formatMoney(installment.amountDecimal, installment.currency)})
              </h2>
            </div>

            {/* Provider Selection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedProvider("stripe");
                  handleStartStripe();
                }}
                className={`p-4 rounded-md border text-left transition-all cursor-pointer ${
                  selectedProvider === "stripe"
                    ? "border-[#1F1B16] bg-[#F2ECE2]"
                    : "border-[#E2D9CB] bg-white hover:border-[#C4B9A7]"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <CreditCard className="w-4 h-4 text-[#1B2A41]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#1F1B16]">
                    Global Card / Apple Pay
                  </span>
                </div>
                <p className="text-[11px] text-[#5F574D]">
                  Stripe 256-bit encrypted checkout with Visa, Mastercard, Amex, Apple Pay & Google Pay.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedProvider("razorpay");
                  handlePayWithRazorpay();
                }}
                className={`p-4 rounded-md border text-left transition-all cursor-pointer ${
                  selectedProvider === "razorpay"
                    ? "border-[#1F1B16] bg-[#F2ECE2]"
                    : "border-[#E2D9CB] bg-white hover:border-[#C4B9A7]"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base">🇮🇳</span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#1F1B16]">
                    Razorpay (India UPI / Cards)
                  </span>
                </div>
                <p className="text-[11px] text-[#5F574D]">
                  Instant domestic settlement via UPI (Google Pay, PhonePe, Paytm), NetBanking, or Cards.
                </p>
              </button>
            </div>

            {/* Provider Form Area */}
            {selectedProvider === "stripe" && (
              <div className="pt-2">
                {stripeSecret && stripeKey ? (
                  <StripeMilestoneForm
                    clientSecret={stripeSecret}
                    publishableKey={stripeKey}
                    token={token}
                    amount={installment.amountDecimal}
                    currency={installment.currency}
                    stage={installment.stage}
                  />
                ) : (
                  <Button
                    onClick={handleStartStripe}
                    disabled={isInitiating}
                    className="w-full bg-[#1F1B16] hover:bg-[#111C2E] text-[#FAF7F2] py-6 text-sm uppercase tracking-wider font-medium rounded-md"
                  >
                    {isInitiating ? (
                      <>
                        <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                        Preparing Secure Terminal...
                      </>
                    ) : (
                      `Pay with Card • ${formatMoney(installment.amountDecimal, installment.currency)}`
                    )}
                  </Button>
                )}
              </div>
            )}

            {selectedProvider === "razorpay" && (
              <div className="pt-2">
                <Button
                  onClick={handlePayWithRazorpay}
                  disabled={isInitiating}
                  className="w-full bg-[#1F1B16] hover:bg-[#111C2E] text-[#FAF7F2] py-6 text-sm uppercase tracking-wider font-medium rounded-md"
                >
                  {isInitiating ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Opening Razorpay...
                    </>
                  ) : (
                    `Pay via UPI / NetBanking • ${formatMoney(installment.amountDecimal, installment.currency)}`
                  )}
                </Button>
              </div>
            )}

            {/* Trust Badges & Direct Atelier Notice */}
            <div className="pt-4 border-t border-[#E2D9CB] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#5F574D] gap-2">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2C6E49]" />
                Zero interest, zero markup &bull; Direct Atelier Collection
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#5F574D]" />
                256-Bit SSL Encrypted
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

