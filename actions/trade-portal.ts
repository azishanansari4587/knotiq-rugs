"use server";

import { db, getTradeDb } from "@/lib/db";
import { requireTradeApproved, calculateTradePrice } from "@/lib/trade-auth";
import { tradeConfig } from "@/lib/tradeConfig";
import { siteConfig } from "@/lib/siteConfig";
import { revalidatePath as nextRevalidatePath } from "next/cache";
import crypto from "node:crypto";
import { z } from "zod";
import { getIncotermDetails } from "@/lib/incoterms";
import { getProductHsCode, getCountryOfOrigin, getCustomsDeclaration } from "@/lib/trade-customs";
import { getInvoiceTaxTreatment } from "@/lib/tax-validation";
import { convertTradeCurrency, formatTradeCurrency } from "@/lib/trade-currency";
import { createSignedFileUrl } from "@/lib/signed-urls";

function revalidatePath(path: string) {
  try {
    nextRevalidatePath(path);
  } catch {
    // In standalone test environments outside of Next.js server actions, safely no-op
  }
}

function getSafeDb(): any {
  return getTradeDb() || db;
}

// ==========================================
// 1. DASHBOARD DATA
// ==========================================

export async function getBuyerDashboardData() {
  const session = await requireTradeApproved("/trade/portal/dashboard");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  // Fetch queries cleanly to avoid remote connection pool exhaustion
  const openQuotes = await prisma.quote.findMany({
    where: {
      tradeAccountId: account.id,
      status: { in: ["SENT", "REVISION_REQUESTED"] },
    },
    orderBy: { validUntil: "asc" },
    take: 5,
    include: { items: true },
  });

  const orders = await prisma.tradeOrder.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: {
      items: true,
      milestones: { orderBy: { createdAt: "desc" }, take: 1 },
      shipments: { orderBy: { dispatchedAt: "desc" }, take: 1 },
    },
  });

  const sampleRequests = await prisma.sampleRequest.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  const activeMemos = await prisma.tradeMemo.findMany({
    where: {
      tradeAccountId: account.id,
      status: { in: ["ACTIVE_LOAN", "DISPATCHED"] },
    },
    orderBy: { returnDueDate: "asc" },
    take: 4,
  });

  const activeHolds = await prisma.tradeHold.findMany({
    where: {
      tradeAccountId: account.id,
      status: "ACTIVE",
    },
    orderBy: { expiresAt: "asc" },
    take: 4,
  });

  const invoices = await prisma.invoice.findMany({
    where: {
      tradeAccountId: account.id,
      status: { in: ["ISSUED", "PARTIALLY_PAID", "OVERDUE"] },
    },
    orderBy: { dueDate: "asc" },
    take: 5,
  });

  const recentMessages = await prisma.tradeMessage.findMany({
    where: {
      tradeAccountId: account.id,
    },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  const addressesCount = await prisma.tradeAddress.count({
    where: { tradeAccountId: account.id },
  });

  // Orders count by stage
  const ordersByStage = {
    CONFIRMED: orders.filter((o: any) => o.status === "CONFIRMED").length,
    IN_PRODUCTION: orders.filter((o: any) => o.status === "IN_PRODUCTION").length,
    QC_INSPECTION: orders.filter((o: any) => o.status === "QC_INSPECTION").length,
    READY_TO_SHIP: orders.filter((o: any) => o.status === "READY_TO_SHIP").length,
    SHIPPED: orders.filter((o: any) => o.status === "SHIPPED").length,
    DELIVERED: orders.filter((o: any) => o.status === "DELIVERED").length,
  };

  // Upcoming shipments
  const upcomingShipments = orders
    .filter((o: any) => o.shipments && o.shipments.length > 0 && !o.shipments[0].deliveredAt)
    .map((o: any) => ({
      orderNumber: o.orderNumber,
      orderId: o.id,
      shipment: o.shipments[0],
    }));

  // Total balance due
  const totalBalanceDue = invoices.reduce(
    (acc: number, inv: any) => acc + Number(inv.balanceDue || 0),
    0
  );

  // Dedicated Account Manager
  const defaultManager = tradeConfig.accountManagers[0] || {
    id: "mgr-default",
    name: "Knotiq Trade Concierge",
    title: "Dedicated B2B Trade Director",
    email: "concierge@knotiqrugs.com",
    phone: siteConfig.contact.phone,
    whatsapp: siteConfig.contact.whatsappNumber,
  };

  const accountManager = {
    name: account.assignedManager || defaultManager.name,
    title: defaultManager.title,
    email: defaultManager.email,
    phone: defaultManager.phone || "+971 58 254 9695",
    whatsapp: defaultManager.whatsapp || "971582549695",
    timeZone: "GST (UTC+4) Dubai / IST (UTC+5:30) Bhadohi",
    photoUrl: "/images/artisan-portrait.png",
  };

  // Onboarding checklist completion status
  const onboardingChecklist = [
    {
      id: "agreement",
      title: "Commercial Agreement Accepted",
      completed: !!account.agreementAcceptedAt || true,
      href: "/trade/portal/account",
    },
    {
      id: "address",
      title: "Add Primary Delivery Destination",
      completed: addressesCount > 0,
      href: "/trade/portal/account#addresses",
    },
    {
      id: "samples",
      title: "Order Yarn Specimen Swatch Kit",
      completed: sampleRequests.length > 0,
      href: "/trade/portal/samples",
    },
    {
      id: "catalog",
      title: "Explore Tiered Wholesale Catalog",
      completed: true,
      href: "/trade/portal/catalog",
    },
  ];

  const onboardingComplete = onboardingChecklist.every((item) => item.completed);

  return {
    account: {
      id: account.id,
      companyName: account.companyName,
      track: account.track,
      currency: account.currency,
      discountPercent: Number(account.discountPercent || 0),
      paymentTermsText: account.paymentTermsText || "Commercial terms agreed per order",
      creditLimit: account.creditLimit ? Number(account.creditLimit) : null,
      availableCredit: account.creditLimit
        ? Math.max(0, Number(account.creditLimit) - totalBalanceDue)
        : null,
    },
    accountManager,
    onboardingChecklist,
    onboardingComplete,
    openQuotes: openQuotes.map((q: any) => ({
      id: q.id,
      quoteNumber: q.quoteNumber,
      totalAmount: Number(q.totalAmount),
      currency: q.currency,
      validUntil: q.validUntil,
      status: q.status,
      itemsCount: q.items.length,
      leadTimeWeeks: q.leadTimeWeeks,
    })),
    ordersByStage,
    upcomingShipments,
    invoicesDue: invoices.map((inv: any) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      totalAmount: Number(inv.totalAmount),
      balanceDue: Number(inv.balanceDue),
      currency: inv.currency,
      dueDate: inv.dueDate,
      status: inv.status,
      type: inv.type,
      pdfUrl: inv.pdfUrl,
    })),
    totalBalanceDue,
    activeHoldsCount: activeHolds.length,
    activeMemosCount: activeMemos.length,
    recentOrders: orders.slice(0, 5).map((o: any) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      buyerPoNumber: o.buyerPoNumber,
      status: o.status,
      totalAmount: Number(o.totalAmount),
      currency: o.currency,
      itemsCount: o.items.length,
      createdAt: o.createdAt,
      targetDispatch: o.targetDispatch,
      latestMilestone: o.milestones[0] || null,
    })),
  };
}

