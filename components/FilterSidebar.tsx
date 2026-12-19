"use client";

import React, { useState } from "react";
import { Check, ChevronDown, Filter, Zap } from "lucide-react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { RugFacets } from "@/lib/rug-facets";
import { useLocale } from "@/lib/i18n/context";
import { useCurrencyStore } from "@/store/currency-store";

const AR_COLORS: Record<string, string> = {
  "Ivory": "عاجي وبيج فاتح",
  "Beige": "بيج طبيعي",
  "Taupe": "رمادي دافئ (توب)",
  "Charcoal": "فحمي وأردوازي",
  "Navy": "كحلي ونيلي",
  "Rust": "صدئي وقرميدي",
  "Sage": "ميرمية وزيتوني",
  "Gold": "أصفر مغري وعنبري",
  "Blush": "وردي خافت (بلش)",
  "Brown": "إسبريسو وترابي",
  "Black": "أسود نقي",
  "Multi": "متعدد الألوان وزخرفي",
};

const AR_CONSTRUCTION: Record<string, string> = {
  "Hand-Knotted": "معقود يدوياً (Hand-Knotted)",
  "Hand-Tufted": "تافتد يدوي (Hand-Tufted)",
  "Hand-Loom": "نول يدوي (Hand-Loom)",
  "Flat-Weave": "نسيج مسطح كليم (Flat-Weave)",
};

const AR_STYLES: Record<string, string> = {
  "Contemporary": "معاصر وحديث",
  "Abstract": "تجريدي وفني",
  "Minimalist": "مينيمال بسيط",
  "Traditional": "تراثي وكلاسيكي",
  "Textured": "محكم البروز والتضاريس",
};

const AR_SHAPES: Record<string, string> = {
  Rectangle: "مستطيل", Square: "مربع", Round: "دائري", Runner: "ممرات", Oval: "بيضاوي", Irregular: "غير منتظم",
};

const AR_MATERIALS: Record<string, string> = {
  "New Zealand Wool": "صوف نيوزيلندي ممتاز",
  "Wool & Botanical Blend": "مزيج الصوف والحرير النباتي",
  "Organic Cotton": "قطن عضوي خالص",
  "Hand-Spun Jute": "خيش وجوت مغزول يدوياً",
};

// --- Types & Data ---
interface ColorOption {
  name: string;
  label: string;
  hex: string;
  border?: boolean;
}

const filterOptions = {
  colors: [
    { name: "Ivory", label: "Ivory & Cream", hex: "#FAF7F2", border: true },
    { name: "Beige", label: "Natural Beige", hex: "#E5DAC9", border: true },
    { name: "Taupe", label: "Warm Taupe", hex: "#A89B8C" },
    { name: "Charcoal", label: "Charcoal & Slate", hex: "#2C2B29" },
    { name: "Navy", label: "Navy & Indigo", hex: "#1B2A41" },
    { name: "Rust", label: "Rust & Terracotta", hex: "#B5573A" },
    { name: "Sage", label: "Sage & Olive", hex: "#737B68" },
    { name: "Gold", label: "Ochre & Amber", hex: "#C8963E" },
    { name: "Blush", label: "Blush & Rose", hex: "#D8B4A6" },
    { name: "Brown", label: "Espresso & Earth", hex: "#4A3728" },
    { name: "Black", label: "Pure Obsidian", hex: "#111111" },
    { name: "Multi", label: "Multi & Accent", hex: "linear-gradient(135deg, #1F1B16 50%, #FAF7F2 50%)", border: true },
  ],
};

const statusFilters = [
    { id: "inStock", label: "In Stock" },
    { id: "isNew", label: "New Arrivals" },
    { id: "isFeatured", label: "Featured" },
];

