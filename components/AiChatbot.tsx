"use client";

import { useState, useRef, useEffect } from "react";
import { getAiResponse } from "@/actions/chat";
import {
  MessageSquare,
  X,
  Send,
  Loader2,
  Sparkles,
  ShoppingBag,
  Package,
  ShoppingCart,
  Truck,
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

// Quick action chips shown below the welcome message
const QUICK_CHIPS = [
  { label: "Track my order", icon: Package, message: "How can I track my order?" },
  { label: "Browse rugs", icon: ShoppingBag, message: "Show me your best rugs" },
  { label: "What's in my cart?", icon: ShoppingCart, message: "What's in my cart?" },
  { label: "Shipping policy", icon: Truck, message: "Do you offer free shipping?" },
];

// Simple markdown → HTML (bold, bullet points, links)
function renderMarkdown(text: string) {
  let html = text
    // Bold: **text**
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    // Italic: *text*
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    // Bullet points: lines starting with - or *
    .replace(/^[-•] (.+)/gm, "<li>$1</li>")
    // Wrap consecutive <li> in <ul>
    .replace(/(<li>[\s\S]*?<\/li>(\n|$))+/g, (match) => `<ul class="list-disc pl-4 space-y-1">${match}</ul>`)
    // Line breaks
    .replace(/\n/g, "<br />");

  return html;
}

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSendMessage = async (text?: string) => {
    const content = text || input;
    if (!content.trim() || isLoading) return;

    const newMessages: Message[] = [
      ...messages,
      { id: Date.now().toString(), role: "user", content },
    ];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const textStream = await getAiResponse(newMessages);

      // Add empty assistant placeholder
      setMessages((current) => [
        ...current,
        { id: (Date.now() + 1).toString(), role: "assistant", content: "" },
      ]);

      let fullResponse = "";
      for await (const delta of textStream) {
        fullResponse += delta;
        setMessages((current) => {
          const updated = [...current];
          const lastMsg = updated[updated.length - 1];
          if (lastMsg.role === "assistant") {
            lastMsg.content = fullResponse;
          }
          return updated;
        });
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((current) => [
        ...current,
        {
          id: (Date.now() + 2).toString(),
          role: "assistant",
          content: "Sorry, I'm having trouble connecting right now. Please try again in a moment! 🙏",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage();
  };

  const hasMessages = messages.length > 0;

  return (
    <>
      {/* ====== FLOATING BUTTON ====== */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        className={`fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 p-3.5 md:p-4 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-stone-400 ${
          isOpen
            ? "bg-stone-700 rotate-90 scale-100"
            : "bg-stone-900 hover:bg-stone-800"
        }`}
      >
        {isOpen ? (
          <X className="h-5 w-5 md:h-6 md:w-6 text-white" />
        ) : (
          <MessageSquare className="h-5 w-5 md:h-6 md:w-6 text-white" />
        )}
      </button>

      {/* ====== CHAT WINDOW ====== */}
      <div
        className={`fixed bottom-20 right-3 left-3 sm:left-auto sm:right-6 z-50 sm:w-[380px] md:w-[400px] h-[calc(100vh-140px)] sm:h-[520px] max-h-[560px] bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col transition-all duration-300 origin-bottom-right ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-10 pointer-events-none"
        }`}
      >
        {/* ---- HEADER ---- */}
        <div className="bg-stone-900 p-4 flex items-center gap-3 shrink-0">
          <div className="h-10 w-10 rounded-full border-2 border-amber-500/40 bg-stone-800 flex items-center justify-center shadow-inner">
            <Sparkles className="h-5 w-5 text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-semibold text-sm">Aria</h3>
            <p className="text-stone-400 text-xs flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-pulse shrink-0" />
              Online · Knotiq Rugs
            </p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-stone-500 hover:text-white transition-colors p-1 rounded"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ---- MESSAGES AREA ---- */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50 scroll-smooth">
          {/* Welcome message + quick chips */}
          <div className="flex justify-start">
            <div className="bg-white border border-stone-200 text-stone-800 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm max-w-[88%] text-sm leading-relaxed">
              <p>
                Hello! I&apos;m <strong>Aria</strong> ✨ Your personal assistant at{" "}
                <strong>Knotiq Rugs</strong>. How can I help you today?
              </p>
            </div>
          </div>

          {/* Quick-action chips */}
          {!hasMessages && (
            <div className="flex flex-wrap gap-2 pb-1">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  onClick={() => handleSendMessage(chip.message)}
                  disabled={isLoading}
                  className="flex items-center gap-1.5 text-xs bg-white border border-stone-200 text-stone-700 rounded-full px-3 py-1.5 hover:bg-stone-900 hover:text-white hover:border-stone-900 transition-all duration-200 shadow-sm disabled:opacity-50"
                >
                  <chip.icon className="h-3 w-3" />
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* Conversation messages */}
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <div className="h-6 w-6 rounded-full bg-stone-200 flex items-center justify-center shrink-0 mr-2 mt-1">
                  <Sparkles className="h-3 w-3 text-stone-600" />
                </div>
              )}
              <div
                className={`px-4 py-2.5 rounded-2xl max-w-[82%] text-sm shadow-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-stone-900 text-white rounded-tr-none"
                    : "bg-white border border-stone-200 text-stone-800 rounded-tl-none"
                }`}
              >
                {m.role === "assistant" ? (
                  <div
                    className="prose prose-sm prose-stone max-w-none [&_ul]:mt-1 [&_li]:mt-0.5"
                    dangerouslySetInnerHTML={{
                      __html: renderMarkdown(m.content || "…"),
                    }}
                  />
                ) : (
                  <p>{m.content}</p>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex justify-start">
              <div className="h-6 w-6 rounded-full bg-stone-200 flex items-center justify-center shrink-0 mr-2 mt-1">
                <Sparkles className="h-3 w-3 text-stone-600" />
              </div>
              <div className="bg-white border border-stone-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
                <div className="flex gap-1 items-center">
                  <span className="h-2 w-2 bg-stone-400 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="h-2 w-2 bg-stone-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="h-2 w-2 bg-stone-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ---- INPUT AREA ---- */}
        <form
          onSubmit={handleFormSubmit}
          className="p-3 bg-white border-t border-stone-100 flex gap-2 shrink-0"
        >
          <input
            ref={inputRef}
            className="flex-1 bg-stone-100 border-0 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-stone-900 focus:outline-none placeholder:text-stone-400"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything…"
            disabled={isLoading}
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-stone-900 text-white h-10 w-10 rounded-full flex items-center justify-center hover:bg-stone-800 disabled:opacity-40 transition-all duration-200 hover:scale-105 shrink-0"
            aria-label="Send"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4 ml-0.5" />
            )}
          </button>
        </form>
      </div>
    </>
  );
}