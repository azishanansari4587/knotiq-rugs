"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, isToolUIPart, type UIMessage } from "ai";
import { MessageCircle, X, ArrowUp, MessageSquare } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { useLocale } from "@/lib/i18n/context";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import type { ChatProduct } from "@/lib/chat/tools";
import { siteConfig } from "@/lib/siteConfig";

const T = {
  en: {
    title: "Aria", sub: "Knotiq concierge", online: "Replies instantly",
    welcome: "Welcome to Knotiq Rugs. I can help you find a rug, plan a custom piece, or answer questions on materials, shipping and care.",
    placeholder: "Ask about rugs, sizes, shipping…", send: "Send", open: "Chat with Aria", close: "Close chat",
    chips: ["Show me hand-knotted rugs", "I need a custom size", "How long does shipping take?", "Trade & wholesale"],
    from: "From", onRequest: "Price on request", view: "View rug",
    error: "Aria is unavailable right now.", wa: "Continue on WhatsApp", footer: "AI assistant. Our team confirms all quotes.",
  },
  ar: {
    title: "آريا", sub: "مساعدة كنوتيق", online: "ترد فوراً",
    welcome: "أهلاً بك في كنوتيق للسجاد. يسعدني مساعدتك في اختيار سجادة أو تصميم قطعة خاصة أو الإجابة عن أسئلة الخامات والشحن والعناية.",
    placeholder: "اسأل عن السجاد والمقاسات والشحن…", send: "إرسال", open: "تحدث مع آريا", close: "إغلاق",
    chips: ["أرني سجاداً معقود يدوياً", "أحتاج مقاساً خاصاً", "كم يستغرق الشحن؟", "الجملة والتجارة"],
    from: "من", onRequest: "السعر عند الطلب", view: "عرض السجادة",
    error: "آريا غير متاحة حالياً.", wa: "تابع عبر واتساب", footer: "مساعد ذكي. يؤكد فريقنا جميع عروض الأسعار.",
  },
} as const;

function ProductCard({ p, t }: { p: ChatProduct; t: (typeof T)["en"] | (typeof T)["ar"] }) {
  return (
    <Link href={p.url} className="group flex w-44 shrink-0 snap-start flex-col overflow-hidden rounded-md border border-stone-200 bg-white transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] bg-stone-100">
        {p.image && <Image src={p.image} alt={p.name} fill sizes="176px" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <p className="line-clamp-2 text-xs font-medium leading-snug text-stone-900">{p.name}</p>
        <p className="text-[11px] text-stone-500">{[p.construction, p.category].filter(Boolean)[0]}</p>
        <p className="mt-auto pt-1 text-xs text-stone-800">
          {p.fromPrice ? <>{t.from} <ClientSafePrice amount={p.fromPrice} isPriceVisible /></> : <span className="text-stone-500">{t.onRequest}</span>}
        </p>
      </div>
    </Link>
  );
}

// Minimal inline markdown: **bold** and [text](/path) only; everything else stays plain text (no HTML injection).
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\((?:\/|https?:\/\/)[^)\s]+\))/g);
  return (
    <>
      {parts.map((s, i) => {
        const b = s.match(/^\*\*([^*]+)\*\*$/);
        if (b) return <strong key={i}>{b[1]}</strong>;
        const l = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (l) return <Link key={i} href={l[2]} className="underline underline-offset-2">{l[1]}</Link>;
        return <span key={i}>{s}</span>;
      })}
    </>
  );
}

