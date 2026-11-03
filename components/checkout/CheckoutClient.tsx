"use client";

import React from "react";
import CheckoutShell, {
  CheckoutShellProps,
  PaymentMethodOption,
} from "@/components/checkout/CheckoutShell";
import { AvailableShippingRateOption } from "@/actions/checkout";
import { CheckoutSummaryItem, CheckoutTaxLine } from "@/components/checkout/summary/CheckoutSummary";

export type PaymentMethod = PaymentMethodOption;
export type TaxLineDisplay = CheckoutTaxLine;
export type CheckoutClientProps = CheckoutShellProps;

export default function CheckoutClient(props: CheckoutClientProps) {
  return <CheckoutShell {...props} />;
}
