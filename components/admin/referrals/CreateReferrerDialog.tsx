"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { UserPlus, AlertTriangle, Sparkles, Loader2 } from "lucide-react";
import { createReferrerAction } from "@/actions/referral";
import { ReferrerType, ReferrerStatus } from "@/lib/referral/types";

interface CreateReferrerDialogProps {
  onSuccess?: () => void;
}

export function CreateReferrerDialog({ onSuccess }: CreateReferrerDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+971 ");
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [country, setCountry] = useState("India");
  const [type, setType] = useState<ReferrerType>(ReferrerType.INFLUENCER);
  const [customCode, setCustomCode] = useState("");
  const [buyerDiscountPct, setBuyerDiscountPct] = useState(10);
  const [commissionPct, setCommissionPct] = useState(15);
  const [excludeCustomRugs, setExcludeCustomRugs] = useState(true);
  const [firstOrderOnly, setFirstOrderOnly] = useState(false);
  const [allowStacking, setAllowStacking] = useState(true);
  const [payoutMethod, setPayoutMethod] = useState<"BANK_TRANSFER" | "UPI" | "PAYPAL" | "STORE_CREDIT">("BANK_TRANSFER");
  const [payoutDetails, setPayoutDetails] = useState("");
  const [notes, setNotes] = useState("");

  // Live auto-code suggestion
  const suggestedCode = name.trim()
    ? `${name.trim().split(" ")[0].toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)}${buyerDiscountPct}`
    : "REF10";

  const effectiveCode = customCode.trim() ? customCode.trim().toUpperCase() : suggestedCode;

  // Margin calculation
  const combinedPct = Number(buyerDiscountPct) + Number(commissionPct);
  const isMarginWarning = combinedPct > 30;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      toast.error("Please fill in Name, Email, and Phone number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createReferrerAction({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        whatsappOptIn,
        country,
        type,
        customCode: customCode.trim() ? customCode.trim().toUpperCase() : undefined,
        buyerDiscountPct: Number(buyerDiscountPct),
        commissionPct: Number(commissionPct),
        rules: {
          excludeCustomRugs,
          firstOrderOnly,
          perBuyerUsageLimit: 1,
          allowedCurrencies: ["INR", "AED", "GBP", "USD", "CAD", "AUD", "EUR"],
          allowStacking,
        },
        payoutMethod,
        payoutDetails: payoutDetails ? { details: payoutDetails } : undefined,
        notes: notes ? notes.trim() : undefined,
        status: ReferrerStatus.ACTIVE,
      });

      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        // Reset form
        setName("");
        setEmail("");
        setPhone("+971 ");
        setCustomCode("");
        setNotes("");
        setPayoutDetails("");
        if (onSuccess) onSuccess();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to create referrer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#1B2A41] hover:bg-[#2A3E5D] text-white flex items-center gap-2 shadow-sm">
          <UserPlus className="w-4 h-4" />
          <span>Add New Partner</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF7F2] border-stone-200">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-[#1F1B16] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#A88A4E]" />
            <span>Create Partner / Referrer Profile</span>
          </DialogTitle>
          <p className="text-xs text-stone-500">
            Generate a unique referral promo code, assign commission rates, and enable partner tracking.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          {/* Basic Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-stone-700">Full Name *</Label>
              <Input
                placeholder="e.g. Aamna Khan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-white border-stone-300"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-stone-700">Email Address *</Label>
              <Input
                type="email"
                placeholder="partner@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-white border-stone-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-stone-700">Phone (E.164) *</Label>
              <Input
                placeholder="+971544829117"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="bg-white border-stone-300 font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-stone-700">Country</Label>
              <Input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="bg-white border-stone-300"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-stone-700">Partner Type</Label>
              <Select value={type} onValueChange={(val) => setType(val as ReferrerType)}>
                <SelectTrigger className="bg-white border-stone-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ReferrerType.INFLUENCER}>Influencer / Creator</SelectItem>
                  <SelectItem value={ReferrerType.DESIGNER}>Interior Designer / Architect</SelectItem>
                  <SelectItem value={ReferrerType.PARTNER}>Trade Partner</SelectItem>
                  <SelectItem value={ReferrerType.CUSTOMER}>VIP Customer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-stone-100/70 border border-stone-200 rounded-lg">
            <div>
              <p className="text-xs font-medium text-stone-900">WhatsApp Dispatch Opt-In</p>
              <p className="text-[11px] text-stone-500">Automatically dispatch order commission notifications via WhatsApp</p>
            </div>
            <Switch checked={whatsappOptIn} onCheckedChange={setWhatsappOptIn} />
          </div>

          {/* Promo Code & Rates */}
          <div className="p-4 bg-white border border-stone-200 rounded-lg space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#A88A4E]">
              Promo Code & Financial Margin
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-stone-700">Promo Code</Label>
                <Input
                  placeholder={suggestedCode}
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                  className="bg-stone-50 border-stone-300 font-mono font-bold tracking-wider"
                />
                <p className="text-[10px] text-stone-500">
                  Link: <span className="font-mono text-stone-700">/r/{effectiveCode}</span>
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-stone-700">Buyer Discount (%)</Label>
                <Input
                  type="number"
                  min="1"
                  max="50"
                  value={buyerDiscountPct}
                  onChange={(e) => setBuyerDiscountPct(Number(e.target.value))}
                  className="bg-stone-50 border-stone-300"
                />
                <p className="text-[10px] text-stone-500">Deducted from order</p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-stone-700">Referrer Commission (%)</Label>
                <Input
                  type="number"
                  min="1"
                  max="50"
                  value={commissionPct}
                  onChange={(e) => setCommissionPct(Number(e.target.value))}
                  className="bg-stone-50 border-stone-300"
                />
                <p className="text-[10px] text-stone-500">Payable on net merchandise</p>
              </div>
            </div>

            {/* Margin Guard Warning Indicator */}
            <div
              className={`p-3 rounded-lg flex items-start gap-3 border text-xs ${
                isMarginWarning
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-emerald-50 border-emerald-200 text-emerald-900"
              }`}
            >
              {isMarginWarning ? (
                <AlertTriangle className="w-4 h-4 text-[#B5573A] shrink-0 mt-0.5" />
              ) : (
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">
                  Combined Margin Impact: {combinedPct}% of Order ({buyerDiscountPct}% discount + {commissionPct}% commission)
                </p>
                {isMarginWarning ? (
                  <p className="text-[11px] text-amber-700 mt-0.5">
                    ⚠️ Caution: Combined discount exceeds the 30% margin guard ceiling. Atelier review recommended.
                  </p>
                ) : (
                  <p className="text-[11px] text-emerald-700 mt-0.5">
                    Within healthy atelier gross margin bounds (≤ 30% maximum combined).
                  </p>
                )}
              </div>
            </div>

            {/* Rules Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex items-center gap-2.5 text-xs text-stone-700 cursor-pointer">
                <Switch checked={excludeCustomRugs} onCheckedChange={setExcludeCustomRugs} />
                <span>Exclude Custom / Bespoke Rugs (Default: Yes)</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-stone-700 cursor-pointer">
                <Switch checked={firstOrderOnly} onCheckedChange={setFirstOrderOnly} />
                <span>First-Order Only (New Clients)</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-stone-700 cursor-pointer sm:col-span-2">
                <Switch checked={allowStacking} onCheckedChange={setAllowStacking} />
                <span>Allow Stacking with Promotions (Extra discount on top of catalog sales)</span>
              </label>
            </div>
          </div>

          {/* Payout Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-stone-700">Payout Method</Label>
              <Select value={payoutMethod} onValueChange={(val: any) => setPayoutMethod(val)}>
                <SelectTrigger className="bg-white border-stone-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BANK_TRANSFER">Bank Wire / NEFT / IBAN</SelectItem>
                  <SelectItem value="UPI">UPI ID (India)</SelectItem>
                  <SelectItem value="PAYPAL">PayPal</SelectItem>
                  <SelectItem value="STORE_CREDIT">Store Credit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-stone-700">
                Payout Coordinates (Encrypted with AES-256-GCM)
              </Label>
              <Input
                placeholder="IBAN / Account Number / UPI ID"
                value={payoutDetails}
                onChange={(e) => setPayoutDetails(e.target.value)}
                className="bg-white border-stone-300 font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-stone-700">Internal Admin Notes</Label>
            <Textarea
              placeholder="e.g. Verified Instagram partner with 45k followers. Special 15% rate approved by management."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
                  <span>Creating Partner...</span>
                </>
              ) : (
                <span>Confirm & Create Promo Code</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