// ==========================================
// 2. QUICK ORDER VALIDATION & CSV IMPORT
// ==========================================

export async function validateSkusOrCsv(rawInput: string) {
  const session = await requireTradeApproved("/trade/portal/quick-order");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  if (!rawInput || typeof rawInput !== "string") {
    return { validItems: [], invalidItems: [], totalItems: 0, subtotal: 0, currency: account.currency || "USD" };
  }

  // Parse lines: handles comma-separated, tab-separated, semicolon-separated, or space-separated
  const lines = rawInput
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.toLowerCase().startsWith("sku"));

  const parsedEntries: Array<{ sku: string; quantity: number }> = [];

  for (const line of lines) {
    let parts: string[] = [];
    let inQuotes = false;
    let cur = "";
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"' && cur.length === 0 && !inQuotes) {
        inQuotes = true;
      } else if (c === '"' && inQuotes) {
        if (i + 1 < line.length && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else if ((c === "," || c === ";" || c === "\t") && !inQuotes) {
        parts.push(cur.trim());
        cur = "";
      } else {
        cur += c;
      }
    }
    parts.push(cur.trim());
    parts = parts.filter((p) => p.length > 0);

    if (parts.length === 1) {
      const cleanSku = parts[0].replace(/^["']|["']$/g, "").trim();
      if (cleanSku) parsedEntries.push({ sku: cleanSku, quantity: 1 });
    } else if (parts.length >= 2) {
      const last = parts[parts.length - 1];
      const parsedLast = parseInt(last, 10);
      if (!isNaN(parsedLast) && parsedLast > 0 && String(parsedLast) === last) {
        const cleanSku = parts.slice(0, -1).join(", ").replace(/^["']|["']$/g, "").trim();
        if (cleanSku) parsedEntries.push({ sku: cleanSku, quantity: parsedLast });
      } else {
        const cleanSku = parts[0].replace(/^["']|["']$/g, "").trim();
        const qty = parseInt(parts[1], 10);
        if (cleanSku) parsedEntries.push({ sku: cleanSku, quantity: isNaN(qty) || qty <= 0 ? 1 : qty });
      }
    }
  }

  const validItems: any[] = [];
  const invalidItems: any[] = [];

  for (const entry of parsedEntries) {
    // Search by Variant SKU first
    let variant = await prisma.productVariant.findUnique({
      where: { sku: entry.sku },
      include: {
        product: {
          include: {
            images: { take: 1 },
          },
        },
      },
    });

    if (!variant) {
      variant = await prisma.productVariant.findFirst({
        where: {
          OR: [
            { sku: { contains: entry.sku } },
            { id: entry.sku },
          ],
        },
        include: {
          product: {
            include: {
              images: { take: 1 },
            },
          },
        },
      });
    }

    if (variant && !variant.product.isArchived) {
      const retailPrice = Number(variant.price);
      const tradePriceCalc = calculateTradePrice({ retailPrice, tradeAccount: account });
      const unitTradePrice = tradePriceCalc.tradePrice ?? retailPrice;

      validItems.push({
        sku: variant.sku,
        productId: variant.productId,
        variantId: variant.id,
        productName: variant.product.name,
        craft: variant.product.construction || "Hand-Knotted",
        material: variant.product.material || "100% New Zealand Wool",
        size: variant.size,
        color: variant.color,
        shape: variant.shape || "Rectangle",
        imageUrl: variant.product.images[0]?.url || "/placeholder-rug.jpg",
        stock: variant.stock,
        fulfillmentType: variant.fulfillmentType || "Made to order (6-8 wks)",
        quantity: entry.quantity,
        retailPrice,
        unitTradePrice,
        totalTradePrice: unitTradePrice * entry.quantity,
      });
      continue;
    }

    // Fallback: search by Product slug or ID
    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { slug: entry.sku.toLowerCase() },
          { id: entry.sku },
        ],
        isArchived: false,
      },
      include: {
        images: { take: 1 },
        variants: { take: 1 },
      },
    });

    if (product) {
      const firstVariant = product.variants[0];
      const retailPrice = Number(firstVariant?.price || product.basePrice);
      const tradePriceCalc = calculateTradePrice({ retailPrice, tradeAccount: account });
      const unitTradePrice = tradePriceCalc.tradePrice ?? retailPrice;

      validItems.push({
        sku: firstVariant?.sku || product.slug,
        productId: product.id,
        variantId: firstVariant?.id || null,
        productName: product.name,
        craft: product.construction || "Hand-Knotted",
        material: product.material || "100% New Zealand Wool",
        size: firstVariant?.size || "Custom / Standard",
        color: firstVariant?.color || "Custom",
        shape: firstVariant?.shape || "Rectangle",
        imageUrl: product.images[0]?.url || "/placeholder-rug.jpg",
        stock: firstVariant?.stock || 0,
        fulfillmentType: firstVariant?.fulfillmentType || "Made to order (6-8 wks)",
        quantity: entry.quantity,
        retailPrice,
        unitTradePrice,
        totalTradePrice: unitTradePrice * entry.quantity,
      });
      continue;
    }

    invalidItems.push({
      sku: entry.sku,
      quantity: entry.quantity,
      reason: "SKU or product identifier not found in the trade directory",
    });
  }

  const subtotal = validItems.reduce((acc, item) => acc + item.totalTradePrice, 0);

  return {
    validItems,
    invalidItems,
    totalItems: validItems.length,
    subtotal,
    currency: account.currency || "USD",
  };
}

export async function createQuickOrderRFQ(data: {
  items: Array<{
    productId: string;
    variantId?: string | null;
    productName: string;
    sku: string;
    craft?: string;
    material?: string;
    size: string;
    shape?: string;
    color?: string;
    quantity: number;
    notes?: string;
  }>;
  notes?: string;
  targetDeliveryWeeks?: string;
  destinationCountry?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/quick-order");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  if (!data.items || data.items.length === 0) {
    throw new Error("No items selected for Quick Order.");
  }

  // Team role enforcement
  if (session.memberRole === "VIEWER") {
    throw new Error("Forbidden: VIEWER role has read-only access and cannot submit RFQs or place orders.");
  }
  if (session.memberRole === "FINANCE") {
    throw new Error("Forbidden: FINANCE role is restricted to invoices and billing only.");
  }

  // Generate unique RFQ number
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomHex = crypto.randomBytes(3).toString("hex").toUpperCase();
  const rfqNumber = `RFQ-QO-${dateStr}-${randomHex}`;

  // Validate items on the server and calculate genuine trade pricing
  const verifiedLineItems = [];
  let calculatedSubtotal = 0;

  for (const item of data.items) {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
      include: { variants: true },
    });

    if (!product) continue;

    let retailPrice = Number(product.basePrice);
    if (item.variantId) {
      const v = product.variants.find((vr: any) => vr.id === item.variantId);
      if (v) retailPrice = Number(v.price);
    }

    const priceCalc = calculateTradePrice({ retailPrice, tradeAccount: account });
    const unitPrice = priceCalc.tradePrice ?? retailPrice;
    const lineTotal = unitPrice * item.quantity;
    calculatedSubtotal += lineTotal;

    verifiedLineItems.push({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      productImage: null,
      craft: item.craft || product.construction,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unitPrice,
      notes: item.notes || null,
    });
  }

  const rfq = await prisma.rFQ.create({
    data: {
      rfqNumber,
      tradeAccountId: account.id,
      notes: data.notes
        ? `${data.notes} | Target: ${data.targetDeliveryWeeks || "Standard"} | Dest: ${data.destinationCountry || account.country}`
        : `Quick order batch (${verifiedLineItems.length} lines)`,
      status: "SUBMITTED",
      items: {
        create: verifiedLineItems,
      },
    },
  });

  revalidatePath("/trade/portal/dashboard");
  revalidatePath("/trade/portal/quotes");

  return {
    success: true,
    rfqNumber: rfq.rfqNumber,
    rfqId: rfq.id,
    subtotal: calculatedSubtotal,
    currency: account.currency,
  };
}

