"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Download, Check, Loader2, ArrowRight } from "lucide-react";
import { requestCatalogDownload } from "@/actions/contact";

interface CatalogRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  source?: string;
  title?: string;
  description?: string;
}

export default function CatalogRequestModal({
  isOpen,
  onClose,
  source = "direct",
  title,
  description,
}: CatalogRequestModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("United States");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await requestCatalogDownload({
        name,
        email,
        country,
        phone,
        source,
      });

      if (res.success) {
        setIsSuccess(true);
        setDownloadUrl(res.downloadUrl || "/catalog.pdf");
      } else {
        setErrorMessage(res.message || "Something went wrong. Please try again.");
      }
    } catch {
      setErrorMessage("Network error. Please try again or contact concierge.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setErrorMessage("");
    setName("");
    setEmail("");
    setPhone("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleReset()}>
      <DialogContent className="max-w-lg p-0 bg-bg border border-line rounded-xs overflow-hidden shadow-2xl">
        <div className="p-8 sm:p-10">
          <DialogHeader className="text-left space-y-2 mb-6">
            <span className="text-eyebrow text-ink-muted">
              Knotiq Rugs Atelier
            </span>
            <DialogTitle className="font-serif text-2xl sm:text-3xl font-medium text-ink tracking-tight">
              {isSuccess ? "Your Lookbook Is Ready" : (title || "Request The Lookbook")}
            </DialogTitle>
            <DialogDescription className="text-sm text-ink-muted leading-relaxed font-sans">
              {isSuccess
                ? "Thank you for your interest. A copy has been dispatched to your email, and you can also explore the collection directly below."
                : (description || "Explore our complete portfolio of handcrafted New Zealand wool, hand-knotted, and bespoke commissioned rugs.")}
            </DialogDescription>
          </DialogHeader>

          {isSuccess ? (
            <div className="space-y-6 pt-2">
              <div className="p-4 bg-surface border border-line rounded-xs flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-full bg-accent-navy text-bg flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">
                    Digital Edition Confirmed
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Prepared for {name} ({email})
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-accent-navy hover:bg-accent-navy-hover text-bg font-medium text-sm rounded-xs transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Open Atelier Catalog (PDF)</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center h-11 px-6 border border-line hover:border-ink text-ink text-sm font-medium rounded-xs transition-colors"
                >
                  Return To Collection
                </button>
              </div>

              <p className="text-[11px] text-ink-muted text-center">
                For trade swatches or architectural specifications, contact our Dubai concierge at info@knotiqrugs.com
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div role="alert" aria-live="assertive" className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xs">
                  {errorMessage}
                </div>
              )}

              <div>
                <label htmlFor="catalog-request-name" className="block text-xs font-medium text-ink uppercase tracking-wider mb-1.5 font-sans">
                  Full Name <span className="text-accent-terracotta">*</span>
                </label>
                <input
                  id="catalog-request-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Eleanor Vance"
                  className="w-full h-12 px-3.5 bg-surface-raised border border-line focus:border-accent-navy focus:ring-1 focus:ring-accent-navy text-sm text-ink outline-none transition-colors rounded-xs"
                />
              </div>

              <div>
                <label htmlFor="catalog-request-email" className="block text-xs font-medium text-ink uppercase tracking-wider mb-1.5 font-sans">
                  Email Address <span className="text-accent-terracotta">*</span>
                </label>
                <input
                  id="catalog-request-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. eleanor@studio.com"
                  className="w-full h-12 px-3.5 bg-surface-raised border border-line focus:border-accent-navy focus:ring-1 focus:ring-accent-navy text-sm text-ink outline-none transition-colors rounded-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="catalog-request-country" className="block text-xs font-medium text-ink uppercase tracking-wider mb-1.5 font-sans">
                    Country / Region
                  </label>
                  <select
                    id="catalog-request-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full h-12 px-3 bg-surface-raised border border-line focus:border-accent-navy focus:ring-1 focus:ring-accent-navy text-sm text-ink outline-none transition-colors rounded-xs"
                  >
                    <option value="United States">United States</option>
                    <option value="United Arab Emirates">United Arab Emirates</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="India">India</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="Saudi Arabia">Saudi Arabia</option>
                    <option value="Singapore">Singapore</option>
                    <option value="European Union">European Union</option>
                    <option value="Other">Other Region</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="catalog-request-phone" className="block text-xs font-medium text-ink uppercase tracking-wider mb-1.5 font-sans">
                    WhatsApp / Phone (Optional)
                  </label>
                  <input
                    id="catalog-request-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full h-12 px-3.5 bg-surface-raised border border-line focus:border-accent-navy focus:ring-1 focus:ring-accent-navy text-sm text-ink outline-none transition-colors rounded-xs"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 bg-accent-navy hover:bg-accent-navy-hover disabled:opacity-70 text-bg text-sm font-medium rounded-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Preparing Lookbook...</span>
                    </>
                  ) : (
                    <>
                      <span>Receive digital catalog</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-ink-muted leading-relaxed text-center pt-1 font-sans">
                By submitting, you agree to receive digital editions and curated atelier previews. We never share your data.
              </p>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
