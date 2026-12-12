import { tool } from "ai";
import { z } from "zod";
import { db } from "@/lib/db";
import { hasPrice } from "@/lib/pricing";
import { submitContactForm } from "@/actions/contact";

export type ChatProduct = {
  name: string;
  url: string;
  image: string | null;
  category: string;
  construction: string | null;
  material: string | null;
  colors: string[];
  sizes: string[];
  fromPrice: number | null; // null = price on request
};

export function buildChatTools(isPriceVisible: boolean) {
  const toCard = (p: {
    name: string; slug: string; construction: string | null; material: string | null;
    category: { name: string };
    images: { url: string }[];
    variants: { color: string; size: string; price: unknown }[];
  }): ChatProduct => {
    const prices = p.variants
      .map((v) => Number(v.price))
      .filter((n) => hasPrice(n, isPriceVisible));
    const uniq = (a: string[]) => [...new Set(a.filter(Boolean))].slice(0, 6);
    return {
      name: p.name,
      url: `/product/${p.slug}`,
      image: p.images[0]?.url ?? null,
      category: p.category.name,
      construction: p.construction,
      material: p.material,
      colors: uniq(p.variants.map((v) => v.color)),
      sizes: uniq(p.variants.map((v) => v.size)),
      fromPrice: prices.length ? Math.min(...prices) : null,
    };
  };

  return {
    searchProducts: tool({
      description:
        "Search the live catalogue. Use for any request to see, find or recommend rugs. All filters optional; query matches name, description, tags.",
      inputSchema: z.object({
        query: z.string().max(80).optional(),
        category: z.string().max(60).optional(),
        color: z.string().max(40).optional(),
        construction: z.string().max(40).optional().describe("e.g. Hand-Knotted, Hand-Tufted, Flat-Weave"),
      }),
      execute: async ({ query, category, color, construction }) => {
        const products = await db.product.findMany({
          where: {
            isArchived: false,
            ...(category && { category: { name: { contains: category } } }),
            ...(construction && { construction: { contains: construction } }),
            ...(color && { variants: { some: { color: { contains: color } } } }),
            ...(query && {
              OR: [
                { name: { contains: query } },
                { shortDesc: { contains: query } },
                { description: { contains: query } },
              ],
            }),
          },
          orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
          take: 4,
          select: {
            name: true, slug: true, construction: true, material: true,
            category: { select: { name: true } },
            images: { where: { isMain: true }, take: 1, select: { url: true } },
            variants: { select: { color: true, size: true, price: true } },
          },
        });
        return { count: products.length, products: products.map(toCard) };
      },
    }),

    getProductDetails: tool({
      description: "Get full details for one product by its slug (the last part of a product url).",
      inputSchema: z.object({ slug: z.string().max(200) }),
      execute: async ({ slug }) => {
        const p = await db.product.findFirst({
          where: { slug, isArchived: false },
          select: {
            name: true, slug: true, shortDesc: true, construction: true, material: true,
            pileHeight: true, fulfillmentType: true, deliveryProcess: true,
            category: { select: { name: true } },
            images: { where: { isMain: true }, take: 1, select: { url: true } },
            variants: { select: { color: true, size: true, price: true } },
          },
        });
        if (!p) return { error: "Product not found" };
        return {
          ...toCard(p),
          summary: p.shortDesc,
          pileHeight: p.pileHeight,
          fulfillment: p.fulfillmentType,
          deliveryProcess: p.deliveryProcess,
        };
      },
    }),

    submitInquiry: tool({
      description:
        "Send the customer's quote / custom-rug / call-back request to the Knotiq team. Only call after the customer has given name and email and agreed to send.",
      inputSchema: z.object({
        name: z.string().min(1).max(100),
        email: z.string().email().max(200),
        phone: z.string().max(30).optional(),
        message: z.string().min(5).max(1500).describe("What they want: product, size, colour, timeline, country"),
      }),
      execute: async ({ name, email, phone, message }) => {
        const [firstName, ...rest] = name.trim().split(/\s+/);
        const res = await submitContactForm({
          firstName,
          lastName: rest.join(" ") || "-",
          email,
          phone,
          inquiryType: "Chatbot inquiry",
          city: "Not provided",
          state: "Not provided",
          message,
          hearAboutUs: "Website chatbot",
        });
        return { success: res.success, message: res.message };
      },
    }),
  };
}