function Bubble({ m, t }: { m: UIMessage; t: (typeof T)["en"] | (typeof T)["ar"] }) {
  const isUser = m.role === "user";
  const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
  const products: ChatProduct[] = [];
  for (const p of m.parts) {
    if (isToolUIPart(p) && p.state === "output-available") {
      const out = p.output as { products?: ChatProduct[]; url?: string } | undefined;
      if (out?.products) products.push(...out.products);
      else if (out?.url) products.push(out as unknown as ChatProduct);
    }
  }
  if (!text && !products.length) return null;
  return (
    <div className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}>
      {text && (
        <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${isUser ? "bg-stone-900 text-white rounded-ee-sm" : "border border-stone-200 bg-white text-stone-800 rounded-es-sm"}`}>
          <RichText text={text} />
        </div>
      )}
      {products.length > 0 && (
        <div className="-mx-4 flex w-[calc(100%+2rem)] snap-x gap-2.5 overflow-x-auto px-4 pb-1">
          {products.map((p) => <ProductCard key={p.url} p={p} t={t} />)}
        </div>
      )}
    </div>
  );
}

export default function ChatWidget() {
  const locale = useLocale();
  const t = T[locale === "ar" ? "ar" : "en"];
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat", body: { locale } }),
  });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, status, open]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = (text: string) => {
    const v = text.trim();
    if (!v || busy) return;
    sendMessage({ text: v });
    setInput("");
  };

  const wa = `https://wa.me/${(siteConfig.contact.whatsappNumber || "971544829117").replace(/\D/g, "")}`;

  return (
    <>
      {/* sits above the WhatsApp button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label={t.open}
          className="fixed end-4 sm:end-6 z-40 bottom-[calc(9.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-24 print:hidden flex items-center gap-2 rounded-full bg-stone-900 py-3 ps-3.5 pe-4 text-white shadow-xl transition-transform hover:scale-105"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline text-xs font-medium tracking-wide">{t.open}</span>
        </button>
      )}

      {open && (
        <section
          role="dialog" aria-label={t.title} dir={locale === "ar" ? "rtl" : "ltr"}
          className="fixed inset-x-0 bottom-0 z-50 flex h-[100dvh] flex-col overflow-hidden bg-stone-50 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:h-[640px] sm:max-h-[calc(100dvh-3rem)] sm:w-[400px] sm:rounded-2xl sm:border sm:border-stone-200 sm:shadow-2xl"
        >
          <header className="flex items-center gap-3 bg-stone-900 px-4 py-3.5 text-white">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-stone-700">
              <Image src="/icon.png" alt="Knotiq Rugs" width={28} height={28} className="h-7 w-7 rounded-full object-contain" />
              <span className="absolute bottom-0 end-0 h-2.5 w-2.5 rounded-full border-2 border-stone-900 bg-emerald-500" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-base leading-tight">{t.title}</p>
              <p className="text-[11px] text-stone-300">{t.sub} · {t.online}</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label={t.close} className="rounded-full p-2 hover:bg-stone-700"><X className="h-5 w-5" /></button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            <div className="max-w-[85%] rounded-2xl rounded-es-sm border border-stone-200 bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-stone-800">{t.welcome}</div>
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {t.chips.map((c) => (
                  <button key={c} onClick={() => send(c)} className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-700 transition-colors hover:border-stone-900 hover:text-stone-900">{c}</button>
                ))}
              </div>
            )}
            {messages.map((m) => <Bubble key={m.id} m={m} t={t} />)}
            {status === "submitted" && (
              <div className="flex w-fit gap-1 rounded-2xl border border-stone-200 bg-white px-4 py-3" aria-label="typing">
                {[0, 150, 300].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400" style={{ animationDelay: `${d}ms` }} />)}
              </div>
            )}
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                {t.error}{" "}
                {process.env.NODE_ENV === "development" && <code className="mt-1 block break-words text-[10px] opacity-80">{error.message.slice(0, 300)}</code>}
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium underline"><MessageSquare className="h-3 w-3" />{t.wa}</a>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t border-stone-200 bg-white p-3">
            <div className="flex items-center gap-2 rounded-full border border-stone-300 bg-stone-50 ps-4 pe-1.5 focus-within:border-stone-900">
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder={t.placeholder} aria-label={t.placeholder} className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400" />
              <button type="submit" disabled={busy || !input.trim()} aria-label={t.send} className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-white transition-opacity disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
            </div>
            <p className="mt-2 text-center text-[10px] text-stone-400">{t.footer}</p>
          </form>
        </section>
      )}
    </>
  );
}
