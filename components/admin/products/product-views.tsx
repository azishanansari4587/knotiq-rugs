"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";

import { CellAction } from "./cell-action";
import { ProductColumn } from "./columns";

function Badges({ item }: { item: ProductColumn }) {
    return (
        <>
            {item.isFeatured && (
                <span className="text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded">
                    Featured
                </span>
            )}
            {item.isNewArrival && (
                <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">
                    New
                </span>
            )}
            {item.isArchived && (
                <span className="text-[10px] font-semibold bg-stone-100 text-stone-600 border border-stone-300 px-1.5 py-0.5 rounded">
                    Archived
                </span>
            )}
        </>
    );
}

function Thumb({ item, sizes }: { item: ProductColumn; sizes: string }) {
    return item.imageUrl ? (
        <Image src={item.imageUrl} alt={item.name} fill sizes={sizes} className="object-cover" />
    ) : (
        <div className="w-full h-full flex items-center justify-center text-stone-300">
            <ImageOff className="w-6 h-6" aria-hidden />
            <span className="sr-only">No image</span>
        </div>
    );
}

/** Etsy style: square photo, title, price. Shows every product (no pagination). */
export function ProductGrid({ data }: { data: ProductColumn[] }) {
    if (data.length === 0) return <EmptyState />;
    return (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-x-4 gap-y-7">
            {data.map((item) => (
                <li key={item.id} className="group relative">
                    <Link
                        href={`/admin/products/${item.id}`}
                        className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                    >
                        <div
                            className={`relative aspect-square overflow-hidden rounded-xl bg-stone-100 border border-stone-200 ${
                                item.isArchived ? "opacity-60" : ""
                            }`}
                        >
                            <Thumb item={item} sizes="(min-width:1536px) 16vw, (min-width:1280px) 20vw, (min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" />
                        </div>
                        <div className="mt-2 space-y-0.5">
                            <h3 className="text-sm text-stone-900 line-clamp-2 leading-snug group-hover:underline">
                                {item.name}
                            </h3>
                            <p className="text-sm font-semibold text-stone-900">{item.price}</p>
                            <p className="text-xs text-stone-500 truncate">
                                {item.category}
                                {item.collection !== "None" ? ` · ${item.collection}` : ""}
                            </p>
                            <div className="flex flex-wrap gap-1 pt-1 empty:hidden">
                                <Badges item={item} />
                            </div>
                        </div>
                    </Link>
                    <div className="absolute top-2 right-2 rounded-full bg-white/95 shadow-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity">
                        <CellAction data={item} />
                    </div>
                </li>
            ))}
        </ul>
    );
}

/** One row per product: thumbnail, name, status, price, actions. */
export function ProductList({ data }: { data: ProductColumn[] }) {
    if (data.length === 0) return <EmptyState />;
    return (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
            {data.map((item) => (
                <li key={item.id} className="flex items-center gap-3 sm:gap-4 p-3 hover:bg-stone-50/70">
                    <Link
                        href={`/admin/products/${item.id}`}
                        className="flex flex-1 min-w-0 items-center gap-3 sm:gap-4 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                    >
                        <div
                            className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-stone-100 border border-stone-200 ${
                                item.isArchived ? "opacity-60" : ""
                            }`}
                        >
                            <Thumb item={item} sizes="64px" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <h3 className="text-sm font-medium text-stone-900 truncate max-w-full">{item.name}</h3>
                                <Badges item={item} />
                            </div>
                            <p className="mt-0.5 text-xs text-stone-500 truncate">
                                {item.category}
                                {item.collection !== "None" ? ` · ${item.collection}` : ""} · {item.createdAt}
                            </p>
                        </div>
                        <p className="hidden sm:block shrink-0 text-sm font-semibold text-stone-900 tabular-nums">
                            {item.price}
                        </p>
                    </Link>
                    <CellAction data={item} />
                </li>
            ))}
        </ul>
    );
}

function EmptyState() {
    return (
        <div className="rounded-xl border border-dashed border-stone-300 py-16 text-center text-sm text-stone-500">
            No products match these filters.
        </div>
    );
}