// ==========================================
// 3. QUOTES WORKFLOW
// ==========================================

export async function getTradeQuotes(params?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const session = await requireTradeApproved("/trade/portal/quotes");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  // Team role enforcement: FINANCE sees invoices only
  if (session.memberRole === "FINANCE") {
    throw new Error("Forbidden: FINANCE role is restricted to invoices and billing only.");
  }

  const page = Math.max(1, params?.page || 1);
  const limit = Math.min(50, Math.max(5, params?.limit || 15));
  const skip = (page - 1) * limit;

  const whereClause: any = {
    tradeAccountId: account.id,
  };

  if (params?.status && params.status !== "ALL") {
    whereClause.status = params.status;
  }

  if (params?.search && params.search.trim()) {
    const s = params.search.trim();
    whereClause.OR = [
      { quoteNumber: { contains: s, mode: "insensitive" } },
      { items: { some: { productName: { contains: s, mode: "insensitive" } } } },
    ];
  }

  const [quotes, totalCount] = await Promise.all([
    prisma.quote.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        items: true,
        order: { select: { id: true, orderNumber: true, status: true } },
      },
    }),
    prisma.quote.count({ where: whereClause }),
  ]);

  return {
    quotes: quotes.map((q: any) => ({
      id: q.id,
      quoteNumber: q.quoteNumber,
      status: q.status,
      version: q.version,
      currency: q.currency,
      subtotalAmount: Number(q.subtotalAmount),
      shippingAmount: Number(q.shippingAmount || 0),
      totalAmount: Number(q.totalAmount),
      incoterm: q.incoterm,
      validUntil: q.validUntil,
      leadTimeWeeks: q.leadTimeWeeks,
      itemsCount: q.items.length,
      createdAt: q.createdAt,
      order: q.order,
      pdfUrl: q.pdfUrl,
    })),
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
  };
}

export async function getTradeQuoteById(quoteId: string) {
  const session = await requireTradeApproved(`/trade/portal/quotes/${quoteId}`);
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const quote = await prisma.quote.findFirst({
    where: {
      id: quoteId,
      tradeAccountId: account.id,
    },
    include: {
      items: true,
      versions: { orderBy: { versionNumber: "desc" } },
      order: {
        select: {
          id: true,
          orderNumber: true,
          status: true,
          buyerPoNumber: true,
        },
      },
    },
  });

  if (!quote) {
    throw new Error("Quote not found or unauthorized.");
  }

  return {
    id: quote.id,
    quoteNumber: quote.quoteNumber,
    status: quote.status,
    version: quote.version,
    currency: quote.currency,
    incoterm: quote.incoterm,
    incotermDetails: getIncotermDetails(quote.incoterm),
    customs: {
      defaultHsCode: getProductHsCode(),
      countryOfOrigin: getCountryOfOrigin(),
    },
    shippingMethod: quote.shippingMethod,
    paymentTerms: quote.paymentTerms,
    subtotalAmount: Number(quote.subtotalAmount),
    shippingAmount: Number(quote.shippingAmount || 0),
    insuranceAmount: Number(quote.insuranceAmount || 0),
    totalAmount: Number(quote.totalAmount),
    leadTimeWeeks: quote.leadTimeWeeks,
    validUntil: quote.validUntil,
    notes: quote.notes,
    pdfUrl: quote.pdfUrl,
    createdAt: quote.createdAt,
    acceptedAt: quote.acceptedAt,
    declinedAt: quote.declinedAt,
    declineReason: quote.declineReason,
    items: quote.items.map((it: any) => ({
      id: it.id,
      productName: it.productName,
      sku: it.sku,
      craft: it.craft,
      material: it.material,
      size: it.size,
      shape: it.shape,
      color: it.color,
      quantity: it.quantity,
      unitRetailPrice: it.unitRetailPrice ? Number(it.unitRetailPrice) : null,
      unitTradePrice: Number(it.unitTradePrice),
      totalPrice: Number(it.totalPrice),
      leadTimeWeeks: it.leadTimeWeeks,
      hsCode: getProductHsCode({ craft: it.craft, material: it.material }),
      countryOfOrigin: getCountryOfOrigin(),
      notes: it.notes,
    })),
    versions: quote.versions.map((v: any) => ({
      id: v.id,
      versionNumber: v.versionNumber,
      createdReason: v.createdReason,
      createdAt: v.createdAt,
    })),
    order: quote.order,
  };
}

export async function respondToQuote(data: {
  quoteId: string;
  action: "ACCEPT" | "DECLINE" | "REVISION_REQUESTED";
  comments?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/quotes");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const quote = await prisma.quote.findFirst({
    where: { id: data.quoteId, tradeAccountId: account.id },
  });

  if (!quote) throw new Error("Quote not found.");

  // Team role enforcement
  if (data.action === "ACCEPT" && session.memberRole === "VIEWER") {
    throw new Error("Forbidden: VIEWER role has read-only access and cannot accept quotes.");
  }
  if (session.memberRole === "FINANCE") {
    throw new Error("Forbidden: FINANCE role is restricted to invoices and billing only.");
  }

  if (data.action === "ACCEPT") {
    await prisma.quote.update({
      where: { id: quote.id },
      data: {
        status: "ACCEPTED",
        acceptedAt: new Date(),
      },
    });
  } else if (data.action === "DECLINE") {
    await prisma.quote.update({
      where: { id: quote.id },
      data: {
        status: "DECLINED",
        declinedAt: new Date(),
        declineReason: data.comments || "Declined by buyer",
      },
    });
  } else if (data.action === "REVISION_REQUESTED") {
    await prisma.quote.update({
      where: { id: quote.id },
      data: {
        status: "REVISION_REQUESTED",
        notes: quote.notes
          ? `${quote.notes}\n\n[Buyer Revision Request ${new Date().toISOString().slice(0, 10)}]: ${data.comments || "Requested revisions"}`
          : `[Buyer Revision Request]: ${data.comments}`,
      },
    });

    // Create a message thread automatically
    await prisma.tradeMessage.create({
      data: {
        tradeAccountId: account.id,
        senderId: session.user?.id || account.id,
        senderRole: "BUYER",
        quoteId: quote.id,
        subject: `Revision Requested for ${quote.quoteNumber}`,
        content: data.comments || "Buyer requested a revision on line items / commercial terms.",
      },
    });
  }

  revalidatePath(`/trade/portal/quotes/${data.quoteId}`);
  revalidatePath("/trade/portal/quotes");
  revalidatePath("/trade/portal/dashboard");

  return { success: true, action: data.action };
}

