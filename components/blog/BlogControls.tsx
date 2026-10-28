"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition } from "react";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";

// ─── Category chips ────────────────────────────────────────────────────────────

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface CategoryChipsProps {
  categories: Category[];
  activeSlug?: string | null;
}

export function CategoryChips({ categories, activeSlug }: CategoryChipsProps) {
  return (
    <div className="flex flex-wrap gap-2" role="list" aria-label="Blog categories">
      <Link
        href="/blog"
        role="listitem"
        className={`text-eyebrow text-[11px] px-4 py-1.5 rounded-full border transition-all duration-200 ${
          !activeSlug
            ? "bg-ink text-ink-on-dark border-ink"
            : "border-line text-ink-muted hover:border-ink-muted hover:text-ink"
        }`}
      >
        All
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/blog/category/${cat.slug}`}
          role="listitem"
          className={`text-eyebrow text-[11px] px-4 py-1.5 rounded-full border transition-all duration-200 ${
            activeSlug === cat.slug
              ? "bg-ink text-ink-on-dark border-ink"
              : "border-line text-ink-muted hover:border-ink-muted hover:text-ink"
          }`}
        >
          {cat.name}
        </Link>
      ))}
    </div>
  );
}

// ─── Search bar ──────────────────────────────────────────────────────────────

export function BlogSearchBar({ defaultValue }: { defaultValue?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const q = (fd.get("q") as string)?.trim();
    if (q) {
      startTransition(() => router.push(`/blog?q=${encodeURIComponent(q)}`));
    }
  }

  function handleClear() {
    startTransition(() => router.push(pathname));
  }

  return (
    <form onSubmit={handleSubmit} role="search" aria-label="Search journal articles" className="relative w-full max-w-sm">
      <label htmlFor="blog-search" className="sr-only">Search articles</label>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
      <input
        id="blog-search"
        name="q"
        type="search"
        autoComplete="off"
        defaultValue={defaultValue}
        placeholder="Search articles…"
        className="w-full pl-10 pr-10 py-2.5 bg-surface-raised border border-line rounded-full text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent-navy/20 focus:border-accent-navy transition-colors"
      />
      {defaultValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </form>
  );
}

// ─── Pagination ──────────────────────────────────────────────────────────────

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath?: string;
}

export function BlogPagination({ page, totalPages, basePath = "/blog" }: PaginationProps) {
  if (totalPages <= 1) return null;

  function pageHref(p: number) {
    return p === 1 ? basePath : `${basePath}?page=${p}`;
  }

  const pages: (number | "…")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("…");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push("…");
    pages.push(totalPages);
  }

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5 flex-wrap">
      <Link
        href={pageHref(page - 1)}
        aria-label="Previous page"
        aria-disabled={page <= 1}
        className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors ${
          page <= 1 ? "pointer-events-none text-ink-muted/40" : "text-ink-muted hover:bg-surface hover:text-ink"
        }`}
      >
        <ChevronLeft className="w-4 h-4" /> Prev
      </Link>

      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`ellipsis-${i}`} className="px-2 text-ink-muted select-none">…</span>
        ) : (
          <Link
            key={p}
            href={pageHref(p)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
              p === page
                ? "bg-ink text-ink-on-dark"
                : "text-ink-muted hover:bg-surface hover:text-ink"
            }`}
          >
            {p}
          </Link>
        )
      )}

      <Link
        href={pageHref(page + 1)}
        aria-label="Next page"
        aria-disabled={page >= totalPages}
        className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors ${
          page >= totalPages ? "pointer-events-none text-ink-muted/40" : "text-ink-muted hover:bg-surface hover:text-ink"
        }`}
      >
        Next <ChevronRight className="w-4 h-4" />
      </Link>
    </nav>
  );
}
