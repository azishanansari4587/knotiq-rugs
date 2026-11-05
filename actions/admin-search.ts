"use server";

import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle?: string;
  category: "Products" | "Orders" | "Customers" | "Inquiries" | "Quotations";
  href: string;
  badge?: string;
}

export interface AdminSearchResults {
  products: SearchResultItem[];
  orders: SearchResultItem[];
  customers: SearchResultItem[];
  inquiries: SearchResultItem[];
  quotations: SearchResultItem[];
}

export async function searchAdmin(query: string): Promise<AdminSearchResults> {
  await requireAdmin();

  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) {
    return {
      products: [],
      orders: [],
      customers: [],
      inquiries: [],
      quotations: [],
    };
  }

  const numericQuery = parseInt(trimmed, 10);
  const isNumeric = !isNaN(numericQuery);

  const [
    products,
    orders,
    users,
    quotes,
    contactInquiries,
    customInquiries,
    tradeApplications,
    catalogueRequests,
  ] = await Promise.all([
    // Products (search name or slug)
    db.product.findMany({
      where: {
        OR: [
          { name: { contains: trimmed } },
          { slug: { contains: trimmed } },
        ],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        category: { select: { name: true } },
      },
      take: 4,
    }),

    // Orders (search by orderNumber if numeric, or user name/email)
    db.order.findMany({
      where: {
        OR: [
          ...(isNumeric ? [{ orderNumber: numericQuery }] : []),
          { user: { firstName: { contains: trimmed } } },
          { user: { lastName: { contains: trimmed } } },
          { user: { email: { contains: trimmed } } },
        ],
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        totalAmount: true,
        user: { select: { firstName: true, lastName: true, email: true } },
      },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),

    // Customers (search user details)
    db.user.findMany({
      where: {
        OR: [
          { firstName: { contains: trimmed } },
          { lastName: { contains: trimmed } },
          { email: { contains: trimmed } },
          { phone: { contains: trimmed } },
        ],
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
      take: 4,
    }),

    // Quotations (search by quoteNumber, buyerName, buyerCompany, buyerEmail)
    ((db as any).quote?.findMany?.({
      where: {
        OR: [
          { quoteNumber: { contains: trimmed } },
          { buyerName: { contains: trimmed } },
          { buyerCompany: { contains: trimmed } },
          { buyerEmail: { contains: trimmed } },
        ],
      },
      select: {
        id: true,
        quoteNumber: true,
        buyerName: true,
        buyerCompany: true,
        buyerEmail: true,
        status: true,
        totalAmount: true,
        currency: true,
      },
      take: 4,
      orderBy: { createdAt: "desc" },
    }) || Promise.resolve([])) as Promise<any[]>,

    // Contact Inquiries
    db.contactInquiry.findMany({
      where: {
        OR: [
          { firstName: { contains: trimmed } },
          { lastName: { contains: trimmed } },
          { email: { contains: trimmed } },
          { message: { contains: trimmed } },
        ],
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        status: true,
      },
      take: 2,
      orderBy: { createdAt: "desc" },
    }),

    // Custom Inquiries
    db.customInquiry.findMany({
      where: {
        OR: [
          { name: { contains: trimmed } },
          { email: { contains: trimmed } },
          { phone: { contains: trimmed } },
          { patternVision: { contains: trimmed } },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
      },
      take: 2,
      orderBy: { createdAt: "desc" },
    }),

    // Trade Applications
    db.tradeApplication.findMany({
      where: {
        OR: [
          { companyName: { contains: trimmed } },
          { contactName: { contains: trimmed } },
          { contactEmail: { contains: trimmed } },
        ],
      },
      select: {
        id: true,
        companyName: true,
        contactName: true,
        contactEmail: true,
        status: true,
      },
      take: 2,
      orderBy: { createdAt: "desc" },
    }),

    // Catalogue Requests
    db.catalogueRequest.findMany({
      where: {
        OR: [
          { name: { contains: trimmed } },
          { email: { contains: trimmed } },
        ],
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        catalogue: { select: { title: true } },
      },
      take: 2,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    products: products.map((p) => ({
      id: p.id,
      title: p.name,
      subtitle: p.category?.name || "Uncategorized",
      category: "Products" as const,
      href: `/admin/products/${p.id}`,
    })),

    orders: orders.map((o) => ({
      id: o.id,
      title: `Order #${o.orderNumber}`,
      subtitle: `${o.user?.firstName || ""} ${o.user?.lastName || ""} (${o.user?.email || ""})`.trim(),
      category: "Orders" as const,
      href: `/admin/orders/${o.id}`,
      badge: o.status,
    })),

    customers: users.map((u) => ({
      id: u.id,
      title: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email,
      subtitle: u.email,
      category: "Customers" as const,
      href: `/admin/customers/${u.id}`,
      badge: u.role,
    })),

    quotations: ((quotes || []) as any[]).map((q) => ({
      id: q.id,
      title: `Quote ${q.quoteNumber || ""}`,
      subtitle: `${q.buyerName || ""} ${q.buyerCompany ? "(" + q.buyerCompany + ")" : ""} · ${q.currency || "USD"} ${Number(q.totalAmount || 0).toLocaleString()}`.trim(),
      category: "Quotations" as const,
      href: `/admin/quotations/${q.id}`,
      badge: q.status,
    })),

    inquiries: [
      ...contactInquiries.map((c) => ({
        id: c.id,
        title: `${c.firstName} ${c.lastName}`.trim(),
        subtitle: `General: ${c.email}`,
        category: "Inquiries" as const,
        href: `/admin/leads/${c.id}?type=inquiry`,
        badge: c.status,
      })),
      ...customInquiries.map((ci) => ({
        id: ci.id,
        title: ci.name,
        subtitle: `Custom Rug: ${ci.email}`,
        category: "Inquiries" as const,
        href: `/admin/leads/${ci.id}?type=custom_order`,
        badge: ci.status,
      })),
      ...tradeApplications.map((t) => ({
        id: t.id,
        title: `${t.companyName} (${t.contactName})`,
        subtitle: `Trade: ${t.contactEmail}`,
        category: "Inquiries" as const,
        href: `/admin/leads/${t.id}?type=trade_application`,
        badge: t.status,
      })),
      ...catalogueRequests.map((cr) => ({
        id: cr.id,
        title: `${cr.name} (${cr.catalogue?.title || "Catalogue"})`,
        subtitle: `Catalogue: ${cr.email}`,
        category: "Inquiries" as const,
        href: `/admin/leads/${cr.id}?type=catalogue_request`,
        badge: cr.status,
      })),
    ],
  };
}