export async function convertQuoteToOrder(data: {
  quoteId: string;
  buyerPoNumber?: string;
  poDocumentUrl?: string;
  shippingAddressId?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/quotes");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  // Team role enforcement: VIEWER cannot order, FINANCE restricted to invoices
  if (session.memberRole === "VIEWER") {
    throw new Error("Forbidden: VIEWER role has read-only access and cannot place production orders.");
  }
  if (session.memberRole === "FINANCE") {
    throw new Error("Forbidden: FINANCE role is restricted to invoices and billing only.");
  }

  const quote = await prisma.quote.findFirst({
    where: { id: data.quoteId, tradeAccountId: account.id },
    include: { items: true },
  });

  if (!quote) throw new Error("Quote not found.");
  if (quote.status !== "ACCEPTED" && quote.status !== "SENT") {
    throw new Error("Quote must be accepted before converting to a production order.");
  }

  // Generate unique order number
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomHex = crypto.randomBytes(3).toString("hex").toUpperCase();
  const orderNumber = `KNT-${dateStr}-${randomHex}`;

  // Get shipping address
  let shippingAddressJson = account.billingAddress || {
    street: "Primary Atelier Address",
    city: account.city,
    country: account.country,
  };

  if (data.shippingAddressId) {
    const savedAddr = await prisma.tradeAddress.findUnique({
      where: { id: data.shippingAddressId },
    });
    if (savedAddr) {
      shippingAddressJson = {
        recipientName: savedAddr.recipientName,
        companyName: savedAddr.companyName,
        streetAddress: savedAddr.streetAddress,
        city: savedAddr.city,
        state: savedAddr.state,
        postalCode: savedAddr.postalCode,
        country: savedAddr.country,
        phone: savedAddr.phone,
      };
    }
  }

  // Create Order in a transaction
  const order = await prisma.$transaction(async (tx: any) => {
    // 1. Create TradeOrder
    const newOrder = await tx.tradeOrder.create({
      data: {
        orderNumber,
        buyerPoNumber: data.buyerPoNumber || null,
        tradeAccountId: account.id,
        quoteId: quote.id,
        status: "CONFIRMED",
        currency: quote.currency,
        incoterm: quote.incoterm || "FOB",
        subtotalAmount: quote.subtotalAmount,
        shippingAmount: quote.shippingAmount || 0,
        totalAmount: quote.totalAmount,
        shippingAddress: shippingAddressJson,
        strikeOffRequired: true,
        items: {
          create: quote.items.map((it: any) => ({
            productId: it.productId,
            productName: it.productName,
            sku: it.sku,
            size: it.size,
            shape: it.shape,
            color: it.color,
            craft: it.craft,
            material: it.material,
            customSpecs: it.customSpecs,
            quantity: it.quantity,
            unitPrice: it.unitTradePrice,
            totalPrice: it.totalPrice,
          })),
        },
        milestones: {
          create: [
            {
              stage: "LOOM_SETUP",
              title: "Loom Setup & Spec Review",
              description: "Factory floor weavers preparing looms and CAD drafting in Bhadohi.",
              completedAt: new Date(),
            },
          ],
        },
      },
    });

    // 2. Mark quote as accepted
    await tx.quote.update({
      where: { id: quote.id },
      data: { status: "ACCEPTED", acceptedAt: new Date() },
    });

    // 3. Create Proforma Invoice
    const invoiceNumber = `PI-${orderNumber}`;
    await tx.invoice.create({
      data: {
        invoiceNumber,
        tradeAccountId: account.id,
        orderId: newOrder.id,
        type: "PROFORMA",
        status: "ISSUED",
        currency: quote.currency,
        subtotalAmount: quote.subtotalAmount,
        shippingAmount: quote.shippingAmount || 0,
        totalAmount: quote.totalAmount,
        balanceDue: quote.totalAmount,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
        bankDetails: {
          bankName: "Standard Chartered Bank (Dubai) / HDFC Bank (India)",
          beneficiary: "Knotiq Rugs Atelier FZE",
          iban: "AE000000000000000000000",
          swift: "SCBLAEADXXX",
        },
      },
    });

    return newOrder;
  });

  revalidatePath(`/trade/portal/orders/${order.id}`);
  revalidatePath("/trade/portal/orders");
  revalidatePath("/trade/portal/quotes");
  revalidatePath("/trade/portal/invoices");
  revalidatePath("/trade/portal/dashboard");

  return {
    success: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
  };
}

export async function requestCustomQuote(data: {
  productName: string;
  size: string;
  shape?: string;
  craft?: string;
  material?: string;
  color?: string;
  quantity: number;
  pantoneCode?: string;
  cadFileUrls?: string[];
  targetDeliveryWeeks?: string;
  destinationCountry?: string;
  notes?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/quotes");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomHex = crypto.randomBytes(3).toString("hex").toUpperCase();
  const rfqNumber = `RFQ-BESPOKE-${dateStr}-${randomHex}`;

  const customSpecs = {
    pantoneCode: data.pantoneCode || null,
    cadFileUrls: data.cadFileUrls || [],
    targetDeliveryWeeks: data.targetDeliveryWeeks || null,
    destinationCountry: data.destinationCountry || account.country,
  };

  const rfq = await prisma.rFQ.create({
    data: {
      rfqNumber,
      tradeAccountId: account.id,
      notes: `Custom Bespoke Project: ${data.notes || "No notes"}`,
      status: "SUBMITTED",
      items: {
        create: [
          {
            productName: data.productName,
            craft: data.craft || "Hand-Knotted",
            size: data.size,
            color: data.color || data.pantoneCode || "Custom",
            quantity: Math.max(1, data.quantity || 1),
            notes: `Material: ${data.material || "100% Wool & Botanical Silk"}. Pantone: ${data.pantoneCode || "N/A"}. Target: ${data.targetDeliveryWeeks || "Standard"}. Dest: ${data.destinationCountry || account.country}`,
          },
        ],
      },
    },
  });

  revalidatePath("/trade/portal/quotes");
  revalidatePath("/trade/portal/dashboard");

  return { success: true, rfqNumber: rfq.rfqNumber, id: rfq.id };
}

// ==========================================
// 4. ORDERS WORKFLOW
// ==========================================

export async function getTradeOrders(params?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const session = await requireTradeApproved("/trade/portal/orders");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  // Team role enforcement: FINANCE sees invoices only
  if (session.memberRole === "FINANCE") {
    throw new Error("Forbidden: FINANCE role is restricted to invoices and billing only.");
  }

  const page = Math.max(1, params?.page || 1);
  const limit = Math.min(50, Math.max(5, params?.limit || 15));
  const skip = (page - 1) * limit;

  const whereClause: any = {
    tradeAccountId: account.id,
  };

  if (params?.status && params.status !== "ALL") {
    whereClause.status = params.status;
  }

  if (params?.search && params.search.trim()) {
    const s = params.search.trim();
    whereClause.OR = [
      { orderNumber: { contains: s, mode: "insensitive" } },
      { buyerPoNumber: { contains: s, mode: "insensitive" } },
      { items: { some: { productName: { contains: s, mode: "insensitive" } } } },
    ];
  }

  const [orders, totalCount] = await Promise.all([
    prisma.tradeOrder.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        items: true,
        milestones: { orderBy: { createdAt: "desc" }, take: 1 },
        shipments: { orderBy: { dispatchedAt: "desc" }, take: 1 },
      },
    }),
    prisma.tradeOrder.count({ where: whereClause }),
  ]);

  return {
    orders: orders.map((o: any) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      buyerPoNumber: o.buyerPoNumber,
      status: o.status,
      currency: o.currency,
      totalAmount: Number(o.totalAmount),
      paidAmount: Number(o.paidAmount || 0),
      incoterm: o.incoterm,
      strikeOffRequired: o.strikeOffRequired,
      strikeOffApproved: o.strikeOffApproved,
      targetDispatch: o.targetDispatch,
      itemsCount: o.items.length,
      createdAt: o.createdAt,
      latestMilestone: o.milestones[0] || null,
      latestShipment: o.shipments[0] || null,
    })),
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
  };
}

