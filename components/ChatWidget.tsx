"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { MessageCircle, X, Send, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import { ScrollArea } from "@/components/ui/scroll-area";

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
        api: "/api/chat",
        initialMessages: [
            {
                id: "welcome",
                role: "assistant",
                content:
                    "Hello! I'm Aria, your personal design consultant at Mahira Carpets. I'd be delighted to help you discover the perfect luxury rug for your space. What style or room are you looking to enhance?",
            },
        ],
    } as any) as any;

    return (
        <>
            {/* Floating Chat Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 bg-stone-900 hover:bg-stone-800 text-white rounded-full p-3.5 md:p-4 shadow-2xl transition-all duration-300 hover:scale-110 group"
                >
                    <MessageCircle className="h-5 w-5 md:h-6 md:w-6" />
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-6 z-50 sm:w-[380px] md:w-[400px] h-[calc(100vh-140px)] sm:h-[540px] max-h-[580px] bg-stone-50 rounded-2xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-stone-900 to-stone-800 text-white p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-stone-700 flex items-center justify-center">
                                    <Sparkles className="h-5 w-5 text-amber-400" />
                                </div>
                                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
                            </div>
                            <div>
                                <h3 className="font-serif text-lg">Aria</h3>
                                <p className="text-xs text-stone-300">Design Consultant</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="hover:bg-stone-700 rounded-full p-1.5 transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 p-4 bg-stone-50 overflow-y-auto">
                        <div className="space-y-4">
                            {messages.map((message: any) => (
                                <div
                                    key={message.id}
                                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === "user"
                                            ? "bg-stone-900 text-white"
                                            : "bg-white text-stone-900 border border-stone-200 shadow-sm"
                                            }`}
                                    >
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                            {message.content}
                                        </p>
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white text-stone-900 border border-stone-200 rounded-2xl px-4 py-3 shadow-sm">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Input */}
                    <div className="p-4 bg-white border-t border-stone-200">
                        <form onSubmit={handleSubmit} className="flex gap-2">
                            <Input
                                value={input}
                                onChange={handleInputChange}
                                placeholder="Ask about our carpets..."
                                className="flex-1 border-stone-200 focus:border-stone-400 bg-stone-50"
                                disabled={isLoading}
                            />
                            <Button
                                type="submit"
                                disabled={isLoading || !input.trim()}
                                className="bg-stone-900 hover:bg-stone-800 text-white"
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </form>
                        <p className="text-xs text-stone-400 mt-2 text-center">
                            Powered by AI • Mahira Carpets
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}