/** Price range in the shopper's currency; the URL stores INR base amounts (minPrice / maxPrice). */
function PriceRange({ range, isAr }: { range: { min: number; max: number }; isAr: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currency = useCurrencyStore((s) => s.currency);
  const rate = useCurrencyStore((s) => s.rates[s.currency] || 1);
  const format = useCurrencyStore((s) => s.formatConvertedPrice);
  const urlMin = searchParams.get("minPrice");
  const urlMax = searchParams.get("maxPrice");
  const show = (inr: string | null) => (inr ? String(Math.round(Number(inr) * rate)) : "");
  const [lo, setLo] = useState(show(urlMin));
  const [hi, setHi] = useState(show(urlMax));
  React.useEffect(() => { setLo(show(urlMin)); setHi(show(urlMax)); }, [urlMin, urlMax, currency]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (loInr?: number, hiInr?: number) => {
    const params = new URLSearchParams(searchParams.toString());
    loInr && loInr > 0 ? params.set("minPrice", String(Math.round(loInr))) : params.delete("minPrice");
    hiInr && hiInr > 0 ? params.set("maxPrice", String(Math.round(hiInr))) : params.delete("maxPrice");
    router.replace(params.toString() ? `${pathname}?${params.toString()}` : pathname, { scroll: false });
  };
  const commit = () => {
    let a = lo ? Number(lo) / rate : undefined;
    let b = hi ? Number(hi) / rate : undefined;
    if (a !== undefined && b !== undefined && a > b) [a, b] = [b, a];
    apply(a, b);
  };

  // four round steps across the real price span
  const step = (range.max - range.min) / 4;
  const nice = (n: number) => { const m = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(n, 1))) - 1); return Math.round(n / m) * m; };
  const cuts = [0, 1, 2, 3, 4].map((i) => (i === 0 ? 0 : i === 4 ? 0 : nice(range.min + step * i)));
  const buckets = [[undefined, cuts[1]], [cuts[1], cuts[2]], [cuts[2], cuts[3]], [cuts[3], undefined]] as const;

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center gap-2">
        <input aria-label="Minimum price" inputMode="numeric" value={lo} onChange={(e) => setLo(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()}
          placeholder={String(Math.round(range.min * rate))} className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-stone-900" />
        <span className="text-stone-400">–</span>
        <input aria-label="Maximum price" inputMode="numeric" value={hi} onChange={(e) => setHi(e.target.value.replace(/\D/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()}
          placeholder={String(Math.round(range.max * rate))} className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-stone-900" />
      </div>
      <p className="text-[11px] text-stone-400">{currency}</p>
      <div className="flex flex-wrap gap-2">
        {buckets.map(([a, b], i) => {
          const active = Number(urlMin || 0) === (a || 0) && Number(urlMax || 0) === (b || 0) && (urlMin || urlMax);
          const label = a === undefined ? `${isAr ? "حتى" : "Under"} ${format(b!)}` : b === undefined ? `${format(a)}+` : `${format(a)} – ${format(b)}`;
          return (
            <button key={i} type="button" onClick={() => apply(a, b)} aria-pressed={!!active}
              className={cn("px-3 py-1.5 rounded-full border text-xs transition-colors", active ? "bg-stone-900 border-stone-900 text-white" : "border-stone-300 text-stone-700 hover:border-stone-500")}>
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Row({ active, onChange, count, children }: { active: boolean; onChange: () => void; count?: number; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer p-2 -mx-2 group hover:bg-stone-50 rounded-lg transition-colors w-full">
      <div className={cn("w-5 h-5 border rounded flex items-center justify-center transition-colors shrink-0", active ? "bg-stone-900 border-stone-900" : "border-stone-300 group-hover:border-stone-400")}>
        {active && <Check className="w-3.5 h-3.5 text-white" />}
      </div>
      <input type="checkbox" className="sr-only" checked={active} onChange={onChange} />
      <span className={cn("text-sm flex-1", active ? "font-medium text-stone-900" : "text-stone-600")}>{children}</span>
      {count !== undefined && <span className="text-xs text-stone-400 tabular-nums">{count}</span>}
    </label>
  );
}

function Section({ title, id, open, onToggle, active, onClear, children }: { title: string; id: string; open: boolean; onToggle: (id: string, current?: boolean) => void; active: number; onClear: () => void; children: React.ReactNode }) {
  return (
    <div className="border-b border-stone-100 pb-6">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => onToggle(id, open)} aria-expanded={open} className="flex items-center gap-2 flex-1 font-semibold text-sm text-left">
          {title}
          {active > 0 && <span className="text-[10px] bg-stone-900 text-white rounded-full px-1.5 py-0.5 leading-none">{active}</span>}
        </button>
        {active > 0 && <button type="button" onClick={onClear} className="text-[10px] uppercase font-bold text-stone-400 hover:text-stone-900 mr-3">Clear</button>}
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <div className="animate-in slide-in-from-top-1">{children}</div>}
    </div>
  );
}

export default function FilterSidebar({ className, facets }: { className?: string; facets?: RugFacets }) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    status: true, colors: true,
  });

  const [showAll, setShowAll] = useState<Record<string, boolean>>({});
  const selectedShapes = searchParams.get("shape")?.split(",").filter(Boolean) || [];
  const countActive = (key: string) => searchParams.get(key)?.split(",").filter(Boolean).length || 0;
  // a section with active selections stays open even if the user never toggled it
  const isOpen = (id: string, key: string) => openSections[id] ?? (countActive(key) > 0 || id === "shapes" || id === "dimensions" || id === "construction" || id === "price");
  const clearKey = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    router.replace(params.toString() ? `${pathname}?${params.toString()}` : pathname, { scroll: false });
  };

  const toggleSection = (section: string, current?: boolean) => {
    setOpenSections((prev) => ({ ...prev, [section]: !(current ?? prev[section]) }));
  };

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const currentValues = params.get(key)?.split(",") || [];

    if (currentValues.includes(value)) {
      const newValues = currentValues.filter((v) => v !== value);
      if (newValues.length > 0) params.set(key, newValues.join(","));
      else params.delete(key);
    } else {
      currentValues.push(value);
      params.set(key, currentValues.join(","));
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const isSelected = (key: string, value: string) => {
    const params = searchParams.get(key)?.split(",") || [];
    return params.includes(value);
  };

  const handleBooleanChange = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (params.get(key) === "true") {
        params.delete(key);
    } else {
        params.set(key, "true");
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const isBooleanSelected = (key: string) => {
      return searchParams.get(key) === "true";
  };

  const clearAllFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  return (
    // ✨ Changed: 'w-full' added to ensure it takes full available width of parent
    <aside className={cn("w-full bg-white border-r border-stone-200 h-full flex flex-col", className)}>
      
      {/* ✨ Scrollbar Hiding Logic:
         1. scrollbar-width: none (Firefox)
         2. -ms-overflow-style: none (IE/Edge)
         3. &::-webkit-scrollbar: hidden (Chrome/Safari)
      */}
      <div className="flex-1 overflow-y-auto pb-12 px-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6 sticky top-0 bg-white z-10 py-4 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-stone-900" />
            <h2 className="text-lg font-serif font-bold text-stone-900">{isAr ? "خيارات التصفية" : "Filters"}</h2>
          </div>
          <button onClick={clearAllFilters} className="text-[10px] font-bold uppercase text-stone-400 hover:text-stone-900 transition-colors">
            {isAr ? "مسح الكل" : "Clear All"}
          </button>
        </div>

        <div className="space-y-6">
          
          {/* 1. PRODUCT STATUS */}
          <div className="border-b border-stone-100 pb-6">
            <button onClick={() => toggleSection("status")} className="flex items-center justify-between w-full font-semibold text-sm">
               <span>{isAr ? "عرض فقط" : "Show Only"}</span>
               <ChevronDown className={`w-4 h-4 transition-transform ${openSections.status ? "rotate-180" : ""}`} />
            </button>
            
            {openSections.status && (
              <div className="space-y-3 mt-4 animate-in slide-in-from-top-1">
                {statusFilters.map((item) => {
                  const active = isBooleanSelected(item.id);
                  return (
                    <label 
                        key={item.id} 
                        className={cn(
                            "flex items-center justify-between cursor-pointer group p-3 rounded-lg -mx-2 transition-all duration-200", // Increased padding slightly
                            active ? "bg-stone-50 shadow-sm" : "hover:bg-stone-50"
                        )}
                    >
                      <div className="flex items-center gap-3">
                         <div className={cn(
                            "w-5 h-5 border rounded flex items-center justify-center transition-all",
                            active ? "bg-stone-900 border-stone-900" : "border-stone-300 group-hover:border-stone-400"
                         )}>
                            {active && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                         </div>
                         
                         <span className={cn("text-sm", active ? "font-medium text-stone-900" : "text-stone-600")}>
                            {isAr ? (item.id === "inStock" ? "متوفر بالمخزون" : item.id === "isNew" ? "وصل حديثاً" : "مختارات مميزة") : item.label}
                         </span>
                      </div>
                      
                      {item.id === 'isFeatured' && (
                          <Zap className={cn("w-4 h-4", active ? "text-amber-500 fill-current" : "text-stone-300")} />
                      )}
                      
                      <input 
                         type="checkbox" 
                         className="hidden" 
                         checked={active}
                         onChange={() => handleBooleanChange(item.id)}
                      />
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. COLORS */}
          <div className="border-b border-stone-100 pb-6">
            <button onClick={() => toggleSection("colors")} className="flex items-center justify-between w-full font-semibold text-sm">
              {isAr ? "الألوان ولوحات الألوان" : "Colors"} <ChevronDown className={`w-4 h-4 transition-transform ${openSections.colors ? "rotate-180" : ""}`} />
            </button>
            
            {openSections.colors && (
              <div className="grid grid-cols-2 gap-2.5 mt-4"> {/* Increased gap slightly */}
                {filterOptions.colors.map((color) => {
                  const active = isSelected("color", color.name);
                  return (
                    <label 
                      key={color.name} 
                      className={cn(
                        "cursor-pointer flex items-center gap-2 p-2.5 rounded-lg border transition-all duration-200 group w-full", // w-full ensured
                        active 
                          ? "border-stone-900 bg-stone-100 ring-1 ring-stone-900 shadow-sm" 
                          : "border-stone-200 bg-white hover:border-stone-400 hover:bg-stone-50"
                      )}
                    >
                      <input 
                        type="checkbox" 
                        className="sr-only" 
                        checked={active}
                        onChange={() => handleFilterChange("color", color.name)}
                      />
                      
                      <div 
                        className={cn(
                          "w-5 h-5 rounded-full shadow-sm shrink-0",
                          color.border ? "border border-stone-300" : ""
                        )}
                        style={{ background: color.hex }}
                      />
                      
                      <span className={cn(
                        "text-xs font-medium truncate",
                        active ? "text-stone-900" : "text-stone-600 group-hover:text-stone-900"
                      )}>
                        {isAr ? (AR_COLORS[color.name] || color.label || color.name) : (color.label || color.name)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* PRICE */}
          {facets?.price && (
            <Section title={isAr ? "السعر" : "Price"} id="price" open={isOpen("price", "minPrice")} onToggle={toggleSection}
              active={countActive("minPrice") + countActive("maxPrice") > 0 ? 1 : 0} onClear={() => { const p = new URLSearchParams(searchParams.toString()); p.delete("minPrice"); p.delete("maxPrice"); router.replace(p.toString() ? `${pathname}?${p.toString()}` : pathname, { scroll: false }); }}>
              <PriceRange range={facets.price} isAr={isAr} />
            </Section>
          )}

          {/* 3. SHAPE */}
          {facets && facets.shapes.length > 0 && (
            <Section title={isAr ? "الشكل" : "Shape"} id="shapes" open={isOpen("shapes", "shape")} onToggle={toggleSection} active={countActive("shape")} onClear={() => clearKey("shape")}>
              <div className="flex flex-wrap gap-2 mt-4">
                {facets.shapes.map((o) => {
                  const active = isSelected("shape", o.value);
                  return (
                    <button key={o.value} type="button" aria-pressed={active} onClick={() => handleFilterChange("shape", o.value)}
                      className={cn("px-3 py-1.5 rounded-full border text-xs transition-colors", active ? "bg-stone-900 border-stone-900 text-white" : "border-stone-300 text-stone-700 hover:border-stone-500")}>
                      {isAr ? AR_SHAPES[o.value] || o.label : o.label} <span className={active ? "text-stone-300" : "text-stone-400"}>{o.count}</span>
                    </button>
                  );
                })}
              </div>
            </Section>
          )}

          {/* 4. SIZE */}
          {facets && facets.sizes.length > 0 && (
            <Section title={isAr ? "المقاس" : "Size"} id="dimensions" open={isOpen("dimensions", "size")} onToggle={toggleSection} active={countActive("size")} onClear={() => clearKey("size")}>
              <div className="space-y-5 mt-4">
                {facets.sizes
                  .filter((g) => !selectedShapes.length || selectedShapes.includes(g.shape))
                  .map((g) => {
                    const expanded = !!showAll[g.shape];
                    const items = expanded ? g.items : g.items.filter((it, i) => i < 6 || isSelected("size", it.value));
                    return (
                      <div key={g.shape}>
                        <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">{isAr ? AR_SHAPES[g.shape] || g.shape : g.shape}</h4>
                        {items.map((it) => (
                          <Row key={it.value} active={isSelected("size", it.value)} onChange={() => handleFilterChange("size", it.value)} count={it.count}>
                            <span>{it.label}</span> <span className="text-xs text-stone-400 font-normal">({it.cm})</span>
                          </Row>
                        ))}
                        {g.items.length > 6 && (
                          <button type="button" onClick={() => setShowAll((p) => ({ ...p, [g.shape]: !expanded }))} className="text-xs text-stone-500 underline underline-offset-2 mt-1">
                            {expanded ? (isAr ? "عرض أقل" : "Show less") : isAr ? `عرض الكل (${g.items.length})` : `Show all ${g.items.length}`}
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </Section>
          )}

          {/* 5-7. CONSTRUCTION, MATERIAL, STYLE */}
          {facets && [
            { id: "construction", key: "construction", title: isAr ? "طريقة الحياكة والصنع" : "Construction", list: facets.construction, ar: AR_CONSTRUCTION },
            { id: "materials", key: "material", title: isAr ? "الألياف والمواد" : "Material", list: facets.materials, ar: AR_MATERIALS },
            { id: "styles", key: "style", title: isAr ? "النمط والطابع الجمالي" : "Style", list: facets.styles, ar: AR_STYLES },
          ].filter((f) => f.list.length > 0).map((f) => (
            <Section key={f.id} title={f.title} id={f.id} open={isOpen(f.id, f.key)} onToggle={toggleSection} active={countActive(f.key)} onClear={() => clearKey(f.key)}>
              <div className="space-y-1 mt-4">
                {f.list.map((o) => (
                  <Row key={o.value} active={isSelected(f.key, o.value)} onChange={() => handleFilterChange(f.key, o.value)} count={o.count}>
                    {isAr ? f.ar[o.value] || o.label : o.label}
                  </Row>
                ))}
              </div>
            </Section>
          ))}

        </div>
      </div>
    </aside>
  );
}