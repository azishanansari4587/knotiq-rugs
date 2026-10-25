import Link from "next/link";
import Image from "next/image";
import { Calendar, Clock, ArrowRight, Tag } from "lucide-react";

interface PostCardProps {
  post: {
    id: string;
    title: string;
    slug: string;
    excerpt?: string | null;
    coverImage?: string | null;
    coverImageAlt?: string | null;
    author: string;
    authorRef?: { name: string; slug: string; avatar?: string | null } | null;
    category?: { name: string; slug: string } | null;
    postTags?: { tag: { name: string; slug: string } }[];
    readingTimeMin: number;
    publishedAt: Date | string;
  };
  featured?: boolean;
  priority?: boolean;
}

export function PostCard({ post, featured = false, priority = false }: PostCardProps) {
  const authorName = post.authorRef?.name || post.author;
  const authorSlug = post.authorRef?.slug;
  const pubDate = new Date(post.publishedAt);
  const dateStr = pubDate.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });

  return (
    <article className={`group relative bg-surface-raised border border-line rounded-2xl overflow-hidden flex flex-col transition-shadow duration-300 hover:shadow-lg ${featured ? "md:flex-row" : ""}`}>
      {/* Cover image */}
      {post.coverImage ? (
        <Link
          href={`/blog/${post.slug}`}
          className={`relative shrink-0 overflow-hidden bg-surface ${featured ? "md:w-[46%] aspect-[4/3] md:aspect-auto" : "aspect-[16/10]"}`}
          tabIndex={-1}
          aria-hidden
        >
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt || post.title}
            fill
            priority={priority}
            sizes={featured ? "(max-width: 768px) 100vw, 46vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {post.category && (
            <span className="absolute top-3 left-3 text-eyebrow text-[10px] bg-ink/80 text-ink-on-dark px-2.5 py-1 rounded-full backdrop-blur-sm">
              {post.category.name}
            </span>
          )}
        </Link>
      ) : post.category ? (
        <div className="px-6 pt-5">
          <Link
            href={`/blog/category/${post.category.slug}`}
            className="text-eyebrow text-[10px] text-accent-terracotta hover:text-accent-navy transition-colors"
          >
            {post.category.name}
          </Link>
        </div>
      ) : null}

      {/* Content */}
      <div className="flex-1 flex flex-col p-6 gap-3">
        {/* Category chip (when no cover) */}
        {!post.coverImage && post.category && (
          <div /> // already rendered above
        )}

        <h2 className={`font-serif font-medium text-ink leading-snug group-hover:text-accent-navy transition-colors ${featured ? "text-2xl md:text-3xl" : "text-xl"}`}>
          <Link href={`/blog/${post.slug}`} className="before:absolute before:inset-0">
            {post.title}
          </Link>
        </h2>

        {post.excerpt && (
          <p className="text-ink-muted text-sm leading-relaxed line-clamp-3">
            {post.excerpt}
          </p>
        )}

        {/* Meta row */}
        <div className="mt-auto pt-4 border-t border-line flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 text-xs text-ink-muted">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <time dateTime={pubDate.toISOString()}>{dateStr}</time>
            </span>
            <span className="w-px h-3 bg-line-strong" />
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {post.readingTimeMin} min read
            </span>
          </div>

          {authorSlug ? (
            <Link
              href={`/blog/author/${authorSlug}`}
              className="text-xs font-medium text-ink-muted hover:text-ink transition-colors truncate max-w-[140px]"
              onClick={(e) => e.stopPropagation()}
            >
              {authorName}
            </Link>
          ) : (
            <span className="text-xs text-ink-muted truncate max-w-[140px]">{authorName}</span>
          )}
        </div>

        <Link
          href={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent-terracotta hover:text-accent-navy transition-colors"
        >
          Read Article <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}

export function PostCardSkeleton({ featured = false }: { featured?: boolean }) {
  return (
    <div className={`bg-surface-raised border border-line rounded-2xl overflow-hidden animate-pulse ${featured ? "md:flex-row flex" : ""}`}>
      <div className={`bg-surface shrink-0 ${featured ? "md:w-[46%] aspect-[4/3]" : "aspect-[16/10]"}`} />
      <div className="p-6 flex-1 space-y-3">
        <div className="h-3 bg-surface w-1/4 rounded" />
        <div className="h-5 bg-surface w-3/4 rounded" />
        <div className="h-4 bg-surface w-full rounded" />
        <div className="h-4 bg-surface w-2/3 rounded" />
      </div>
    </div>
  );
}
