"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { CreditCard, Loader2 } from "lucide-react";
import { recordPayoutAction } from "@/actions/referral";

interface RecordPayoutDialogProps {
  referrerId: string;
  referrerName: string;
  availableBalanceInr: number;
  defaultMethod?: string | null;
  onSuccess?: () => void;
}

export function RecordPayoutDialog({
  referrerId,
  referrerName,
  availableBalanceInr,
  defaultMethod = "BANK_TRANSFER",
  onSuccess,
}: RecordPayoutDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [amount, setAmount] = useState(availableBalanceInr > 0 ? availableBalanceInr.toString() : "1000");
  const [method, setMethod] = useState<"BANK_TRANSFER" | "UPI" | "PAYPAL" | "STORE_CREDIT">(
    (defaultMethod as any) || "BANK_TRANSFER"
  );
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error("Please enter a valid payout amount.");
      return;
    }
    if (!reference.trim()) {
      toast.error("Please enter a transaction reference or UTR number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await recordPayoutAction({
        referrerId,
        amount: numAmount,
        currency: "INR",
        method,
        reference: reference.trim(),
        note: note ? note.trim() : undefined,
      });

      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        setReference("");
        setNote("");
        if (onSuccess) onSuccess();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to record payout.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          className="bg-[#1B2A41] hover:bg-[#2A3E5D] text-white flex items-center gap-1.5 text-xs"
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Record Payout</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md bg-[#FAF7F2] border-stone-200">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl text-[#1F1B16] flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#A88A4E]" />
            <span>Record Partner Payout</span>
          </DialogTitle>
          <p className="text-xs text-stone-500">
            Payee: <strong className="text-stone-800">{referrerName}</strong> &bull; Available Balance:{" "}
            <strong className="text-emerald-700">₹{availableBalanceInr.toLocaleString("en-IN")}</strong>
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-stone-700">Payout Amount (INR) *</Label>
            <Input
              type="number"
              step="0.01"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="bg-white border-stone-300 font-mono text-base font-semibold"
            />
            {availableBalanceInr > 0 && (
              <button
                type="button"
                onClick={() => setAmount(availableBalanceInr.toString())}
                className="text-[11px] text-[#A88A4E] hover:underline font-medium"
              >
                Set to full available balance (₹{availableBalanceInr.toLocaleString("en-IN")})
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-stone-700">Transfer Method *</Label>
            <Select value={method} onValueChange={(val: any) => setMethod(val)}>
              <SelectTrigger className="bg-white border-stone-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BANK_TRANSFER">Bank Transfer / NEFT / IMPS</SelectItem>
                <SelectItem value="UPI">UPI Transaction</SelectItem>
                <SelectItem value="PAYPAL">PayPal</SelectItem>
                <SelectItem value="STORE_CREDIT">Store Credit Issued</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-stone-700">Transaction Reference / UTR *</Label>
            <Input
              placeholder="e.g. UTR3849182749 or PayPal Tx ID"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              required
              className="bg-white border-stone-300 font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-stone-700">Payout Notes (Optional)</Label>
            <Textarea
              placeholder="e.g. Monthly influencer commission settlement for October."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="bg-white border-stone-300 text-xs min-h-[60px]"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#1B2A41] hover:bg-[#2A3E5D] text-white flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Recording Payout...</span>
                </>
              ) : (
                <span>Confirm & Record</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

