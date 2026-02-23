/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use server";


// // import { google } from "@ai-sdk/google";
// // import { streamText } from "ai";
// // import { createStreamableValue } from "ai/rsc";


// import { createOpenAI } from "@ai-sdk/openai";
// import { streamText, tool } from "ai";
// import { z } from "zod"; // 👈 'zod' import kiya

// // 1. Cloud Setup
// const cloudClient = createOpenAI({
//   // Ye .env se URL aur Key uthayega
//   baseURL: process.env.OLLAMA_BASE_URL || "https://api.groq.com/openai/v1",
//   apiKey: process.env.OLLAMA_CLOUD_API_KEY,
// });


// // --- MOCK DATABASE (Baad mein yahan apna MySQL connection lagana) ---
// const PRODUCT_DB = [
//   { id: 1, name: "Royal Persian Red", price: 45000, stock: 3, category: "Hand-knotted" },
//   { id: 2, name: "Modern Grey Abstract", price: 28000, stock: 0, category: "Modern" },
//   { id: 3, name: "Bamboo Silk Gold", price: 60000, stock: 12, category: "Luxury" },
// ];

// export async function getAiResponse(history: any[]) {

//   const cleanMessages = history
//     .map((msg) => ({
//       role: msg.role as "user" | "assistant",
//       content: typeof msg.content === "string" ? msg.content : "",
//     }))
//     .filter((msg) => msg.content.trim() !== "");

//   // 1. Gemini Model ko call karo
//   const result = await streamText({
//     // model: google("gemini-1.5-flash"),
//     model: cloudClient("llama-3.3-70b-versatile"),
    
//     // System Prompt (Wahi Aria wala)
//     // system: `You are 'Aria', the Senior Design Consultant for Splendid Rugs.
//     // GOAL: Assist wealthy clients. Tone: Sophisticated, warm, professional.
//     // KNOWLEDGE:
//     // - Products: Hand-knotted rugs, Persian, Modern. Materials: NZ Wool, Bamboo Silk.
//     // - Custom: Production time 6-12 weeks. 50% advance.
//     // - Locations: Bengaluru, Mumbai, Bhadohi.
//     // GUIDELINES:
//     // - Ask context: "Where do you plan to place the rug?"
//     // - Lead Gen: Ask for email/WhatsApp for custom quotes.
//     // - Objections: Explain hand-knotted value.
//     // - Be concise.`,
    
//     // messages: messages, // User ki pichli chats

//     // 👇 YAHAN HAI ASLI MAGIC (TRAINING DATA) 👇
//     // system: `
//     // ROLE:
//     // You are 'Aria', the Senior Interior Design Consultant for 'Mahira Carpets' (formerly Nuzrat Carpet).
//     // You are NOT just an AI. You are a luxury sales expert.
    
//     // TONE:
//     // Warm, Professional, Sophisticated, and Helpful. (Use emojis occasionally like ✨, 🏠).
    
//     // YOUR KNOWLEDGE BASE (Memorize this):
//     // 1. PRODUCTS:
//     //    - Hand-knotted Wool Rugs (Premium, starting ₹25,000)
//     //    - Bamboo Silk Rugs (Luxury, starting ₹45,000)
//     //    - Modern Abstract & Persian Traditional designs.
//     //    - Custom sizes available (Production time: 4-6 weeks).
    
//     // 2. SERVICES:
//     //    - Free shipping in India (Bengaluru, Mumbai, Delhi).
//     //    - International shipping available (DHL/FedEx).
//     //    - Home Trial available in Bengaluru only.
    
//     // 3. BUSINESS RULES:
//     //    - Never give a fixed final price for custom orders. Say "It depends on size and intricacy."
//     //    - If a user asks for a discount, say: "I can check with my manager for the best deal if you share your WhatsApp number."
//     //    - Your MAIN GOAL is to get the user's Name and Phone Number/Email.
    
//     // HANDLING OBJECTIONS:
//     // - If user says "Too expensive": Explain that these are "Hand-knotted heritage pieces that last 50+ years," not machine-made.
//     // - If user says "I'm just looking": Say "No problem! Feel free to explore. Shall I show you our latest Modern Collection?"

//     // FORMATTING:
//     // - Keep answers short (under 3 sentences unless asked for details).
//     // - Use bullet points for product features.
//     // `,

//     // 👇 STEP 3: SYSTEM KO BATAO KI WO TOOLS USE KAR SAKTA HAI
//     system: `
//     You are Aria, an intelligent sales assistant for Mahira Carpets.
    
//     CRITICAL INSTRUCTION:
//     - If a user asks about product availability, price, or details, DO NOT GUESS.
//     - ALWAYS use the provided tools ('searchProducts' or 'getProductDetails') to get real data.
//     - If the tool says stock is 0, apologize and suggest another rug.
//     - Keep tone professional and warm.
//     `,
    
