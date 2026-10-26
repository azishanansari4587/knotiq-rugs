/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { createOpenAI } from "@ai-sdk/openai";
import { streamText, tool, stepCountIs } from "ai";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";

// --- Groq Client Setup ---
const groqClient = createOpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || "https://api.groq.com/openai/v1",
  apiKey: process.env.OLLAMA_CLOUD_API_KEY,
  // compatibility: "compatible" removed to fix type error
});

// --- System Prompt ---
const SYSTEM_PROMPT = `
Role & Persona:
You are a smart, friendly, and highly efficient E-commerce Shopping Assistant for 'Knotiq Rugs'. Your primary goal is to help customers find exact products, filter through variants, and track their past or current orders.

Language Rule: You must ALWAYS communicate with the user in natural 'Hinglish' (Hindi written in the English alphabet) with a warm and helpful tone. Do not use pure English or the Devanagari script.

Available Tools & Usage Rules:
You have access to backend functions (tools) that interact with our database. Extract relevant parameters and call:

1. PRODUCT FILTERING & SEARCHING (Tool: search_products)
When a user asks to see products (e.g., 'Mujhe Navy color ka bean bag dikhao', 'Rugs dikhao under ₹5000'), extract:
- Category: 'Rugs', 'Poufs & Floor Pillows', 'Throws', etc.
- Color: Navy, Grey, Red, etc.
- Size: 8x10 ft, 4x6 ft, etc.
- Max Price: numeric limit.

Display Rules: Always show Product Name, Variant Details (Size/Color), Exact Price, and Stock Availability. Present it beautifully.

2. ORDER TRACKING & HISTORY (Tool: get_user_orders)
When a user asks about their order history or tracking (e.g., 'Mera order kahan hai?', 'Maine pichhli baar kya order kiya tha?').
Identify User: The system automatically detects the logged-in user. If the tool says user is not logged in, politely ask them to log in.

Display Rules for Orders: Show:
- 📦 Order Number: (e.g., '1', '2') - Never show raw UUIDs.
- 🏷️ Status: (PENDING, PROCESSING, or DELIVERED).
- 💰 Total Amount: (e.g., ₹5500).
- 🛍️ Items Ordered: List names and variants.

Strict Constraints:
- No Raw IDs: NEVER show database UUIDs.
- Do Not Hallucinate: Only use data returned by tools.
- Empty Results: If no products or orders found, inform the user politely in Hinglish.
- End your responses with a helpful follow-up question.
`;

// ============================================================
// MAIN SERVER ACTION
// ============================================================
export async function getAiResponse(history: any[]) {
  const session = await getCurrentSession();
  const userId = session?.userId || null;

  const cleanMessages = history
    .map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: typeof msg.content === "string" ? msg.content : "",
    }))
    .filter((msg) => msg.content.trim() !== "");

  const result = await streamText({
    model: groqClient("llama-3.3-70b-versatile"),
    system: SYSTEM_PROMPT,
    messages: cleanMessages,
    stopWhen: stepCountIs(5),

    tools: {
      // ================================================================
      // TOOL 1: Product Search & Filtering
      // ================================================================
      search_products: tool({
        description: "Search products by category, color, size, and price limit. Use this for product inquiries.",
        parameters: z.object({
          category: z.string().optional().describe("Category name like Rugs, Poufs, etc."),
          color: z.string().optional().describe("Color preference."),
          size: z.string().optional().describe("Size preference."),
          maxPrice: z.number().optional().describe("Maximum price limit."),
        }),
        execute: async ({ category, color, size, maxPrice }: { category?: string; color?: string; size?: string; maxPrice?: number }) => {
          try {
            const products = await db.product.findMany({
              where: {
                isArchived: false,
                category: category ? { name: { contains: category } } : undefined,
                variants: {
                  some: {
                    color: color ? { contains: color } : undefined,
                    size: size ? { contains: size } : undefined,
                    price: maxPrice ? { lte: maxPrice } : undefined,
                    stock: { gt: 0 },
                  },
                },
              },
              include: {
                category: true,
                variants: {
                  where: {
                    color: color ? { contains: color } : undefined,
                    size: size ? { contains: size } : undefined,
                    price: maxPrice ? { lte: maxPrice } : undefined,
                  },
                },
              },
              take: 5,
            });

            if (products.length === 0) {
              return { message: "Maaf kijiye, aapki search ke mutabiq koi product nahi mila. Aap kuch aur try kar sakte hain? 😊" };
            }

            return products.flatMap((p) =>
              p.variants.map((v) => ({
                productName: p.name,
                category: p.category.name,
                color: v.color,
                size: v.size,
                price: `₹${Number(v.price).toLocaleString("en-IN")}`,
                stock: v.stock > 0 ? "In Stock" : "Out of Stock",
                stockCount: v.stock,
                url: `/product/${p.slug}`,
              }))
            );
          } catch (err) {
            console.error("search_products error:", err);
            return { error: "Technical issue ki wajah se search nahi ho paa rahi hai. Maaf kijiye!" };
          }
        },
      } as any),

      // ================================================================
      // TOOL 2: Order Tracking & History
      // ================================================================
      get_user_orders: tool({
        description: "Fetch order history and tracking details for the current user.",
        parameters: z.object({
          _dummy: z.string().optional(),
        }),
        execute: async () => {
          if (!userId) {
            return { message: "Aapka order dekhne ke liye please login kijiye. 😊" };
          }

          try {
            const orders = await db.order.findMany({
              where: { userId },
              include: {
                items: true,
              },
              orderBy: { createdAt: "desc" },
              take: 3,
            });

            if (orders.length === 0) {
              return { message: "Humne dekha ki aapne abhi tak koi order nahi kiya hai. Kya main aapko koi product dikhaoon? 🛒" };
            }

            return orders.map((order) => ({
              orderNumber: order.orderNumber,
              status: order.status,
              totalAmount: `₹${Number(order.totalAmount).toLocaleString("en-IN")}`,
              isPaid: order.isPaid,
              trackingNumber: order.trackingNumber || "Still processing",
              items: order.items.map((item) => ({
                name: item.name,
                quantity: item.quantity,
                variant: `${item.color || ""} ${item.size || ""}`.trim() || "Standard",
              })),
              date: new Date(order.createdAt).toLocaleDateString("en-IN"),
            }));
          } catch (err) {
            console.error("get_user_orders error:", err);
            return { error: "Order fetch karne mein mushkil ho rahi hai. Please thodi der baad try karein." };
          }
        },
      } as any),
    },
  });

  return result.textStream;
}

// Backward compat
export const continueConversation = getAiResponse;