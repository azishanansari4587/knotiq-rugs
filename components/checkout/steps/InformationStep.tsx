"use client";

import React from "react";
import Link from "next/link";
import { Mail, ShieldCheck, Building2, MapPin, Phone, HelpCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { COMMON_DESTINATION_COUNTRIES } from "@/lib/incoterms";
import { useTranslations } from "@/lib/i18n/context";

export interface AddressFormData {
  firstName: string;
  lastName: string;
  company?: string;
  taxId?: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  deliveryInstructions?: string;
}

interface SavedAddressOption {
  id: string;
  type: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

interface InformationStepProps {
  email: string;
  setEmail: (email: string) => void;
  newsletterOptIn: boolean;
  setNewsletterOptIn: (optIn: boolean) => void;
  isGuest: boolean;
  savedAddresses: SavedAddressOption[];
  useNewAddress: boolean;
  setUseNewAddress: (val: boolean) => void;
  selectedAddressId: string;
  setSelectedAddressId: (id: string) => void;
  shippingAddress: AddressFormData;
  setShippingAddress: React.Dispatch<React.SetStateAction<AddressFormData>>;
  isBillingSameAsShipping: boolean;
  setIsBillingSameAsShipping: (val: boolean) => void;
  billingAddress: AddressFormData;
  setBillingAddress: React.Dispatch<React.SetStateAction<AddressFormData>>;
  onContinue: () => void;
  isLoading?: boolean;
}

export default function InformationStep({
  email,
  setEmail,
  newsletterOptIn,
  setNewsletterOptIn,
  isGuest,
  savedAddresses,
  useNewAddress,
  setUseNewAddress,
  selectedAddressId,
  setSelectedAddressId,
  shippingAddress,
  setShippingAddress,
  isBillingSameAsShipping,
  setIsBillingSameAsShipping,
  billingAddress,
  setBillingAddress,
  onContinue,
  isLoading = false,
}: InformationStepProps) {
  const t = useTranslations("checkout");

  const handleCountryChange = (countryName: string) => {
    setShippingAddress((prev) => ({ ...prev, country: countryName }));
    if (isBillingSameAsShipping) {
      setBillingAddress((prev) => ({ ...prev, country: countryName }));
    }
  };

  const handleBillingCountryChange = (countryName: string) => {
    setBillingAddress((prev) => ({ ...prev, country: countryName }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onContinue();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Contact Information */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-serif font-medium text-ink flex items-center gap-2">
            <Mail className="w-4 h-4 text-accent-gold" />
            <span>{t("customer.contact")}</span>
          </h2>
          {isGuest && (
            <div className="text-xs text-ink-muted">
              <span>{t("customer.alreadyHaveAccount")} </span>
              <Link
                href="/login?redirect=/checkout"
                className="text-accent-navy font-semibold hover:underline"
              >
                {t("customer.signIn")}
              </Link>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="checkout-email" className="text-xs text-ink-muted">
            {t("customer.email")} <span className="text-red-500">*</span>
          </Label>
          <Input
            id="checkout-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patron@domain.com"
            className="bg-white border-line focus:border-accent-navy focus:ring-accent-navy/20 h-10 text-sm"
          />
        </div>

        {/* Marketing Opt-in (GDPR/CASL compliant: unchecked by default) */}
        <div className="flex items-start gap-2.5 pt-1">
          <Checkbox
            id="newsletter-optin"
            checked={newsletterOptIn}
            onCheckedChange={(checked) => setNewsletterOptIn(Boolean(checked))}
            className="mt-0.5 border-line data-[state=checked]:bg-accent-navy data-[state=checked]:border-accent-navy"
          />
          <Label
            htmlFor="newsletter-optin"
            className="text-xs text-ink-muted leading-relaxed cursor-pointer font-normal"
          >
            {t("customer.newsletterOptIn")}
          </Label>
        </div>
      </section>

      {/* 2. Shipping Address */}
      <section className="space-y-4 pt-4 border-t border-line">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-serif font-medium text-ink flex items-center gap-2">
            <MapPin className="w-4 h-4 text-accent-gold" />
            <span>{t("address.shippingTitle")}</span>
          </h2>
        </div>

        {/* Saved Addresses for Authenticated Patrons */}
        {savedAddresses.length > 0 && (
          <div className="space-y-3 p-3.5 bg-surface-raised rounded-lg border border-line">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">{t("address.savedAddress")}</span>
              <button
                type="button"
                onClick={() => setUseNewAddress(!useNewAddress)}
                className="text-accent-navy hover:underline font-medium"
              >
                {useNewAddress ? "Use saved address" : "Enter new address"}
              </button>
            </div>

            {!useNewAddress && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {savedAddresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                      selectedAddressId === addr.id
                        ? "border-accent-navy bg-white shadow-sm ring-1 ring-accent-navy/30"
                        : "border-line bg-surface hover:bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="saved_address"
                      value={addr.id}
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-0.5 text-accent-navy focus:ring-accent-navy"
                    />
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-medium text-ink capitalize">
                        {addr.type || "Delivery Address"} {addr.isDefault && "(Default)"}
                      </div>
                      <div className="text-ink-muted truncate">{addr.street}</div>
                      <div className="text-ink-muted truncate">
                        {addr.city}, {addr.state} {addr.zipCode}
                      </div>
                      <div className="text-ink-subtle">{addr.country} • {addr.phone}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* New Address Fields */}
        {(savedAddresses.length === 0 || useNewAddress) && (
          <div className="space-y-3.5">
            {/* Country / Region */}
            <div className="space-y-1.5">
              <Label htmlFor="shipping-country" className="text-xs text-ink-muted">
                {t("address.country")} <span className="text-red-500">*</span>
              </Label>
              <select
                id="shipping-country"
                value={shippingAddress.country}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full h-10 px-3 rounded-md bg-white border border-line text-xs sm:text-sm text-ink focus:outline-none focus:border-accent-navy focus:ring-1 focus:ring-accent-navy/30"
                required
              >
                {COMMON_DESTINATION_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="shipping-firstName" className="text-xs text-ink-muted">
                  {t("address.firstName")} <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="shipping-firstName"
                  type="text"
                  required
                  autoComplete="given-name"
                  value={shippingAddress.firstName}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, firstName: e.target.value }))
                  }
                  placeholder="First name"
                  className="bg-white border-line h-10 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shipping-lastName" className="text-xs text-ink-muted">
                  {t("address.lastName")} <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="shipping-lastName"
                  type="text"
                  required
                  autoComplete="family-name"
                  value={shippingAddress.lastName}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, lastName: e.target.value }))
                  }
                  placeholder="Last name"
                  className="bg-white border-line h-10 text-sm"
                />
              </div>
            </div>

            {/* Optional B2B Company & Tax ID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="shipping-company" className="text-xs text-ink-muted">
                  {t("address.company")}
                </Label>
                <Input
                  id="shipping-company"
                  type="text"
                  autoComplete="organization"
                  value={shippingAddress.company || ""}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, company: e.target.value }))
                  }
                  placeholder="Studio or firm name"
                  className="bg-white border-line h-10 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shipping-taxId" className="text-xs text-ink-muted">
                  {t("address.taxId")}
                </Label>
                <Input
                  id="shipping-taxId"
                  type="text"
                  value={shippingAddress.taxId || ""}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, taxId: e.target.value }))
                  }
                  placeholder="e.g. GSTIN, VAT, or EIN"
                  className="bg-white border-line h-10 text-sm font-mono uppercase"
                />
              </div>
            </div>

            {/* Street Address */}
            <div className="space-y-1.5">
              <Label htmlFor="shipping-street" className="text-xs text-ink-muted">
                {t("address.street")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="shipping-street"
                type="text"
                required
                autoComplete="street-address"
                value={shippingAddress.street}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, street: e.target.value }))
                }
                placeholder="Apartment, suite, unit, building, street"
                className="bg-white border-line h-10 text-sm"
              />
            </div>

            {/* City, State, Postal Code */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="shipping-city" className="text-xs text-ink-muted">
                  {t("address.city")} <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="shipping-city"
                  type="text"
                  required
                  autoComplete="address-level2"
                  value={shippingAddress.city}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, city: e.target.value }))
                  }
                  placeholder="City"
                  className="bg-white border-line h-10 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shipping-state" className="text-xs text-ink-muted">
                  {t("address.state")} <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="shipping-state"
                  type="text"
                  required
                  autoComplete="address-level1"
                  value={shippingAddress.state}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, state: e.target.value }))
                  }
                  placeholder="State / Emirate"
                  className="bg-white border-line h-10 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shipping-zip" className="text-xs text-ink-muted">
                  {t("address.postalCode")} <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="shipping-zip"
                  type="text"
                  required
                  autoComplete="postal-code"
                  value={shippingAddress.zipCode}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, zipCode: e.target.value }))
                  }
                  placeholder="ZIP / Postal code"
                  className="bg-white border-line h-10 text-sm font-mono"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <Label htmlFor="shipping-phone" className="text-xs text-ink-muted flex items-center justify-between">
                <span>{t("address.phone")} <span className="text-red-500">*</span></span>
              </Label>
              <Input
                id="shipping-phone"
                type="tel"
                required
                autoComplete="tel"
                value={shippingAddress.phone}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+1 555 123 4567 or +971 54 482 9117"
                className="bg-white border-line h-10 text-sm"
              />
            </div>

            {/* Special Delivery Instructions */}
            <div className="space-y-1.5">
              <Label htmlFor="shipping-instructions" className="text-xs text-ink-muted">
                {t("address.deliveryInstructions")}
              </Label>
              <Input
                id="shipping-instructions"
                type="text"
                value={shippingAddress.deliveryInstructions || ""}
                onChange={(e) =>
                  setShippingAddress((prev) => ({
                    ...prev,
                    deliveryInstructions: e.target.value,
                  }))
                }
                placeholder="e.g. Concierge desk, gate access code, elevator required"
                className="bg-white border-line h-10 text-sm"
              />
            </div>
          </div>
        )}
      </section>

      {/* 3. Billing Address Option */}
      <section className="space-y-4 pt-4 border-t border-line">
        <h3 className="text-sm font-serif font-medium text-ink">
          {t("address.billingTitle")}
        </h3>

        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-xs text-ink cursor-pointer">
            <input
              type="radio"
              name="billing_option"
              checked={isBillingSameAsShipping}
              onChange={() => setIsBillingSameAsShipping(true)}
              className="text-accent-navy focus:ring-accent-navy"
            />
            <span>{t("address.sameAsShipping")}</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs text-ink cursor-pointer">
            <input
              type="radio"
              name="billing_option"
              checked={!isBillingSameAsShipping}
              onChange={() => setIsBillingSameAsShipping(false)}
              className="text-accent-navy focus:ring-accent-navy"
            />
            <span>{t("address.differentBilling")}</span>
          </label>
        </div>

        {/* Separate Billing Form when unchecked */}
        {!isBillingSameAsShipping && (
          <div className="p-4 bg-surface-raised rounded-lg border border-line space-y-3 mt-3">
            <div className="space-y-1.5">
              <Label htmlFor="billing-country" className="text-xs text-ink-muted">
                {t("address.country")}
              </Label>
              <select
                id="billing-country"
                value={billingAddress.country}
                onChange={(e) => handleBillingCountryChange(e.target.value)}
                className="w-full h-10 px-3 rounded-md bg-white border border-line text-xs sm:text-sm text-ink focus:outline-none focus:border-accent-navy"
              >
                {COMMON_DESTINATION_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="billing-firstName" className="text-xs text-ink-muted">
                  {t("address.firstName")}
                </Label>
                <Input
                  id="billing-firstName"
                  value={billingAddress.firstName}
                  onChange={(e) =>
                    setBillingAddress((prev) => ({ ...prev, firstName: e.target.value }))
                  }
                  className="bg-white border-line h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="billing-lastName" className="text-xs text-ink-muted">
                  {t("address.lastName")}
                </Label>
                <Input
                  id="billing-lastName"
                  value={billingAddress.lastName}
                  onChange={(e) =>
                    setBillingAddress((prev) => ({ ...prev, lastName: e.target.value }))
                  }
                  className="bg-white border-line h-9 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="billing-street" className="text-xs text-ink-muted">
                {t("address.street")}
              </Label>
              <Input
                id="billing-street"
                value={billingAddress.street}
                onChange={(e) =>
                  setBillingAddress((prev) => ({ ...prev, street: e.target.value }))
                }
                className="bg-white border-line h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="billing-city" className="text-xs text-ink-muted">
                  {t("address.city")}
                </Label>
                <Input
                  id="billing-city"
                  value={billingAddress.city}
                  onChange={(e) =>
                    setBillingAddress((prev) => ({ ...prev, city: e.target.value }))
                  }
                  className="bg-white border-line h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="billing-state" className="text-xs text-ink-muted">
                  {t("address.state")}
                </Label>
                <Input
                  id="billing-state"
                  value={billingAddress.state}
                  onChange={(e) =>
                    setBillingAddress((prev) => ({ ...prev, state: e.target.value }))
                  }
                  className="bg-white border-line h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="billing-zip" className="text-xs text-ink-muted">
                  {t("address.postalCode")}
                </Label>
                <Input
                  id="billing-zip"
                  value={billingAddress.zipCode}
                  onChange={(e) =>
                    setBillingAddress((prev) => ({ ...prev, zipCode: e.target.value }))
                  }
                  className="bg-white border-line h-9 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Submit / Proceed Button */}
      <div className="pt-4 flex justify-end">
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-ink hover:bg-ink/90 text-surface px-8 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-all shadow-sm h-11"
        >
          {isLoading ? "Saving details..." : "Continue to Delivery Method"}
        </Button>
      </div>
    </form>
  );
}