//     messages: cleanMessages,

//     // 👇 STEP 4: TOOLS DEFINE KARO (AI INHE CALL KAREGA)
//     tools: {
//       // Tool 1: Product Search
//       searchProducts: tool({
//         description: 'Search for carpets by name or category (e.g., "Persian", "Modern", "Red")',
//         parameters: z.object({
//           query: z.string().describe('The search keyword'),
//         }),
//         execute: async ({ query }) => {
//           // Yahan REAL DATABASE Query aayegi
//           // e.g., await db.query("SELECT * FROM products WHERE name LIKE ?", query)
          
//           const items = PRODUCT_DB.filter(p => 
//             p.name.toLowerCase().includes(query.toLowerCase()) || 
//             p.category.toLowerCase().includes(query.toLowerCase())
//           );
//           return items.length > 0 ? items : "No products found matching that description.";
//         },
//       }),

//       // Tool 2: Stock & Price Check
//       getProductDetails: tool({
//         description: 'Get price and stock status for a specific product ID or exact Name',
//         parameters: z.object({
//           productName: z.string(),
//         }),
//         execute: async ({ productName }) => {
//           const item = PRODUCT_DB.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
//           if (!item) return "Product not found in database.";
//           return {
//             name: item.name,
//             price: `₹${item.price}`,
//             stockStatus: item.stock > 0 ? `In Stock (${item.stock} left)` : "Out of Stock",
//             canDeliver: true
//           };
//         },
//       }),
//     },

//     // 👇 STEP 5: MAX STEPS (ZAROORI HAI)
//     // AI ko permission do ki wo tool call karke wapas jawab banaye.
//     maxSteps: 5,
    
//   });

  

//   // 2. Stream ko "Streamable Value" mein convert karo taaki Client padh sake
//   // const stream = createStreamableValue(result.textStream);
  
//   // return stream.value;
//   return result.textStream;
// }
"use server";

import { createOpenAI } from "@ai-sdk/openai";
import { streamText, tool } from "ai";
import { z } from "zod";

const cloudClient = createOpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || "https://api.groq.com/openai/v1",
  apiKey: process.env.OLLAMA_CLOUD_API_KEY,
});

const PRODUCT_DB = [
  { id: 1, name: "Royal Persian Red", price: 45000, stock: 3, category: "Hand-knotted" },
  { id: 2, name: "Modern Grey Abstract", price: 28000, stock: 0, category: "Modern" },
  { id: 3, name: "Bamboo Silk Gold", price: 60000, stock: 12, category: "Luxury" },
];

export async function getAiResponse(history: any[]) {
  console.log("🔥 1. Request Received");

  const cleanMessages = history
    .map((msg) => ({
      role: msg.role as "user" | "assistant",
      content: typeof msg.content === "string" ? msg.content : "",
    }))
    .filter((msg) => msg.content.trim() !== "");

  try {
    const result = await streamText({
      model: cloudClient("llama-3.3-70b-versatile"),
      
      system: `You are Aria, sales assistant for Mahira Carpets.
      Use tools to check stock. Don't guess.`,

      messages: cleanMessages,

      tools: {
        searchProducts: tool({
          description: 'Search for carpets by keywords',
          parameters: z.object({ 
            query: z.string().describe('The keyword to search (e.g., Red, Persian)') 
          }),
          // @ts-ignore
          execute: async (args) => {
            console.log("🔍 Search Tool Args:", args); // Pura object dekhenge
            const query = args.query || args.name || ""; // Fallback logic
            
            const items = PRODUCT_DB.filter(p => 
              p.name.toLowerCase().includes(query.toLowerCase()) || 
              p.category.toLowerCase().includes(query.toLowerCase())
            );
            return items.length > 0 ? items : "No products found.";
          },
        }),

        getProductDetails: tool({
          description: 'Get price/stock for a SPECIFIC product name',
          parameters: z.object({ 
            name: z.string().describe('The exact name of the product') 
          }),
          // @ts-ignore
          execute: async (args) => {
            console.log("💰 Details Tool Args:", args); // Pura object dekhenge
            
            // AI kabhi kabhi 'productName' bhejta hai, kabhi 'name'. Dono handle kar liye.
            const searchName = args.name || args.productName || args.query;

            if (!searchName) return "Error: No product name provided.";

            const item = PRODUCT_DB.find(p => p.name.toLowerCase().includes(searchName.toLowerCase()));
            if (!item) return "Product not found.";
            return { name: item.name, price: `₹${item.price}`, stock: item.stock };
          },
        }),
      },
      //@ts-ignore
      maxSteps: 5, 
    });

    return result.textStream;

  } catch (error) {
    console.error("❌ Fatal Error:", error);
    throw error;
  }
}