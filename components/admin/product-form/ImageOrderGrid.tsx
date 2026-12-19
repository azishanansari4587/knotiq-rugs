"use client";

import { useState } from "react";
import Image from "next/image";
import { Star, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageOrderGridProps {
  images: { url: string; altText?: string | null }[];
  /** Move the photo at `from` to position `to`. */
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
}

/** Etsy style photo strip: drag a photo to a new spot. The first photo is the primary one. */
export function ImageOrderGrid({ images, onMove, onRemove, disabled }: ImageOrderGridProps) {
  const [from, setFrom] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const finish = () => {
    setFrom(null);
    setOver(null);
  };

  const move = (a: number, b: number) => {
    if (a === b) return;
    onMove(a, b);
    setNote(`Photo moved to position ${b + 1} of ${images.length}`);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-semibold text-stone-800">Photos ({images.length})</p>
        <p className="text-xs text-stone-500">
          Drag a photo to rearrange. The first photo is the primary photo shoppers see first.
        </p>
      </div>

      <ul role="list" className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
        {images.map((img, i) => {
          const dropping = over === i && from !== null && from !== i;
          const after = from !== null && from < i; // dragging forward lands after this tile
          return (
            <li
              key={img.url || i}
              tabIndex={0}
              draggable={!disabled}
              aria-label={`Photo ${i + 1} of ${images.length}${i === 0 ? ", primary" : ""}. Hold Alt and press the left or right arrow to move it.`}
              onDragStart={(e) => {
                setFrom(i);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(i)); // Firefox needs data to start a drag
              }}
              onDragEnter={() => setOver(i)}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (over !== i) setOver(i);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (from !== null) move(from, i);
                finish();
              }}
              onDragEnd={finish}
              onKeyDown={(e) => {
                if (!e.altKey) return;
                if (e.key === "ArrowLeft" && i > 0) {
                  e.preventDefault();
                  move(i, i - 1);
                } else if (e.key === "ArrowRight" && i < images.length - 1) {
                  e.preventDefault();
                  move(i, i + 1);
                }
              }}
              className={cn(
                "group relative aspect-square rounded-lg border bg-stone-100 outline-none transition",
                "focus-visible:ring-2 focus-visible:ring-stone-900",
                disabled ? "" : "cursor-grab active:cursor-grabbing",
                i === 0 ? "border-amber-400" : "border-stone-200",
                from === i ? "opacity-40" : "",
                dropping ? "ring-2 ring-stone-900" : ""
              )}
            >
              <div className="absolute inset-0 overflow-hidden rounded-lg">
                <Image
                  src={img.url}
                  alt={img.altText || "Product photo"}
                  fill
                  sizes="160px"
                  draggable={false}
                  className="object-cover pointer-events-none select-none"
                />
              </div>

              {dropping && (
                <span
                  aria-hidden
                  className={cn("absolute inset-y-0 w-1 rounded bg-stone-900", after ? "-right-2" : "-left-2")}
                />
              )}

              {i === 0 && (
                <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100/95 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 border border-amber-300">
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden />
                  Primary
                </span>
              )}
              <span className="absolute bottom-1.5 left-1.5 rounded bg-black/60 px-1.5 text-[10px] font-semibold text-white tabular-nums">
                {i + 1}
              </span>
              <button
                type="button"
                onClick={() => onRemove(i)}
                disabled={disabled}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white/95 text-stone-600 shadow-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 hover:text-red-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="sr-only" aria-live="polite">{note}</p>
    </div>
  );
}
