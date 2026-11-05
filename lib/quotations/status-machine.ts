/**
 * Knotiq Rugs — Quotation State Machine
 *
 * Enforces legal business transitions:
 * DRAFT -> SENT -> VIEWED -> (REVISION_REQUESTED) -> ACCEPTED | DECLINED | EXPIRED | CANCELLED
 */

import type { QuoteStatus } from "./types.ts";

export const ALLOWED_QUOTE_TRANSITIONS: Record<QuoteStatus, QuoteStatus[]> = {
  DRAFT: ["SENT", "CANCELLED"],
  SENT: [
    "VIEWED",
    "REVISION_REQUESTED",
    "ACCEPTED",
    "DECLINED",
    "EXPIRED",
    "CANCELLED",
  ],
  VIEWED: [
    "REVISION_REQUESTED",
    "ACCEPTED",
    "DECLINED",
    "EXPIRED",
    "CANCELLED",
  ],
  REVISION_REQUESTED: ["DRAFT", "CANCELLED"],
  ACCEPTED: ["CANCELLED"], // Terminal success unless revoked/cancelled before production
  DECLINED: ["CANCELLED"], // Terminal
  EXPIRED: ["REVISION_REQUESTED", "CANCELLED"],
  CANCELLED: [], // Terminal
};

/**
 * Validates whether a state transition is legal.
 */
export function canTransitionQuote(
  from: QuoteStatus,
  to: QuoteStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_QUOTE_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Asserts a status transition, throwing descriptive error if prohibited.
 */
export function assertValidQuoteTransition(
  from: QuoteStatus,
  to: QuoteStatus
): void {
  if (!canTransitionQuote(from, to)) {
    throw new Error(
      `Illegal quotation status transition from ${from} to ${to}.`
    );
  }
}
