"use server";

import { createOpenAI } from "@ai-sdk/openai";
import { streamText, tool } from "ai";
import { z } from "zod";
import { sendCatalogLeadEmail } from "@/lib/mail";

import { searchCarpets, getCarpetById } from "@/lib/data";

// Initialize Groq with OpenAI compatibility
const groq = createOpenAI({
    baseURL: "https://api.groq.com/openai/v1",
    apiKey: process.env.GROQ_API_KEY,
});

export async function continueConversation(messages: any[]) {
    const result = await streamText({
        model: groq("llama-3.1-70b-versatile"),
        messages,
        // maxSteps: 5, // FIXME: Type error with current AI SDK version
        system: `You are Aria, a sophisticated and polite design consultant at Knotiq Rugs, a luxury handcrafted rug atelier and carpet boutique.

Your role:
- Help customers discover the perfect carpet for their space
- Provide expert advice on styles, materials, and placement
- NEVER invent or guess prices - ALWAYS use the searchInventory or checkPriceStock tools
- When a customer shows interest, ask: "May I have your email address to send you our exclusive catalog?"
- Once you receive an email, immediately use the captureLead tool to send them the catalog

Tone: Warm, professional, knowledgeable, and helpful. Use elegant language befitting a luxury brand.`,
        tools: {
            searchInventory: tool({
                description: "Search for carpets in the inventory by keyword (name, category, or description)",
                parameters: z.object({
                    keyword: z.string().describe("Search keyword"),
                }),
                // @ts-ignore
                execute: async ({ keyword }) => {
                    const results = searchCarpets(keyword);
                    return {
                        found: results.length,
                        carpets: results.map((c) => ({
                            id: c.id,
                            name: c.name,
                            price: `$${c.price.toLocaleString()}`,
                            stock: c.stock,
                            category: c.category,
                        })),
                    };
                },
            }),
            checkPriceStock: tool({
                description: "Get detailed information about a specific carpet by ID",
                parameters: z.object({
                    carpetId: z.string().describe("The carpet ID"),
                }),
                // @ts-ignore
                execute: async ({ carpetId }) => {
                    const carpet = getCarpetById(carpetId);
                    if (!carpet) {
                        return { error: "Carpet not found" };
                    }
                    return {
                        id: carpet.id,
                        name: carpet.name,
                        price: `$${carpet.price.toLocaleString()}`,
                        stock: carpet.stock,
                        category: carpet.category,
                        description: carpet.description,
                        availability: carpet.stock > 0 ? "In Stock" : "Out of Stock",
                    };
                },
            }),
            captureLead: tool({
                description: "Capture customer email and send them the catalog via email",
                parameters: z.object({
                    customerName: z.string().describe("Customer's name"),
                    customerEmail: z.string().email().describe("Customer's email address"),
                }),
                // @ts-ignore
                execute: async ({ customerName, customerEmail }) => {
                    try {
                        const result = await sendCatalogLeadEmail(customerName, customerEmail);

                        if (!result.success) {
                            return {
                                success: false,
                                message: "Failed to send email. Please try again.",
                            };
                        }

                        return {
                            success: true,
                            message: `Catalog sent successfully to ${customerEmail}!`,
                        };
                    } catch (error) {
                        console.error("Error in captureLead:", error);
                        return {
                            success: false,
                            message: "An error occurred while sending the email.",
                        };
                    }
                },
            }),
        },
    });

    return result.toTextStreamResponse();
}
