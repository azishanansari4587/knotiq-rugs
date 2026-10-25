"use client";

import React, { useState, useTransition } from "react";
import { sendTradeMessage } from "@/actions/trade-portal";
import {
  MessageSquare,
  Send,
  Paperclip,
  CheckCircle2,
  Clock,
  Building2,
  User,
  Layers,
  Sparkles,
  Loader2,
  ArrowRight,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface MessagesClientProps {
  messages: Array<{
    id: string;
    senderId: string;
    senderRole: string;
    subject: string | null;
    content: string;
    attachments: any[];
    quoteId: string | null;
    orderId: string | null;
    isRead: boolean;
    createdAt: string;
  }>;
  accountManager: {
    name: string;
    title: string;
    email: string;
    phone: string;
    timeZone: string;
  };
  quotes: Array<{ id: string; quoteNumber: string }>;
  orders: Array<{ id: string; orderNumber: string }>;
  initialQuoteId?: string;
  initialOrderId?: string;
}

export function MessagesClient({
  messages,
  accountManager,
  quotes,
  orders,
  initialQuoteId,
  initialOrderId,
}: MessagesClientProps) {
  const router = useRouter();

  const [selectedThread, setSelectedThread] = useState<"ALL" | string>(
    initialQuoteId ? `quote:${initialQuoteId}` : initialOrderId ? `order:${initialOrderId}` : "ALL"
  );
  const [content, setContent] = useState("");
  const [subject, setSubject] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [selectedQuoteId, setSelectedQuoteId] = useState(initialQuoteId || "");
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId || "");

  const [isSending, startSending] = useTransition();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    startSending(async () => {
      try {
        await sendTradeMessage({
          content: content.trim(),
          subject: subject.trim() || undefined,
          quoteId: selectedQuoteId || undefined,
          orderId: selectedOrderId || undefined,
          attachments: attachmentUrl.trim() ? [attachmentUrl.trim()] : undefined,
        });

        setContent("");
        setSubject("");
        setAttachmentUrl("");
        router.refresh();
      } catch (err: any) {
        alert(err.message || "Failed to send message.");
      }
    });
  };

  // Filter messages based on thread
  const filteredMessages = messages.filter((m) => {
    if (selectedThread === "ALL") return true;
    if (selectedThread.startsWith("quote:")) {
      const qId = selectedThread.replace("quote:", "");
      return m.quoteId === qId;
    }
    if (selectedThread.startsWith("order:")) {
      const oId = selectedThread.replace("order:", "");
      return m.orderId === oId;
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 mb-2">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Atelier Concierge Channel</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
          Trade Messages
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-xl">
          Direct communication threads with your dedicated account manager and the Bhadohi manufacturing desk.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Thread Filter Bar & Dedicated Liaison Card */}
        <div className="space-y-4">
          {/* Liaison Card */}
          <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm">
                {accountManager.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <span className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100 block">
                  {accountManager.name}
                </span>
                <span className="text-[11px] text-amber-600 dark:text-amber-400 block">
                  {accountManager.title}
                </span>
                <span className="text-[10px] text-stone-400 block">
                  {accountManager.timeZone}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-stone-500 leading-relaxed">
              Every message notifies both your portal inbox and your account manager directly.
            </p>
          </div>

          {/* Threads Filter */}
          <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400 block px-2">
              Filter by Context
            </span>
            <div className="space-y-1 text-xs">
              <button
                type="button"
                onClick={() => setSelectedThread("ALL")}
                className={`w-full text-left px-3 py-2 rounded-xl transition-colors font-medium flex items-center justify-between ${
                  selectedThread === "ALL"
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                <span>All Messages</span>
                <span className="text-[10px] opacity-70">{messages.length}</span>
              </button>

              {quotes.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedThread(`quote:${q.id}`)}
                  className={`w-full text-left px-3 py-2 rounded-xl transition-colors font-medium flex items-center justify-between ${
                    selectedThread === `quote:${q.id}`
                      ? "bg-stone-900 text-white"
                      : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                  }`}
                >
                  <span className="truncate">Quote {q.quoteNumber}</span>
                </button>
              ))}

              {orders.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelectedThread(`order:${o.id}`)}
                  className={`w-full text-left px-3 py-2 rounded-xl transition-colors font-medium flex items-center justify-between ${
                    selectedThread === `order:${o.id}`
                      ? "bg-stone-900 text-white"
                      : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                  }`}
                >
                  <span className="truncate">Order {o.orderNumber}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Active Thread & Composer */}
        <div className="lg:col-span-2 space-y-4">
          {/* Messages Stream */}
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs min-h-[400px] flex flex-col justify-between">
            <div className="space-y-4 max-h-[480px] overflow-y-auto pr-2">
              {filteredMessages.length === 0 ? (
                <div className="p-12 text-center text-xs text-stone-400 space-y-2">
                  <MessageSquare className="w-8 h-8 mx-auto text-stone-300" />
                  <p>No messages in this thread yet. Send a message to start the conversation.</p>
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const isBuyer = msg.senderRole === "BUYER";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isBuyer ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-2 mb-1 text-[11px] text-stone-400">
                        <span className="font-semibold text-stone-600 dark:text-stone-300">
                          {isBuyer ? "You" : accountManager.name}
                        </span>
                        <span>&bull;</span>
                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        <span>({new Date(msg.createdAt).toLocaleDateString()})</span>
                      </div>

                      <div
                        className={`p-4 rounded-2xl max-w-lg text-xs leading-relaxed space-y-2 ${
                          isBuyer
                            ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 rounded-tr-xs"
                            : "bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-tl-xs"
                        }`}
                      >
                        {msg.subject && (
                          <span className="font-bold block pb-1 border-b border-current/20">
                            {msg.subject}
                          </span>
                        )}
                        <p className="whitespace-pre-wrap">{msg.content}</p>

                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="pt-2 flex flex-wrap gap-2">
                            {msg.attachments.map((att: string, idx: number) => (
                              <a
                                key={idx}
                                href={att}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/20 text-[10px] font-mono underline"
                              >
                                <Paperclip className="w-3 h-3" />
                                <span>Attachment {idx + 1}</span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Composer Box */}
            <form onSubmit={handleSend} className="pt-4 border-t border-stone-100 dark:border-stone-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <select
                    value={selectedQuoteId}
                    onChange={(e) => setSelectedQuoteId(e.target.value)}
                    className="w-full p-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs"
                  >
                    <option value="">Attach to Quote (Optional)</option>
                    {quotes.map((q) => (
                      <option key={q.id} value={q.id}>
                        Quote #{q.quoteNumber}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <select
                    value={selectedOrderId}
                    onChange={(e) => setSelectedOrderId(e.target.value)}
                    className="w-full p-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs"
                  >
                    <option value="">Attach to Order (Optional)</option>
                    {orders.map((o) => (
                      <option key={o.id} value={o.id}>
                        Order #{o.orderNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject line (optional)"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs"
                />
              </div>

              <div>
                <textarea
                  required
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type your message to the trade desk..."
                  className="w-full p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <input
                  type="url"
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                  placeholder="Paste attachment link (CAD, photo, PDF)..."
                  className="p-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-xs flex-1"
                />

                <button
                  type="submit"
                  disabled={isSending || !content.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs disabled:opacity-50 shrink-0"
                >
                  {isSending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Send Message</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
