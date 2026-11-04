"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  MessageSquare,
  DollarSign,
  Loader2,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  triggerMilestoneStage2Action,
  triggerMilestoneStage3Action,
  getMilestoneWhatsAppTextAction,
  markMilestoneInstallmentPaidAction,
} from "@/actions/admin-orders";

interface AdminMilestoneCardProps {
  order: {
    id: string;
    orderNumber: number;
    currency: string;
    totalAmount: number;
    paymentPlan?: {
      id: string;
      status: string;
      totalCents: number;
      currency: string;
      installments: Array<{
        id: string;
        stage: number;
        percent: number;
        amountDecimal: number;
        amountCents: number;
        currency: string;
        status: string;
        dueTrigger: string;
        dueAt: string | null;
        paidAt: string | null;
        paymentLinkToken: string | null;
      }>;
      events?: Array<{
        id: string;
        actor: string;
        type: string;
        createdAt: string;
        metadata: any;
      }>;
    };
  };
}

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export default function AdminMilestoneCard({ order }: AdminMilestoneCardProps) {
  const plan = order.paymentPlan;
  if (!plan) return null;

  const [isProcessingStage2, setIsProcessingStage2] = useState(false);
  const [isProcessingStage3, setIsProcessingStage3] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [manualModalStage, setManualModalStage] = useState<{ installmentId: string; stage: number } | null>(null);
  const [manualRef, setManualRef] = useState("");
  const [isSubmittingManual, setIsSubmittingManual] = useState(false);

  const stage2 = plan.installments.find((i) => i.stage === 2);
  const stage3 = plan.installments.find((i) => i.stage === 3);

  const isStage2Paid = stage2?.status === "PAID";
  const isDispatchUnlocked = isStage2Paid;

  const handleTriggerStage2 = async () => {
    setIsProcessingStage2(true);
    try {
      const res = await triggerMilestoneStage2Action(order.id);
      if (res.success) {
        toast.success(res.message);
        window.location.reload();
      } else {
        toast.error(res.error || "Failed to trigger Stage 2");
      }
    } catch {
      toast.error("Error triggering Stage 2");
    } finally {
      setIsProcessingStage2(false);
    }
  };

  const handleTriggerStage3 = async () => {
    setIsProcessingStage3(true);
    try {
      const res = await triggerMilestoneStage3Action(order.id);
      if (res.success) {
        toast.success(res.message);
        window.location.reload();
      } else {
        toast.error(res.error || "Failed to trigger Stage 3");
      }
    } catch {
      toast.error("Error triggering Stage 3");
    } finally {
      setIsProcessingStage3(false);
    }
  };

  const handleCopyWhatsApp = async (stage: number) => {
    try {
      const res = await getMilestoneWhatsAppTextAction(order.id, stage);
      if (res.success && res.whatsappText) {
        await navigator.clipboard.writeText(res.whatsappText);
        toast.success(`Copied Stage ${stage} WhatsApp text to clipboard!`);
      } else {
        toast.error(res.error || "Unable to generate WhatsApp message");
      }
    } catch {
      toast.error("Failed to copy WhatsApp text");
    }
  };

  const handleCopyLink = async (token: string) => {
    const url = `${window.location.origin}/checkout/milestone/${token}`;
    await navigator.clipboard.writeText(url);
    setCopiedToken(token);
    toast.success("Payment link copied to clipboard!");
    setTimeout(() => setCopiedToken(null), 2500);
  };

  const handleMarkManualPaid = async () => {
    if (!manualModalStage || !manualRef.trim()) {
      toast.error("Please enter a transaction reference / bank notes");
      return;
    }

    setIsSubmittingManual(true);
    try {
      const res = await markMilestoneInstallmentPaidAction({
        installmentId: manualModalStage.installmentId,
        referenceNumber: manualRef.trim(),
        notes: `Admin manual reconciliation for Stage ${manualModalStage.stage}`,
      });

      if (res.success) {
        toast.success(res.message);
        setManualModalStage(null);
        setManualRef("");
        window.location.reload();
      } else {
        toast.error(res.error || "Failed to mark paid");
      }
    } catch {
      toast.error("Error settling installment");
    } finally {
      setIsSubmittingManual(false);
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-5 shadow-xs space-y-5">
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-border gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center font-bold text-xs">
            3P
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              Atelier Milestone Payment Plan (50% / 40% / 10%)
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-medium">
                {plan.status}
              </span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Direct atelier installments &bull; Zero credit provider risk
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs">
          <span className="text-muted-foreground block">Balance Pending</span>
          <span className="font-semibold text-foreground text-sm font-mono">
            {(() => {
              const paidCents = (plan.installments || [])
                .filter((i: any) => i.status === "PAID")
                .reduce((sum: number, i: any) => sum + (i.amountCents || 0), 0);
              const remainingBalanceCents = Math.max(0, (plan.totalCents || 0) - paidCents);
              return formatMoney(remainingBalanceCents / 100, order.currency);
            })()}
          </span>
        </div>
      </div>

      {/* Dispatch Guard Banner */}
      {isDispatchUnlocked ? (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700" />
          <div>
            <p className="font-semibold text-emerald-950">Dispatch Guard: UNLOCKED</p>
            <p className="text-[11px] text-emerald-800 mt-0.5">
              Stage 2 (40% Pre-Dispatch) is fully settled. Order is verified and authorized for courier crating and dispatch.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold text-amber-950">Dispatch Guard: STRICTLY BLOCKED</p>
            <p className="text-[11px] text-amber-800 mt-0.5">
              Order cannot be marked SHIPPED until Stage 2 (40%) pre-dispatch installment is settled by the buyer.
            </p>
          </div>
        </div>
      )}

      {/* 3 Installments Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {plan.installments.map((inst) => {
          const isPaid = inst.status === "PAID";
          const isDue = inst.status === "DUE";
          return (
            <div
              key={inst.id}
              className={`p-4 rounded-lg border text-xs space-y-2.5 ${
                isPaid
                  ? "border-emerald-200 bg-emerald-50/40"
                  : isDue
                  ? "border-amber-300 bg-amber-50/30"
                  : "border-border bg-muted/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                  STAGE {inst.stage} ({inst.percent}%)
                </span>
                {isPaid ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> PAID
                  </span>
                ) : isDue ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700 text-[11px]">
                    <Clock className="w-3.5 h-3.5" /> DUE NOW
                  </span>
                ) : (
                  <span className="text-[11px] text-muted-foreground">SCHEDULED</span>
                )}
              </div>

              <div>
                <p className="font-serif text-lg font-bold text-foreground">
                  {formatMoney(Number(inst.amountDecimal), inst.currency)}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {inst.stage === 1 && "Atelier Deposit (50%)"}
                  {inst.stage === 2 && "Pre-Dispatch Settlement (40%)"}
                  {inst.stage === 3 && "Post-Delivery Completion (10%)"}
                </p>
              </div>

              {/* Action Buttons Per Installment */}
              <div className="pt-2 border-t border-border/60 space-y-1.5">
                {/* Stage 2 Actions */}
                {inst.stage === 2 && (
                  <>
                    {!isPaid && !isDue && (
                      <Button
                        size="sm"
                        onClick={handleTriggerStage2}
                        disabled={isProcessingStage2}
                        className="w-full text-xs h-8 bg-stone-900 text-white hover:bg-stone-800"
                      >
                        {isProcessingStage2 ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                        ) : (
                          <Send className="w-3.5 h-3.5 mr-1.5" />
                        )}
                        Rug Ready: Trigger Stage 2
                      </Button>
                    )}

                    {isDue && inst.paymentLinkToken && (
                      <div className="space-y-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyLink(inst.paymentLinkToken!)}
                          className="w-full text-xs h-7.5"
                        >
                          {copiedToken === inst.paymentLinkToken ? (
                            <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 mr-1" />
                          )}
                          Copy Payment Link
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyWhatsApp(2)}
                          className="w-full text-xs h-7.5 text-emerald-800 border-emerald-300 hover:bg-emerald-50"
                        >
                          <MessageSquare className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          Copy WhatsApp Text
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setManualModalStage({ installmentId: inst.id, stage: 2 })}
                          className="w-full text-xs h-7 text-muted-foreground hover:text-foreground"
                        >
                          Mark Paid (Wire/Manual)
                        </Button>
                      </div>
                    )}
                  </>
                )}

                {/* Stage 3 Actions */}
                {inst.stage === 3 && (
                  <>
                    {!isPaid && !isDue && (
                      <Button
                        size="sm"
                        onClick={handleTriggerStage3}
                        disabled={isProcessingStage3}
                        className="w-full text-xs h-8 bg-stone-900 text-white hover:bg-stone-800"
                      >
                        {isProcessingStage3 ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                        ) : (
                          <Send className="w-3.5 h-3.5 mr-1.5" />
                        )}
                        Delivered: Trigger Stage 3
                      </Button>
                    )}

                    {isDue && inst.paymentLinkToken && (
                      <div className="space-y-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyLink(inst.paymentLinkToken!)}
                          className="w-full text-xs h-7.5"
                        >
                          {copiedToken === inst.paymentLinkToken ? (
                            <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 mr-1" />
                          )}
                          Copy Payment Link
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyWhatsApp(3)}
                          className="w-full text-xs h-7.5 text-emerald-800 border-emerald-300 hover:bg-emerald-50"
                        >
                          <MessageSquare className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          Copy WhatsApp Text
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setManualModalStage({ installmentId: inst.id, stage: 3 })}
                          className="w-full text-xs h-7 text-muted-foreground hover:text-foreground"
                        >
                          Mark Paid (Wire/Manual)
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Manual Settlement Dialog */}
      {manualModalStage && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card rounded-lg border border-border p-5 max-w-sm w-full space-y-4 shadow-xl">
            <h3 className="font-semibold text-foreground text-sm">
              Mark Stage {manualModalStage.stage} Paid (Manual / Wire)
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Record a manual settlement (e.g. wire transfer, direct bank cheque, or cash adjustment).
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Transaction / Reference Number</label>
              <Input
                value={manualRef}
                onChange={(e) => setManualRef(e.target.value)}
                placeholder="e.g. HDFC-RTGS-98214"
                className="text-xs h-9"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setManualModalStage(null)}
                className="text-xs h-8"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleMarkManualPaid}
                disabled={isSubmittingManual || !manualRef.trim()}
                className="text-xs h-8 bg-stone-900 text-white hover:bg-stone-800"
              >
                {isSubmittingManual ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                Confirm Settlement
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

