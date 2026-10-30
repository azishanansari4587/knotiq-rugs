"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Check, Loader2, Sparkles, Truck, ShieldCheck, ArrowRight } from "lucide-react";
import { requestSampleSwatchOrder } from "@/actions/contact";

interface OrderSwatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    category?: { name: string };
    specs?: { name: string; value: string }[];
  };
  selectedColor?: string | null;
}

export default function OrderSwatchModal({
  isOpen,
  onClose,
  product,
  selectedColor,
}: OrderSwatchModalProps) {
  const [clientName, setClientName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United States");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const colorway = selectedColor || "As Pictured / Natural";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await requestSampleSwatchOrder({
        productId: product.id,
        productName: product.name,
        color: colorway,
        clientName,
        email,
        phone,
        address,
        city,
        state,
        postalCode,
        country,
        notes,
      });

      if (res.success) {
        setIsSuccess(true);
      } else {
        setErrorMessage(res.message || "Could not submit swatch request. Please try again.");
      }
    } catch {
      setErrorMessage("Network error. Please try again or WhatsApp our atelier concierge.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setErrorMessage("");
    setClientName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setCity("");
    setState("");
    setPostalCode("");
    setNotes("");
    onClose();
  };

  const whatsAppConfirmationUrl = `https://wa.me/971544829117?text=${encodeURIComponent(
    `Hello Knotiq Rugs, I have submitted a sample swatch request for "${product.name}" in ${colorway}. Please verify courier dispatch to ${city}, ${country}.`
  )}`;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleReset()}>
      <DialogContent className="max-w-xl p-0 bg-bg border border-line rounded-xs overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        <div className="p-6 sm:p-8 overflow-y-auto">
          <DialogHeader className="text-left space-y-2 mb-6">
            <span className="text-eyebrow text-ink-muted">
              Knotiq Rugs Atelier · Physical Swatch Strike-Off
            </span>
            <DialogTitle className="font-serif text-2xl sm:text-3xl font-medium text-ink tracking-tight">
              {isSuccess ? "Swatch Request Confirmed" : "Order A Physical Sample Swatch"}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-ink-muted leading-relaxed font-sans">
              {isSuccess
                ? "Your 18″ × 18″ yarn sample strike-off has been registered with our Bhadohi master weaving atelier. Tracking will be dispatched to your email."
                : "Experience the true New Zealand wool luster, knot density, and pile depth in your room lighting before commissioning your full-size rug."}
            </DialogDescription>
          </DialogHeader>

          {/* Refundable Swatch Policy Callout */}
          <div className="mb-6 p-4 rounded-xs bg-surface border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-ink text-bg flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-ink">
                  $25 USD Flat Courier Fee · 100% Refundable
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  The $25 swatch fee is fully credited toward your full-size bespoke rug purchase.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center text-[11px] font-medium text-ink bg-bg border border-line px-2.5 py-1 rounded-xs self-start sm:self-auto shrink-0">
              18″ × 18″ (45 × 45 cm)
            </span>
          </div>

          {isSuccess ? (
            <div className="space-y-6 pt-2">
              <div className="p-5 bg-surface border border-line rounded-xs space-y-3">
                <div className="flex items-center gap-2 text-ink text-sm font-semibold">
                  <Check className="w-4 h-4 text-emerald-700" />
                  Order Dispatched To Weaving Team
                </div>
                <div className="text-xs text-ink-muted space-y-1.5 pt-1">
                  <p><strong>Design:</strong> {product.name}</p>
                  <p><strong>Colorway:</strong> {colorway}</p>
                  <p><strong>Recipient:</strong> {clientName} ({email})</p>
                  <p><strong>Delivery Destination:</strong> {address}, {city}, {country}</p>
                </div>
              </div>

              <div className="p-4 bg-bg border border-line rounded-xs text-xs text-ink-muted leading-relaxed space-y-2">
                <p className="font-semibold text-ink">What happens next?</p>
                <p>• Our atelier pulls the authentic sample strike-off woven from the exact yarn batch and dye vat.</p>
                <p>• Express international dispatch via DHL / FedEx (approx. 3–5 business days transit).</p>
                <p>• A personal concierge credit voucher code ($25) will be provided for your full rug commission.</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={whatsAppConfirmationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xs bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-medium uppercase tracking-wider transition-colors shadow-xs"
                >
                  Notify Atelier via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-3 rounded-xs border border-line text-ink text-xs font-medium uppercase tracking-wider hover:bg-surface transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div role="alert" aria-live="assertive" className="p-3 bg-red-50 border border-red-200 rounded-xs text-xs text-red-800">
                  {errorMessage}
                </div>
              )}

              {/* Selected Rug Details Strip */}
              <div className="p-3 bg-surface/60 border border-line/80 rounded-xs flex items-center justify-between text-xs">
                <span className="font-medium text-ink truncate mr-2">
                  Sample: <span className="font-semibold">{product.name}</span>
                </span>
                <span className="text-ink-muted shrink-0 text-[11px]">
                  Color: {colorway}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="swatch-client-name" className="block text-xs font-medium text-ink mb-1">
                    Your Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-client-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Lady Sarah Bennett"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="swatch-email" className="block text-xs font-medium text-ink mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sarah@example.com"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="swatch-phone" className="block text-xs font-medium text-ink mb-1">
                    Phone / WhatsApp (for courier delivery)
                  </label>
                  <input
                    id="swatch-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="swatch-country" className="block text-xs font-medium text-ink mb-1">
                    Country <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. United States, UAE, United Kingdom"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="swatch-address" className="block text-xs font-medium text-ink mb-1">
                  Street Address <span className="text-red-500">*</span>
                </label>
                <input
                  id="swatch-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, apartment or suite"
                  className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="swatch-city" className="block text-xs font-medium text-ink mb-1">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="swatch-state" className="block text-xs font-medium text-ink mb-1">
                    State / Region
                  </label>
                  <input
                    id="swatch-state"
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="swatch-postal-code" className="block text-xs font-medium text-ink mb-1">
                    Postal Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="swatch-postal-code"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Zip / Postal"
                    className="w-full px-3.5 py-2.5 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="swatch-notes" className="block text-xs font-medium text-ink mb-1">
                  Design Notes or Specific Color Preferences (Optional)
                </label>
                <textarea
                  id="swatch-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Planning a living room project, checking contrast with oak floorboards"
                  className="w-full px-3.5 py-2 bg-surface border border-line rounded-xs text-xs text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-ink transition-colors resize-none"
                />
              </div>

              {/* Trust Strip */}
              <div className="pt-2 flex flex-wrap items-center justify-between text-[11px] text-ink-muted border-t border-line/60">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-accent-navy" />
                  Express DHL/FedEx Dispatch
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent-navy" />
                  100% Refundable as Purchase Credit
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-xs border border-line text-xs font-medium text-ink hover:bg-surface transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xs bg-ink hover:bg-ink/90 text-bg text-xs font-medium uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Dispatching Request...</span>
                    </>
                  ) : (
                    <>
                      <span>Order Swatch · $25</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
