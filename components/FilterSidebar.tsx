"use client";

import React, { useState } from "react";
import { Check, ChevronDown, Filter, Zap } from "lucide-react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { RUG_FILTER_SHAPE_SIZES } from "@/lib/rug-sizes";
import { useLocale } from "@/lib/i18n/context";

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
  shapeSizes: RUG_FILTER_SHAPE_SIZES,
  construction: [
    "Hand-Knotted",
    "Hand-Tufted",
    "Hand-Loom",
    "Flat-Weave",
  ],
  styles: [
    "Contemporary",
    "Abstract",
    "Minimalist",
    "Traditional",
    "Textured",
  ],
  materials: [
    "New Zealand Wool",
    "Wool & Botanical Blend",
    "Organic Cotton",
    "Hand-Spun Jute",
  ],
};

const statusFilters = [
    { id: "inStock", label: "In Stock" },
    { id: "isNew", label: "New Arrivals" },
    { id: "isFeatured", label: "Featured" },
];

export default function FilterSidebar({ className }: { className?: string }) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    status: true, colors: true, dimensions: true, materials: false, construction: false, 
    styles: false        
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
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

          {/* 3. SHAPE & SIZE */}
          <div className="border-b border-stone-100 pb-6">
            <button onClick={() => toggleSection("dimensions")} className="flex items-center justify-between w-full font-semibold text-sm">
              {isAr ? "الأشكال والمقاسات" : "Shape & Size"} <ChevronDown className={`w-4 h-4 transition-transform ${openSections.dimensions ? "rotate-180" : ""}`} />
            </button>
            {openSections.dimensions && (
              <div className="space-y-5 mt-4">
                {RUG_FILTER_SHAPE_SIZES.map((group) => (
                  <div key={group.shape}>
                    <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2.5">{group.shape}</h4>
                    {group.sizes.map((item) => {
                      const active = isSelected("size", item.value);
                      return (
                        <label key={item.value} className="flex items-center gap-3 cursor-pointer p-2 -mx-2 group hover:bg-stone-50 rounded-lg transition-colors w-full">
                          <div className={cn(
                            "w-5 h-5 border rounded flex items-center justify-center transition-colors shrink-0",
                            active ? "bg-stone-900 border-stone-900" : "border-stone-300 group-hover:border-stone-400"
                          )}>
                            {active && <Check className="w-3.5 h-3.5 text-white" />}
                          </div>
                          <input 
                             type="checkbox" 
                             className="hidden" 
                             checked={active}
                             onChange={() => handleFilterChange("size", item.value)}
                          />
                          <span className={cn("text-sm transition-colors flex items-baseline gap-1.5 flex-wrap", active ? "text-stone-900 font-medium" : "text-stone-600")}>
                            <span>{item.ft}</span>
                            <span className="text-xs text-stone-400 font-normal">({item.cm})</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. MATERIAL */}
          <div className="border-b border-stone-100 pb-6">
            <button onClick={() => toggleSection("materials")} className="flex items-center justify-between w-full font-semibold text-sm">
              {isAr ? "الألياف والمواد" : "Material"} <ChevronDown className={`w-4 h-4 transition-transform ${openSections.materials ? "rotate-180" : ""}`} />
            </button>
            {openSections.materials && (
              <div className="space-y-2 mt-4 animate-in slide-in-from-top-1">
                {filterOptions.materials.map((item) => {
                  const active = isSelected("material", item);
                  return (
                    <label key={item} className="flex items-center gap-3 cursor-pointer p-2 -mx-2 group hover:bg-stone-50 rounded-lg transition-colors w-full">
                       <div className={cn("w-5 h-5 border rounded flex items-center justify-center transition-colors shrink-0", active ? "bg-stone-900 border-stone-900" : "border-stone-300 group-hover:border-stone-400")}>
                          {active && <Check className="w-3.5 h-3.5 text-white" />}
                       </div>
                       <input type="checkbox" className="hidden" checked={active} onChange={() => handleFilterChange("material", item)}/>
                       <span className={cn("text-sm", active ? "font-medium text-stone-900" : "text-stone-600")}>{isAr ? (AR_MATERIALS[item] || item) : item}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* 5. CONSTRUCTION */}
          <div className="border-b border-stone-100 pb-6">
            <button onClick={() => toggleSection("construction")} className="flex items-center justify-between w-full font-semibold text-sm">
              {isAr ? "طريقة الحياكة والصنع" : "Construction"} <ChevronDown className={`w-4 h-4 transition-transform ${openSections.construction ? "rotate-180" : ""}`} />
            </button>
            {openSections.construction && (
              <div className="space-y-2 mt-4 animate-in slide-in-from-top-1">
                {filterOptions.construction.map((item) => {
                  const active = isSelected("construction", item);
                  return (
                    <label key={item} className="flex items-center gap-3 cursor-pointer p-2 -mx-2 group hover:bg-stone-50 rounded-lg transition-colors w-full">
                       <div className={cn("w-5 h-5 border rounded flex items-center justify-center transition-colors shrink-0", active ? "bg-stone-900 border-stone-900" : "border-stone-300 group-hover:border-stone-400")}>
                          {active && <Check className="w-3.5 h-3.5 text-white" />}
                       </div>
                       <input type="checkbox" className="hidden" checked={active} onChange={() => handleFilterChange("construction", item)}/>
                       <span className={cn("text-sm", active ? "font-medium text-stone-900" : "text-stone-600")}>{isAr ? (AR_CONSTRUCTION[item] || item) : item}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* 6. STYLE */}
          <div className="border-b border-stone-100 pb-6">
            <button onClick={() => toggleSection("styles")} className="flex items-center justify-between w-full font-semibold text-sm">
              {isAr ? "النمط والطابع الجمالي" : "Style"} <ChevronDown className={`w-4 h-4 transition-transform ${openSections.styles ? "rotate-180" : ""}`} />
            </button>
            {openSections.styles && (
              <div className="space-y-2 mt-4 animate-in slide-in-from-top-1">
                {filterOptions.styles.map((item) => {
                  const active = isSelected("style", item);
                  return (
                    <label key={item} className="flex items-center gap-3 cursor-pointer p-2 -mx-2 group hover:bg-stone-50 rounded-lg transition-colors w-full">
                       <div className={cn("w-5 h-5 border rounded flex items-center justify-center transition-colors shrink-0", active ? "bg-stone-900 border-stone-900" : "border-stone-300 group-hover:border-stone-400")}>
                          {active && <Check className="w-3.5 h-3.5 text-white" />}
                       </div>
                       <input type="checkbox" className="hidden" checked={active} onChange={() => handleFilterChange("style", item)}/>
                       <span className={cn("text-sm", active ? "font-medium text-stone-900" : "text-stone-600")}>{isAr ? (AR_STYLES[item] || item) : item}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </aside>
  );
}