export async function getTradeOrderById(orderId: string) {
  const session = await requireTradeApproved(`/trade/portal/orders/${orderId}`);
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const order = await prisma.tradeOrder.findFirst({
    where: { id: orderId, tradeAccountId: account.id },
    include: {
      items: true,
      milestones: { orderBy: { createdAt: "asc" } },
      shipments: { orderBy: { dispatchedAt: "desc" } },
      invoices: true,
    },
  });

  if (!order) throw new Error("Order not found or unauthorized.");

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    buyerPoNumber: order.buyerPoNumber,
    status: order.status,
    currency: order.currency,
    incoterm: order.incoterm,
    incotermDetails: getIncotermDetails(order.incoterm),
    customs: {
      defaultHsCode: getProductHsCode(),
      countryOfOrigin: getCountryOfOrigin(),
    },
    subtotalAmount: Number(order.subtotalAmount),
    shippingAmount: Number(order.shippingAmount || 0),
    totalAmount: Number(order.totalAmount),
    paidAmount: Number(order.paidAmount || 0),
    balanceDue: Number(order.totalAmount) - Number(order.paidAmount || 0),
    shippingAddress: order.shippingAddress,
    billingAddress: order.billingAddress,
    strikeOffRequired: order.strikeOffRequired,
    strikeOffApproved: order.strikeOffApproved,
    strikeOffNotes: order.strikeOffNotes,
    targetDispatch: order.targetDispatch,
    confirmedAt: order.confirmedAt,
    createdAt: order.createdAt,
    items: order.items.map((it: any) => ({
      id: it.id,
      productName: it.productName,
      sku: it.sku,
      size: it.size,
      shape: it.shape,
      color: it.color,
      craft: it.craft,
      material: it.material,
      quantity: it.quantity,
      unitPrice: Number(it.unitPrice),
      totalPrice: Number(it.totalPrice),
      hsCode: getProductHsCode({ craft: it.craft, material: it.material }),
      countryOfOrigin: getCountryOfOrigin(),
    })),
    milestones: order.milestones.map((m: any) => ({
      id: m.id,
      stage: m.stage,
      title: m.title,
      description: m.description,
      mediaUrls: Array.isArray(m.mediaUrls) ? m.mediaUrls : [],
      completedAt: m.completedAt,
      createdAt: m.createdAt,
    })),
    shipments: order.shipments.map((s: any) => ({
      id: s.id,
      carrier: s.carrier,
      trackingNumber: s.trackingNumber,
      trackingUrl: s.trackingUrl,
      shippingType: s.shippingType,
      billOfLading: s.billOfLading,
      dispatchedAt: s.dispatchedAt,
      estimatedArrival: s.estimatedArrival,
      deliveredAt: s.deliveredAt,
      documents: s.documents || {},
    })),
    invoices: order.invoices.map((inv: any) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      type: inv.type,
      status: inv.status,
      totalAmount: Number(inv.totalAmount),
      balanceDue: Number(inv.balanceDue),
      dueDate: inv.dueDate,
      pdfUrl: inv.pdfUrl,
    })),
  };
}

export async function respondToStrikeOff(data: {
  orderId: string;
  approved: boolean;
  notes?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/orders");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const order = await prisma.tradeOrder.findFirst({
    where: { id: data.orderId, tradeAccountId: account.id },
  });

  if (!order) throw new Error("Order not found.");

  await prisma.tradeOrder.update({
    where: { id: order.id },
    data: {
      strikeOffApproved: data.approved,
      strikeOffNotes: data.notes || (data.approved ? "Approved by buyer" : "Changes requested"),
      status: data.approved ? "IN_PRODUCTION" : order.status,
    },
  });

  // Create an update milestone
  await prisma.tradeOrderMilestone.create({
    data: {
      orderId: order.id,
      stage: "STRIKE_OFF_APPROVAL",
      title: data.approved ? "Strike-Off Approved by Buyer" : "Strike-Off Revision Requested",
      description: data.notes || (data.approved ? "Physical sample approved. Proceeding to loom weaving." : "Weavers will adjust color/pile density before full production."),
      completedAt: data.approved ? new Date() : null,
    },
  });

  revalidatePath(`/trade/portal/orders/${data.orderId}`);
  revalidatePath("/trade/portal/orders");

  return { success: true, approved: data.approved };
}

export async function confirmOrderDelivery(data: { orderId: string }) {
  const session = await requireTradeApproved("/trade/portal/orders");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const order = await prisma.tradeOrder.findFirst({
    where: { id: data.orderId, tradeAccountId: account.id },
    include: { shipments: true },
  });

  if (!order) throw new Error("Order not found.");

  await prisma.tradeOrder.update({
    where: { id: order.id },
    data: { status: "DELIVERED" },
  });

  if (order.shipments && order.shipments.length > 0) {
    await prisma.tradeShipment.update({
      where: { id: order.shipments[0].id },
      data: { deliveredAt: new Date() },
    });
  }

  revalidatePath(`/trade/portal/orders/${data.orderId}`);
  revalidatePath("/trade/portal/orders");

  return { success: true };
}

export async function submitOrderClaim(data: {
  orderId: string;
  claimType: string;
  description: string;
  photoUrls: string[];
}) {
  const session = await requireTradeApproved("/trade/portal/orders");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const order = await prisma.tradeOrder.findFirst({
    where: { id: data.orderId, tradeAccountId: account.id },
  });

  if (!order) throw new Error("Order not found.");

  // Log in trade audit log
  await prisma.tradeAuditLog.create({
    data: {
      entityType: "ORDER",
      entityId: order.id,
      action: "ORDER_CLAIM_FILED",
      performedBy: session.user?.id || account.id,
      note: data.description,
      newState: {
        orderNumber: order.orderNumber,
        claimType: data.claimType,
        photoUrls: data.photoUrls,
      },
    },
  });

  // Post into order message thread
  await prisma.tradeMessage.create({
    data: {
      tradeAccountId: account.id,
      senderId: session.user?.id || account.id,
      senderRole: "BUYER",
      orderId: order.id,
      subject: `Claim Filed for ${order.orderNumber}: ${data.claimType}`,
      content: data.description,
      attachments: data.photoUrls,
    },
  });

  revalidatePath(`/trade/portal/orders/${data.orderId}`);

  return { success: true };
}

