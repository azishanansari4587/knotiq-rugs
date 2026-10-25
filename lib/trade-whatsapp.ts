/**
 * Knotiq Rugs - Account Manager WhatsApp Deep Links Module
 * 
 * HARD RULE FROM USER:
 * "WhatsApp deep links for the account manager only (no automated WhatsApp sending in this scope)."
 * 
 * Generates direct, pre-composed WhatsApp deep links (https://wa.me/...)
 * for buyers to connect one-on-one with their dedicated Knotiq account manager.
 * NO automated server-side message sending or third-party WhatsApp bots are executed.
 */

import { tradeConfig, TradeAccountManager } from "./tradeConfig";

export interface WhatsAppContext {
  type: "GENERAL" | "QUOTE" | "ORDER" | "STRIKE_OFF" | "MEMO" | "HOLD" | "INVOICE" | "CUSTOM";
  referenceId?: string | null;
  rugNameOrSku?: string | null;
  topic?: string | null;
}

export interface WhatsAppDeepLinkParams {
  manager?: TradeAccountManager | null;
  buyerName?: string | null;
  companyName?: string | null;
  context?: WhatsAppContext;
}

/**
 * Resolves the primary WhatsApp contact for an assigned trade manager or default Dubai concierge.
 */
export function getTradeAccountManager(managerIdOrName?: string | null): TradeAccountManager {
  if (managerIdOrName) {
    const found = tradeConfig.accountManagers.find(
      (m) => m.id === managerIdOrName || m.name.toLowerCase() === managerIdOrName.toLowerCase()
    );
    if (found) return found;
  }
  return tradeConfig.accountManagers[0] || {
    id: "mgr-default",
    name: "Knotiq Trade Concierge",
    title: "Global Trade & Hospitality Lead",
    email: "concierge@knotiqrugs.com",
    phone: "+971 58 254 9695",
    whatsapp: "971582549695",
  };
}

/**
 * Cleans phone number for wa.me format (digits only, no '+' or spaces).
 */
export function cleanWhatsAppNumber(phone?: string | null): string {
  if (!phone) return "971582549695";
  return phone.replace(/\D/g, "");
}

/**
 * Composes a polite, contextual pre-filled WhatsApp message for the buyer.
 */
export function buildWhatsAppMessage(params: WhatsAppDeepLinkParams): string {
  const manager = params.manager || getTradeAccountManager();
  const buyerGreeting = params.buyerName ? `This is ${params.buyerName}` : "I am reaching out";
  const companyAffiliation = params.companyName ? ` from ${params.companyName}` : "";
  const intro = `Hello ${manager.name}, ${buyerGreeting}${companyAffiliation}.`;

  const ctx = params.context || { type: "GENERAL" };

  switch (ctx.type) {
    case "QUOTE":
      return `${intro} I am inquiring about our trade quote ${ctx.referenceId || "inquiry"}. Could you please advise on lead time and freight options?`;
    case "ORDER":
      return `${intro} I would like a production and delivery status update on commercial order ${ctx.referenceId || "records"}.`;
    case "STRIKE_OFF":
      return `${intro} Regarding the custom yarn strike-off for order ${ctx.referenceId || "in progress"}, I have questions regarding color matching / pile density.`;
    case "MEMO":
      return `${intro} I am inquiring regarding the return logistics / extension for approval memo sample ${ctx.referenceId || "on loan"}.`;
    case "HOLD":
      return `${intro} Regarding our 48-hour reserve hold on ${ctx.rugNameOrSku ? `rug ${ctx.rugNameOrSku}` : "gallery stock"}, we would like to confirm specifications.`;
    case "INVOICE":
      return `${intro} I have a query regarding commercial invoice / wire confirmation for ${ctx.referenceId || "our trade account"}.`;
    case "CUSTOM":
      return `${intro} We have a bespoke architectural commission${ctx.referenceId ? ` (${ctx.referenceId})` : ""} and would like to review CAD rendering and wool strike-off requirements with you.`;
    case "GENERAL":
    default:
      return `${intro} I would like assistance with our Knotiq trade portal account${ctx.topic ? ` regarding ${ctx.topic}` : ""}.`;
  }
}

/**
 * Generates an accessible, secure WhatsApp deep link.
 * Strict constraint: Client-side link navigation only. Never invokes automated third-party APIs.
 */
export function generateWhatsAppDeepLink(params: WhatsAppDeepLinkParams): {
  url: string;
  displayNumber: string;
  managerName: string;
  managerTitle: string;
  prefilledText: string;
} {
  const manager = params.manager || getTradeAccountManager();
  const rawNumber = manager.whatsapp || manager.phone || "971582549695";
  const cleanNumber = cleanWhatsAppNumber(rawNumber);
  const text = buildWhatsAppMessage({ ...params, manager });
  const encodedText = encodeURIComponent(text);

  return {
    url: `https://wa.me/${cleanNumber}?text=${encodedText}`,
    displayNumber: manager.phone || "+971 58 254 9695",
    managerName: manager.name,
    managerTitle: manager.title,
    prefilledText: text,
  };
}
