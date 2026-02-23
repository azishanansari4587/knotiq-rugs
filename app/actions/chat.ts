"use server";

import { createOpenAI } from "@ai-sdk/openai";
import { streamText, tool } from "ai";
import { z } from "zod";
import { Resend } from "resend";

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
        system: `You are Aria, a sophisticated and polite design consultant at Mahira Carpets, a luxury rug and carpet boutique.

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
                        // Initialize Resend
                        const resend = new Resend(process.env.RESEND_API_KEY);

                        // Send welcome email with catalog
                        const { data, error } = await resend.emails.send({
                            from: "Mahira Carpets <onboarding@resend.dev>",
                            to: [customerEmail],
                            subject: "Welcome to Mahira Carpets - Your Exclusive Catalog",
                            html: `
                <!DOCTYPE html>
                <html>
                  <head>
                    <style>
                      body { font-family: 'Georgia', serif; color: #292524; background-color: #fafaf9; }
                      .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
                      .header { text-align: center; margin-bottom: 30px; }
                      .header h1 { color: #1c1917; font-size: 32px; margin-bottom: 10px; }
                      .content { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                      .footer { text-align: center; margin-top: 30px; color: #78716c; font-size: 14px; }
                      .cta-button { display: inline-block; background: #1c1917; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin-top: 20px; }
                    </style>
                  </head>
                  <body>
                    <div class="container">
                      <div class="header">
                        <h1>Mahira Carpets</h1>
                        <p style="color: #78716c;">Luxury Handcrafted Rugs</p>
                      </div>
                      <div class="content">
                        <h2>Dear ${customerName},</h2>
                        <p>Thank you for your interest in Mahira Carpets! We're delighted to share our exclusive collection with you.</p>
                        <p>Our artisans have been crafting luxury rugs for generations, combining traditional techniques with contemporary designs. Each piece is a work of art, designed to transform your space.</p>
                        <p><strong>What makes Mahira Carpets special:</strong></p>
                        <ul>
                          <li>100% Handcrafted by master artisans</li>
                          <li>Premium natural materials (silk, wool, cotton)</li>
                          <li>Timeless designs from Persian to Modern</li>
                          <li>Customization available for unique spaces</li>
                        </ul>
                        <p>Our design consultant Aria is here to help you find the perfect rug for your home. Feel free to continue our conversation anytime!</p>
                        <center>
                          <a href="https://mahiracarpets.com/catalogues" class="cta-button">View Our Catalog</a>
                        </center>
                      </div>
                      <div class="footer">
                        <p>Mahira Carpets | Luxury Handcrafted Rugs</p>
                        <p>Questions? Reply to this email or call us at 972-585-5703</p>
                      </div>
                    </div>
                  </body>
                </html>
              `,
                        });

                        if (error) {
                            console.error("Resend error:", error);
                            return {
                                success: false,
                                message: "Failed to send email. Please try again.",
                            };
                        }

                        return {
                            success: true,
                            message: `Catalog sent successfully to ${customerEmail}!`,
                            emailId: data?.id,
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