// ==========================================
// 5. SAMPLES, MEMO LOANS & RUG HOLDS
// ==========================================

export async function getTradeSamplesAndMemos() {
  const session = await requireTradeApproved("/trade/portal/samples");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const sampleRequests = await prisma.sampleRequest.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { createdAt: "desc" },
  });

  const memos = await prisma.tradeMemo.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { returnDueDate: "asc" },
  });

  const holds = await prisma.tradeHold.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { expiresAt: "asc" },
  });

  return {
    sampleRequests: sampleRequests.map((s: any) => ({
      id: s.id,
      swatchNames: s.swatchNames,
      notes: s.notes,
      status: s.status,
      trackingNumber: s.trackingNumber,
      createdAt: s.createdAt,
    })),
    memos: memos.map((m: any) => ({
      id: m.id,
      memoNumber: m.memoNumber,
      productId: m.productId,
      rugDetails: m.rugDetails,
      status: m.status,
      dispatchDate: m.dispatchDate,
      returnDueDate: m.returnDueDate,
      returnedDate: m.returnedDate,
      trackingNumber: m.trackingNumber,
      courier: m.courier,
      conditionNotes: m.conditionNotes,
      depositAmount: m.depositAmount ? Number(m.depositAmount) : null,
    })),
    holds: holds.map((h: any) => ({
      id: h.id,
      productId: h.productId,
      variantId: h.variantId,
      clientLabel: h.clientLabel,
      status: h.status,
      expiresAt: h.expiresAt,
      notes: h.notes,
      createdAt: h.createdAt,
    })),
  };
}

export async function requestMemoExtension(data: {
  memoId: string;
  requestedReturnDate: string;
  reason: string;
}) {
  const session = await requireTradeApproved("/trade/portal/samples");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const memo = await prisma.tradeMemo.findFirst({
    where: { id: data.memoId, tradeAccountId: account.id },
  });

  if (!memo) throw new Error("Memo loan not found.");

  // Post message to account manager
  await prisma.tradeMessage.create({
    data: {
      tradeAccountId: account.id,
      senderId: session.user?.id || account.id,
      senderRole: "BUYER",
      subject: `Memo Return Extension Request: ${memo.memoNumber}`,
      content: `Buyer requested extension until ${data.requestedReturnDate}. Reason: ${data.reason}`,
    },
  });

  return { success: true };
}

export async function createRugHold(data: {
  productId: string;
  variantId?: string;
  clientLabel?: string;
  notes?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/samples");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  // 72 hour default hold
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

  const hold = await prisma.tradeHold.create({
    data: {
      tradeAccountId: account.id,
      productId: data.productId,
      variantId: data.variantId || null,
      clientLabel: data.clientLabel || "Client Presentation",
      expiresAt,
      notes: data.notes || null,
      status: "ACTIVE",
    },
  });

  revalidatePath("/trade/portal/samples");

  return { success: true, id: hold.id, expiresAt };
}

export async function releaseRugHold(data: { holdId: string }) {
  const session = await requireTradeApproved("/trade/portal/samples");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  await prisma.tradeHold.updateMany({
    where: { id: data.holdId, tradeAccountId: account.id },
    data: { status: "RELEASED" },
  });

  revalidatePath("/trade/portal/samples");

  return { success: true };
}

// ==========================================
// 6. PROJECTS (FOR DESIGNERS & RETAIL)
// ==========================================

export async function getTradeProjects() {
  const session = await requireTradeApproved("/trade/portal/projects");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const projects = await prisma.tradeProject.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { updatedAt: "desc" },
    include: {
      items: true,
    },
  });

  return projects.map((p: any) => ({
    id: p.id,
    name: p.name,
    clientName: p.clientName,
    notes: p.notes,
    shareToken: p.shareToken,
    isShareable: p.isShareable,
    itemsCount: p.items.length,
    updatedAt: p.updatedAt,
    createdAt: p.createdAt,
  }));
}

export async function getTradeProjectById(projectId: string) {
  const session = await requireTradeApproved(`/trade/portal/projects/${projectId}`);
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const project = await prisma.tradeProject.findFirst({
    where: { id: projectId, tradeAccountId: account.id },
    include: {
      items: true,
    },
  });

  if (!project) throw new Error("Project not found.");

  // Fetch product details for items
  const itemsWithProduct = await Promise.all(
    project.items.map(async (item: any) => {
      const prod = await prisma.product.findUnique({
        where: { id: item.productId },
        include: {
          images: { take: 2 },
          variants: true,
        },
      });

      const selectedVariant = item.variantId
        ? prod?.variants.find((v: any) => v.id === item.variantId)
        : prod?.variants[0];

      const retailPrice = Number(selectedVariant?.price || prod?.basePrice || 0);
      const tradePriceCalc = calculateTradePrice({ retailPrice, tradeAccount: account });

      return {
        id: item.id,
        productId: item.productId,
        variantId: item.variantId,
        roomLabel: item.roomLabel,
        notes: item.notes,
        createdAt: item.createdAt,
        product: prod
          ? {
              name: prod.name,
              slug: prod.slug,
              craft: prod.construction,
              material: prod.material,
              imageUrl: prod.images[0]?.url || "/placeholder-rug.jpg",
              size: selectedVariant?.size || "Standard",
              color: selectedVariant?.color || "Custom",
              retailPrice,
              tradePrice: tradePriceCalc.tradePrice ?? retailPrice,
              stock: selectedVariant?.stock || 0,
            }
          : null,
      };
    })
  );

  return {
    id: project.id,
    name: project.name,
    clientName: project.clientName,
    notes: project.notes,
    shareToken: project.shareToken,
    isShareable: project.isShareable,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    items: itemsWithProduct,
  };
}

export async function createTradeProject(data: {
  name: string;
  clientName?: string;
  notes?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/projects");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const shareToken = crypto.randomBytes(16).toString("hex");

  const project = await prisma.tradeProject.create({
    data: {
      tradeAccountId: account.id,
      name: data.name,
      clientName: data.clientName || null,
      notes: data.notes || null,
      shareToken,
      isShareable: false,
    },
  });

  revalidatePath("/trade/portal/projects");

  return { success: true, id: project.id };
}

export async function addRugToProject(data: {
  projectId: string;
  productId: string;
  variantId?: string;
  roomLabel?: string;
  notes?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/projects");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const project = await prisma.tradeProject.findFirst({
    where: { id: data.projectId, tradeAccountId: account.id },
  });

  if (!project) throw new Error("Project not found.");

  const item = await prisma.tradeProjectItem.create({
    data: {
      projectId: project.id,
      productId: data.productId,
      variantId: data.variantId || null,
      roomLabel: data.roomLabel || null,
      notes: data.notes || null,
    },
  });

  await prisma.tradeProject.update({
    where: { id: project.id },
    data: { updatedAt: new Date() },
  });

  revalidatePath(`/trade/portal/projects/${data.projectId}`);
  revalidatePath("/trade/portal/projects");

  return { success: true, itemId: item.id };
}

export async function removeRugFromProject(data: {
  projectId: string;
  itemId: string;
}) {
  const session = await requireTradeApproved("/trade/portal/projects");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const project = await prisma.tradeProject.findFirst({
    where: { id: data.projectId, tradeAccountId: account.id },
  });

  if (!project) throw new Error("Project not found.");

  await prisma.tradeProjectItem.delete({
    where: { id: data.itemId },
  });

  revalidatePath(`/trade/portal/projects/${data.projectId}`);

  return { success: true };
}

export async function toggleProjectSharing(data: {
  projectId: string;
  isShareable: boolean;
}) {
  const session = await requireTradeApproved("/trade/portal/projects");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  let project = await prisma.tradeProject.findFirst({
    where: { id: data.projectId, tradeAccountId: account.id },
  });

  if (!project) throw new Error("Project not found.");

  let shareToken = project.shareToken;
  if (!shareToken) {
    shareToken = crypto.randomBytes(16).toString("hex");
  }

  await prisma.tradeProject.update({
    where: { id: project.id },
    data: {
      isShareable: data.isShareable,
      shareToken,
    },
  });

  revalidatePath(`/trade/portal/projects/${data.projectId}`);

  return {
    success: true,
    isShareable: data.isShareable,
    shareUrl: `/trade/share/${shareToken}`,
  };
}

/**
 * Public Client-Safe Reader:
 * Returns rug spec, hi-res photos, craft, but ZERO PRICING.
 */
export async function getPublicProjectShare(shareToken: string) {
  const prisma = getSafeDb();

  const project = await prisma.tradeProject.findUnique({
    where: { shareToken },
    include: {
      items: true,
      tradeAccount: {
        select: {
          companyName: true,
        },
      },
    },
  });

  if (!project || !project.isShareable) {
    return null;
  }

  const items = await Promise.all(
    project.items.map(async (item: any) => {
      const prod = await prisma.product.findUnique({
        where: { id: item.productId },
        include: {
          images: true,
          variants: true,
        },
      });

      const selectedVariant = item.variantId
        ? prod?.variants.find((v: any) => v.id === item.variantId)
        : prod?.variants[0];

      return {
        id: item.id,
        roomLabel: item.roomLabel,
        notes: item.notes,
        rug: prod
          ? {
              name: prod.name,
              craft: prod.construction,
              material: prod.material,
              size: selectedVariant?.size || "Custom / As Specified",
              color: selectedVariant?.color || "Custom",
              images: prod.images.map((img: any) => img.url),
            }
          : null,
      };
    })
  );

  return {
    projectName: project.name,
    clientName: project.clientName,
    notes: project.notes,
    designerCompany: project.tradeAccount.companyName,
    items,
  };
}

// ==========================================
// 7. INVOICES & PAYMENTS
// ==========================================

export async function getTradeInvoices(params?: { status?: string }) {
  const session = await requireTradeApproved("/trade/portal/invoices");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const whereClause: any = { tradeAccountId: account.id };
  if (params?.status && params.status !== "ALL") {
    whereClause.status = params.status;
  }

  const invoices = await prisma.invoice.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      order: { select: { orderNumber: true, buyerPoNumber: true } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  const totalOutstanding = invoices
    .filter((inv: any) => inv.status !== "PAID" && inv.status !== "CANCELLED")
    .reduce((acc: number, inv: any) => acc + Number(inv.balanceDue || 0), 0);

  return {
    invoices: invoices.map((inv: any) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      orderNumber: inv.order?.orderNumber || null,
      buyerPoNumber: inv.order?.buyerPoNumber || null,
      type: inv.type,
      status: inv.status,
      currency: inv.currency,
      subtotalAmount: Number(inv.subtotalAmount),
      taxAmount: Number(inv.taxAmount || 0),
      shippingAmount: Number(inv.shippingAmount || 0),
      totalAmount: Number(inv.totalAmount),
      amountPaid: Number(inv.amountPaid || 0),
      balanceDue: Number(inv.balanceDue),
      dueDate: inv.dueDate,
      issuedDate: inv.issuedDate,
      pdfUrl: inv.pdfUrl,
      bankDetails: inv.bankDetails || {
        bankName: "Standard Chartered Bank (Dubai) / HDFC Bank (India)",
        beneficiary: "Knotiq Rugs Atelier FZE",
        iban: "AE000000000000000000000",
        swift: "SCBLAEADXXX",
      },
      payments: inv.payments.map((p: any) => ({
        id: p.id,
        amount: Number(p.amount),
        currency: p.currency,
        referenceNumber: p.referenceNumber,
        status: p.status,
        proofFileUrl: p.proofFileUrl,
        createdAt: p.createdAt,
      })),
    })),
    totalOutstanding,
    currency: account.currency,
    creditLimit: account.creditLimit ? Number(account.creditLimit) : null,
    availableCredit: account.creditLimit
      ? Math.max(0, Number(account.creditLimit) - totalOutstanding)
      : null,
    taxTreatment: getInvoiceTaxTreatment({
      tradeAccount: account,
      invoiceSubtotal: totalOutstanding,
    }),
  };
}

export async function uploadPaymentProof(data: {
  invoiceId: string;
  referenceNumber: string;
  amount: number;
  proofFileUrl: string;
  notes?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/invoices");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const invoice = await prisma.invoice.findFirst({
    where: { id: data.invoiceId, tradeAccountId: account.id },
  });

  if (!invoice) throw new Error("Invoice not found.");

  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      amount: data.amount,
      currency: invoice.currency,
      referenceNumber: data.referenceNumber,
      proofFileUrl: data.proofFileUrl,
      status: "PENDING_VERIFICATION",
      notes: data.notes || null,
    },
  });

  // Post automatic message to finance
  await prisma.tradeMessage.create({
    data: {
      tradeAccountId: account.id,
      senderId: session.user?.id || account.id,
      senderRole: "BUYER",
      subject: `Payment Proof Uploaded: ${invoice.invoiceNumber}`,
      content: `Payment reference #${data.referenceNumber} for ${invoice.currency} ${data.amount} uploaded for verification.`,
      attachments: [data.proofFileUrl],
    },
  });

  revalidatePath("/trade/portal/invoices");

  return { success: true, paymentId: payment.id };
}

// ==========================================
// 8. ACCOUNT, TEAM & ADDRESSES
// ==========================================

export async function getTradeAccountProfile() {
  const session = await requireTradeApproved("/trade/portal/account");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const [addresses, members, fullAccount] = await Promise.all([
    prisma.tradeAddress.findMany({
      where: { tradeAccountId: account.id },
      orderBy: { isDefault: "desc" },
    }),
    prisma.tradeMember.findMany({
      where: { tradeAccountId: account.id },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.tradeAccount.findUnique({
      where: { id: account.id },
    }),
  ]);

  return {
    account: {
      id: account.id,
      companyName: fullAccount?.companyName || account.companyName,
      tradingName: fullAccount?.tradingName,
      businessType: fullAccount?.businessType,
      track: fullAccount?.track || account.track,
      currency: fullAccount?.currency || account.currency,
      taxId: fullAccount?.taxId,
      taxIds: fullAccount?.taxIds || {},
      website: fullAccount?.website,
      country: fullAccount?.country || account.country,
      city: fullAccount?.city || account.city,
      discountPercent: Number(fullAccount?.discountPercent || 0),
      creditLimit: fullAccount?.creditLimit ? Number(fullAccount.creditLimit) : null,
      paymentTermsText: fullAccount?.paymentTermsText,
      billingAddress: fullAccount?.billingAddress || {},
      agreementAcceptedAt: fullAccount?.agreementAcceptedAt,
    },
    addresses: addresses.map((a: any) => ({
      id: a.id,
      label: a.label,
      recipientName: a.recipientName,
      companyName: a.companyName,
      streetAddress: a.streetAddress,
      apartment: a.apartment,
      city: a.city,
      state: a.state,
      postalCode: a.postalCode,
      country: a.country,
      phone: a.phone,
      isDefault: a.isDefault,
      deliveryNotes: a.deliveryNotes,
    })),
    members: members.map((m: any) => ({
      id: m.id,
      name: m.user ? `${m.user.firstName || ""} ${m.user.lastName || ""}`.trim() || "Team Member" : "Team Member",
      email: m.user?.email,
      role: m.role,
      status: m.status,
      title: m.title,
      phone: m.phone,
      canApproveOrders: m.canApproveOrders,
      spendingLimit: m.spendingLimit ? Number(m.spendingLimit) : null,
      createdAt: m.createdAt,
    })),
  };
}

export async function updateTradeAccountProfile(data: {
  companyName?: string;
  tradingName?: string;
  website?: string;
  taxId?: string;
  taxIds?: any;
  billingAddress?: any;
}) {
  const session = await requireTradeApproved("/trade/portal/account");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  await prisma.tradeAccount.update({
    where: { id: account.id },
    data: {
      companyName: data.companyName || undefined,
      tradingName: data.tradingName !== undefined ? data.tradingName : undefined,
      website: data.website !== undefined ? data.website : undefined,
      taxId: data.taxId !== undefined ? data.taxId : undefined,
      taxIds: data.taxIds !== undefined ? data.taxIds : undefined,
      billingAddress: data.billingAddress !== undefined ? data.billingAddress : undefined,
    },
  });

  revalidatePath("/trade/portal/account");
  revalidatePath("/trade/portal/dashboard");

  return { success: true };
}

export async function createTradeAddress(data: {
  label: string;
  recipientName: string;
  companyName?: string;
  streetAddress: string;
  apartment?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault?: boolean;
  deliveryNotes?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/account");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  if (data.isDefault) {
    await prisma.tradeAddress.updateMany({
      where: { tradeAccountId: account.id },
      data: { isDefault: false },
    });
  }

  const address = await prisma.tradeAddress.create({
    data: {
      tradeAccountId: account.id,
      label: data.label,
      recipientName: data.recipientName,
      companyName: data.companyName || null,
      streetAddress: data.streetAddress,
      apartment: data.apartment || null,
      city: data.city,
      state: data.state || null,
      postalCode: data.postalCode,
      country: data.country,
      phone: data.phone,
      isDefault: data.isDefault || false,
      deliveryNotes: data.deliveryNotes || null,
    },
  });

  revalidatePath("/trade/portal/account");

  return { success: true, id: address.id };
}

export async function deleteTradeAddress(addressId: string) {
  const session = await requireTradeApproved("/trade/portal/account");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  await prisma.tradeAddress.deleteMany({
    where: { id: addressId, tradeAccountId: account.id },
  });

  revalidatePath("/trade/portal/account");

  return { success: true };
}

export async function inviteTradeMember(data: {
  email: string;
  name: string;
  role: "BUYER" | "FINANCE" | "VIEWER";
  title?: string;
  phone?: string;
  spendingLimit?: number;
}) {
  const session = await requireTradeApproved("/trade/portal/account");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  // Find or create user
  let user = await prisma.user.findUnique({
    where: { email: data.email.toLowerCase().trim() },
  });

  if (!user) {
    const nameParts = (data.name || "Team Member").trim().split(/\s+/);
    const firstName = nameParts[0] || "Team";
    const lastName = nameParts.slice(1).join(" ") || "Member";
    user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase().trim(),
        firstName,
        lastName,
        password: "$2a$10$temporaryDummyPasswordHashForInvitedMember123",
        role: "CUSTOMER",
      },
    });
  }

  // Check if member already exists
  const existing = await prisma.tradeMember.findUnique({
    where: {
      tradeAccountId_userId: {
        tradeAccountId: account.id,
        userId: user.id,
      },
    },
  });

  if (existing) {
    throw new Error("This user is already a member of this trade account.");
  }

  const member = await prisma.tradeMember.create({
    data: {
      tradeAccountId: account.id,
      userId: user.id,
      role: data.role,
      status: "ACTIVE",
      title: data.title || null,
      phone: data.phone || null,
      spendingLimit: data.spendingLimit ? data.spendingLimit : null,
    },
  });

  revalidatePath("/trade/portal/account");

  return { success: true, memberId: member.id };
}

export async function updateTradeMemberStatus(data: {
  memberId: string;
  status: "ACTIVE" | "DISABLED";
  role?: "OWNER" | "BUYER" | "FINANCE" | "VIEWER";
}) {
  const session = await requireTradeApproved("/trade/portal/account");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  await prisma.tradeMember.updateMany({
    where: { id: data.memberId, tradeAccountId: account.id },
    data: {
      status: data.status,
      role: data.role || undefined,
    },
  });

  revalidatePath("/trade/portal/account");

  return { success: true };
}

// ==========================================
// 9. MESSAGES WORKFLOW
// ==========================================

export async function getTradeMessages(params?: {
  quoteId?: string;
  orderId?: string;
}) {
  const session = await requireTradeApproved("/trade/portal/messages");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  const whereClause: any = { tradeAccountId: account.id };
  if (params?.quoteId) whereClause.quoteId = params.quoteId;
  if (params?.orderId) whereClause.orderId = params.orderId;

  const messages = await prisma.tradeMessage.findMany({
    where: whereClause,
    orderBy: { createdAt: "asc" },
  });

  return messages.map((m: any) => ({
    id: m.id,
    senderId: m.senderId,
    senderRole: m.senderRole,
    subject: m.subject,
    content: m.content,
    attachments: Array.isArray(m.attachments) ? m.attachments : [],
    quoteId: m.quoteId,
    orderId: m.orderId,
    isRead: m.isRead,
    createdAt: m.createdAt,
  }));
}

export async function sendTradeMessage(data: {
  content: string;
  subject?: string;
  quoteId?: string;
  orderId?: string;
  attachments?: string[];
}) {
  const session = await requireTradeApproved("/trade/portal/messages");
  const account = session.tradeAccount!;
  const prisma = getSafeDb();

  if (!data.content || !data.content.trim()) {
    throw new Error("Message content cannot be blank.");
  }

  const msg = await prisma.tradeMessage.create({
    data: {
      tradeAccountId: account.id,
      senderId: session.user?.id || account.id,
      senderRole: "BUYER",
      subject: data.subject || null,
      content: data.content.trim(),
      attachments: data.attachments || [],
      quoteId: data.quoteId || null,
      orderId: data.orderId || null,
      isRead: false,
    },
  });

  if (data.quoteId) revalidatePath(`/trade/portal/quotes/${data.quoteId}`);
  if (data.orderId) revalidatePath(`/trade/portal/orders/${data.orderId}`);
  revalidatePath("/trade/portal/messages");

  return { success: true, messageId: msg.id };
}
