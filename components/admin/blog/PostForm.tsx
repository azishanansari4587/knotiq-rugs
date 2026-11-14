"use client";

import React, { useState, useEffect, useMemo, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Save,
  ArrowLeft,
  Calendar,
  Sparkles,
  Search,
  ExternalLink,
  History,
  CheckCircle2,
  AlertCircle,
  Eye,
  Trash2,
  Plus,
  Copy,
  Check,
  Lock,
  Unlock,
  Layers,
  ShoppingBag,
  Globe,
  Smartphone,
  Monitor,
  HelpCircle,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

import BlogEditor from "./Editor";
import {
  createBlogPost,
  updateBlogPost,
  autosaveBlogPost,
  getBlogRevisions,
  restoreBlogRevision,
  searchInternalLinks,
  InternalLinkResult,
} from "@/actions/admin-blog";
import { SITE_URL } from "@/lib/seo";
import { BLOG_TEMPLATES, BlogTemplate } from "@/lib/blog-templates";
import { parseKeyTakeaways, serializeKeyTakeaways, countWords } from "@/lib/blog-quick-answer";

interface PostFormProps {
  initialData?: any;
  categories: Array<{ id: string; name: string; slug: string }>;
  authors: Array<{ id: string; name: string; slug: string; role?: string | null }>;
  tags: Array<{ id: string; name: string; slug: string }>;
  availableProducts: Array<{ id: string; name: string; slug: string; images?: any[]; category?: any }>;
  availableCollections: Array<{ id: string; name: string; slug: string }>;
}

export default function PostForm({
  initialData,
  categories,
  authors,
  tags,
  availableProducts,
  availableCollections,
}: PostFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Basic fields
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [isSlugLocked, setIsSlugLocked] = useState(!!initialData);
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "");
  const [content, setContent] = useState(initialData?.content || "");

  // Media
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [coverImageAlt, setCoverImageAlt] = useState(initialData?.coverImageAlt || "");
  const [ogImage, setOgImage] = useState(initialData?.ogImage || "");

  // Status & Publishing
  const [status, setStatus] = useState<string>(initialData?.status || "DRAFT");
  const [scheduledAt, setScheduledAt] = useState<string>(
    initialData?.scheduledAt ? new Date(initialData.scheduledAt).toISOString().slice(0, 16) : ""
  );
  const [authorId, setAuthorId] = useState<string>(
    initialData?.authorId || (authors.length > 0 ? authors[0].id : "")
  );
  const [categoryId, setCategoryId] = useState<string>(
    initialData?.categoryId || (categories.length > 0 ? categories[0].id : "")
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    initialData?.postTags?.map((pt: any) => pt.tagId) || []
  );

  // SEO & Social
  const [focusKeyword, setFocusKeyword] = useState(initialData?.focusKeyword || "");
  const [metaTitle, setMetaTitle] = useState(initialData?.metaTitle || "");
  const [metaDesc, setMetaDesc] = useState(initialData?.metaDesc || "");
  const [canonicalUrl, setCanonicalUrl] = useState(initialData?.canonicalUrl || "");
  const [noindex, setNoindex] = useState(initialData?.noindex || false);
  const [serpDevice, setSerpDevice] = useState<"desktop" | "mobile">("desktop");
  const [reviewer, setReviewer] = useState(initialData?.reviewer || "");
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

  const initialParsed = useMemo(() => parseKeyTakeaways(initialData?.keyTakeaways), [initialData]);
  const [quickAnswer, setQuickAnswer] = useState<string>(initialParsed.quickAnswer || "");

  // Structured Content
  const [faq, setFaq] = useState<Array<{ q: string; a: string }>>(
    Array.isArray(initialData?.faq) ? initialData.faq : []
  );
  const [keyTakeaways, setKeyTakeaways] = useState<string[]>(
    initialParsed.bullets
  );

  // Related Commerce
  const [relatedProductIds, setRelatedProductIds] = useState<string[]>(
    Array.isArray(initialData?.relatedProductIds) ? initialData.relatedProductIds : []
  );
  const [relatedCollectionIds, setRelatedCollectionIds] = useState<string[]>(
    Array.isArray(initialData?.relatedCollectionIds) ? initialData.relatedCollectionIds : []
  );

  // Autosave & Revisions
  const [lastAutosavedAt, setLastAutosavedAt] = useState<Date | null>(null);
  const [isAutosaving, setIsAutosaving] = useState(false);
  const [revisions, setRevisions] = useState<any[]>([]);
  const [isRevisionsOpen, setIsRevisionsOpen] = useState(false);
  const [selectedRevision, setSelectedRevision] = useState<any>(null);

  // Internal Link Search Drawer
  const [internalQuery, setInternalQuery] = useState("");
  const [internalResults, setInternalResults] = useState<InternalLinkResult[]>([]);
  const [isSearchingInternal, setIsSearchingInternal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // Auto-slug generator when typing title (if not locked)
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!isSlugLocked) {
      const generated = newTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      setSlug(generated);
    }
  };

  // Helper for Product Search inside Tiptap
  const searchProductItems = async (q: string) => {
    return availableProducts.filter((p) =>
      p.name.toLowerCase().includes(q.toLowerCase())
    );
  };

  // 30s Autosave timer (only for existing draft/review posts)
  const latestDataRef = useRef({ title, content, excerpt, status });
  latestDataRef.current = { title, content, excerpt, status };

  useEffect(() => {
    if (!initialData?.id) return; // Do not autosave brand new uncreated posts

    const timer = setInterval(async () => {
      const current = latestDataRef.current;
      if (!current.title.trim()) return;

      setIsAutosaving(true);
      try {
        const res = await autosaveBlogPost(initialData.id, {
          title: current.title,
          content: current.content,
          excerpt: current.excerpt,
        });
        if (res.success) {
          setLastAutosavedAt(new Date(res.savedAt));
        }
      } catch {
        // Quiet fail on autosave background sync
      } finally {
        setIsAutosaving(false);
      }
    }, 30000); // 30 seconds

    return () => clearInterval(timer);
  }, [initialData?.id]);

  // Load Revisions
  const handleOpenRevisions = async () => {
    if (!initialData?.id) return;
    try {
      const revs = await getBlogRevisions(initialData.id);
      setRevisions(revs);
      setIsRevisionsOpen(true);
    } catch {
      toast.error("Could not load revision history.");
    }
  };

  const handleRestoreRevision = async (revId: string) => {
    if (!initialData?.id) return;
    startTransition(async () => {
      try {
        const res = await restoreBlogRevision(initialData.id, revId);
        if (res.success) {
          setTitle(res.post.title);
          setContent(res.post.content);
          setExcerpt(res.post.excerpt || "");
          toast.success("Revision restored successfully!");
          setIsRevisionsOpen(false);
          router.refresh();
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to restore revision.");
      }
    });
  };

  // Internal link search helper
  const handleInternalSearch = async () => {
    if (!internalQuery.trim()) return;
    setIsSearchingInternal(true);
    try {
      const results = await searchInternalLinks(internalQuery);
      setInternalResults(results);
    } catch {
      setInternalResults([]);
    } finally {
      setIsSearchingInternal(false);
    }
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  const handleApplyTemplate = (tmpl: BlogTemplate) => {
    if (
      content &&
      content.trim() !== "<p></p>" &&
      !window.confirm("Apply this template? It will replace the current editor narrative.")
    ) {
      return;
    }
    setContent(tmpl.content);
    if (!title.trim()) {
      handleTitleChange(tmpl.defaultTitle);
    }
    if (!excerpt.trim()) {
      setExcerpt(tmpl.defaultExcerpt);
    }
    if (keyTakeaways.length === 0 && tmpl.defaultKeyTakeaways) {
      setKeyTakeaways([...tmpl.defaultKeyTakeaways]);
    }
    if (faq.length === 0 && tmpl.defaultFaq) {
      setFaq([...tmpl.defaultFaq]);
    }
    setSelectedTemplateId(tmpl.id);
    if (tmpl.defaultQuickAnswer && !quickAnswer.trim()) {
      setQuickAnswer(tmpl.defaultQuickAnswer);
    }
    setIsTemplateDialogOpen(false);
    toast.success(`"${tmpl.name}" template applied!`);
  };

  const handleInsertPrompt = (type: string) => {
    let snippet = "";
    switch (type) {
      case "knot-density":
        snippet = `<p><strong>Atelier Knot Density:</strong> [Specify exact KPSI, e.g. 180 knots/sq inch, hand-knotted on vertical steel-frame looms in Mirzapur].</p>`;
        break;
      case "wool-origin":
        snippet = `<p><strong>Fiber Provenance:</strong> [Specify wool origin, e.g. Hand-carded Ghazni highland wool blended with New Zealand spring fleece for natural lanolin protection].</p>`;
        break;
      case "workshop-context":
        snippet = `<p><strong>Artisan Loom Context:</strong> [Document the weaver cluster, weaving duration (e.g. 4 months), and hand-washing finish].</p>`;
        break;
      case "client-project":
        snippet = `<p><strong>Architectural Commission Note:</strong> [Detail residential/hospitality space application, subfloor heating compatibility, and customized dimensions].</p>`;
        break;
    }
    if (snippet) {
      setContent((prev: string) => (prev ? `${prev}${snippet}` : snippet));
      toast.success("Craft signal block inserted into editor!");
    }
  };

  // SEO & Content Analysis Metrics
  const analysis = useMemo(() => {
    const rawText = (content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const words = rawText ? rawText.split(/\s+/).filter(Boolean).length : 0;
    const readingTime = Math.max(1, Math.ceil(words / 200));

    const kw = focusKeyword.trim().toLowerCase();
    const titleLower = title.toLowerCase();
    const slugLower = slug.toLowerCase();
    const coverAltLower = coverImageAlt.toLowerCase();

    // Check first paragraph
    const firstP = content.match(/<p>(.*?)<\/p>/i)?.[1]?.toLowerCase() || "";

    // Internal links count (href starting with / or knotig domain)
    const linksMatches = content.match(/href=["'](.*?)["']/gi) || [];
    let internalLinks = 0;
    let externalLinks = 0;
    linksMatches.forEach((m: string) => {
      if (m.includes('href="/') || m.includes("href='/") || m.includes("knotiqrugs.com")) {
        internalLinks++;
      } else {
        externalLinks++;
      }
    });

    // Question-style H2s (GEO indicator)
    const h2Matches = content.match(/<h2[^>]*>(.*?)<\/h2>/gi) || [];
    let questionH2Count = 0;
    h2Matches.forEach((h2: string) => {
      const text = h2.replace(/<[^>]+>/g, "").toLowerCase();
      if (
        text.includes("?") ||
        text.startsWith("how") ||
        text.startsWith("what") ||
        text.startsWith("why") ||
        text.startsWith("which") ||
        text.startsWith("where") ||
        text.startsWith("can ") ||
        text.startsWith("is ")
      ) {
        questionH2Count++;
      }
    });

    // Structure checks
    const hasTable = /<table[^>]*>/i.test(content);
    const hasList = /<(ul|ol)[^>]*>/i.test(content);

    const quickAnswerWordCount = countWords(quickAnswer);
    const hasSources = /sources|references|bibliography|citations/i.test(content);

    // Checklist criteria
    const criteria = [
      {
        id: "quick-answer",
        label: "Answer-First: Quick Answer executive summary provided (40–60 words)",
        passed: quickAnswerWordCount >= 30 && quickAnswerWordCount <= 75,
        weight: 15,
      },
      {
        id: "geo-structure",
        label: "GEO: Comparison table or structured specification list",
        passed: hasTable || hasList,
        weight: 10,
      },
      {
        id: "sources-cited",
        label: "Authority: Master craft guild standards or sources cited",
        passed: hasSources,
        weight: 5,
      },
      {
        id: "kw-title",
        label: "Focus keyword in article title",
        passed: kw ? titleLower.includes(kw) : false,
        weight: 15,
      },
      {
        id: "kw-slug",
        label: "Focus keyword in URL slug",
        passed: kw ? slugLower.includes(kw.replace(/\s+/g, "-")) : false,
        weight: 10,
      },
      {
        id: "kw-first-p",
        label: "Focus keyword in first paragraph / intro",
        passed: kw ? firstP.includes(kw) : false,
        weight: 15,
      },
      {
        id: "kw-alt",
        label: "Focus keyword in cover image alt text",
        passed: kw ? coverAltLower.includes(kw) : false,
        weight: 10,
      },
      {
        id: "cover-alt",
        label: "Cover image has descriptive alt text",
        passed: coverImageAlt.trim().length >= 5,
        weight: 10,
      },
      {
        id: "word-count",
        label: "In-depth article depth (≥ 600 words)",
        passed: words >= 600,
        weight: 10,
      },
      {
        id: "internal-links",
        label: "At least 3 internal links to rugs/collections",
        passed: internalLinks >= 3,
        weight: 10,
      },
      {
        id: "external-links",
        label: "At least 1 external authority citation",
        passed: externalLinks >= 1,
        weight: 5,
      },
      {
        id: "faq-section",
        label: "FAQ schema questions added",
        passed: faq.length >= 2,
        weight: 10,
      },
      {
        id: "geo-h2s",
        label: "GEO: Question-style H2 headings (≥ 2)",
        passed: questionH2Count >= 2,
        weight: 5,
      },
    ];

    const score = criteria.reduce((acc, c) => acc + (c.passed ? c.weight : 0), 0);

    return {
      words,
      readingTime,
      internalLinks,
      externalLinks,
      questionH2Count,
      hasTableOrList: hasTable || hasList,
      criteria,
      score: Math.min(100, score),
    };
  }, [content, title, slug, coverImageAlt, focusKeyword, faq]);

  // Form Submission
  const handleSubmit = (targetStatus?: string) => {
    const finalStatus = targetStatus || status;

    if (!title.trim()) {
      toast.error("Please provide an article title.");
      return;
    }
    if (!slug.trim()) {
      toast.error("Please provide a URL slug.");
      return;
    }
    if (coverImage && !coverImageAlt.trim()) {
      toast.error("Cover image requires descriptive alt text for accessibility & SEO.");
      return;
    }
    if (finalStatus === "SCHEDULED" && !scheduledAt) {
      toast.error("Please pick a scheduled date and time.");
      return;
    }

    startTransition(async () => {
      try {
        const payload = {
          title: title.trim(),
          slug: slug.trim(),
          excerpt: excerpt.trim() || null,
          content,
          coverImage: coverImage.trim() || null,
          coverImageAlt: coverImageAlt.trim() || null,
          ogImage: ogImage.trim() || null,
          status: finalStatus as any,
          authorId: authorId || null,
          categoryId: categoryId || null,
          tagIds: selectedTagIds,
          focusKeyword: focusKeyword.trim() || null,
          reviewer: reviewer.trim() || null,
          seoScore: analysis.score,
          metaTitle: metaTitle.trim() || null,
          metaDesc: metaDesc.trim() || null,
          canonicalUrl: canonicalUrl.trim() || null,
          noindex,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
          publishedAt: initialData?.publishedAt
            ? new Date(initialData.publishedAt).toISOString()
            : new Date().toISOString(),
          faq: faq.filter((f) => f.q.trim() && f.a.trim()),
          keyTakeaways: serializeKeyTakeaways(quickAnswer, keyTakeaways.filter((t) => t.trim())),
          relatedProductIds,
          relatedCollectionIds,
        };

        if (initialData?.id) {
          const res = await updateBlogPost(initialData.id, payload);
          if (res.success) {
            toast.success(
              finalStatus === "PUBLISHED"
                ? "Article published and cache revalidated!"
                : finalStatus === "SCHEDULED"
                ? "Article scheduled successfully!"
                : "Article changes saved."
            );
            router.push("/admin/blog");
            router.refresh();
          }
        } else {
          const res = await createBlogPost(payload);
          if (res.success) {
            toast.success("New article draft created!");
            router.push(`/admin/blog/${res.post.id}`);
            router.refresh();
          }
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to save article.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div className="flex items-center gap-3">
          <Link href="/admin/blog">
            <Button variant="outline" size="sm" className="h-9 w-9 p-0">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-serif font-semibold text-stone-900">
                {initialData ? "Edit Article" : "Write New Article"}
              </h1>
              <Badge
                variant="outline"
                className={`text-xs uppercase font-medium ${
                  status === "PUBLISHED"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : status === "SCHEDULED"
                    ? "bg-blue-50 text-blue-700 border-blue-300"
                    : status === "IN_REVIEW"
                    ? "bg-amber-50 text-amber-700 border-amber-300"
                    : "bg-stone-100 text-stone-700 border-stone-300"
                }`}
              >
                {status}
              </Badge>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              {isAutosaving ? (
                <span className="text-[#8a5a2b] font-medium animate-pulse">Autosaving draft...</span>
              ) : lastAutosavedAt ? (
                `Autosaved at ${lastAutosavedAt.toLocaleTimeString()}`
              ) : (
                "Knotiq Journal Atelier CMS"
              )}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {initialData?.slug && (
            <Link href={`/blog/${initialData.slug}`} target="_blank">
              <Button variant="outline" size="sm" className="h-9 text-xs">
                <Eye className="w-3.5 h-3.5 mr-1" />
                Live Preview
              </Button>
            </Link>
          )}

          {initialData?.id && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenRevisions}
              className="h-9 text-xs"
            >
              <History className="w-3.5 h-3.5 mr-1" />
              Revisions
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => handleSubmit("DRAFT")}
            className="h-9 text-xs"
          >
            Save Draft
          </Button>

          {status === "SCHEDULED" ? (
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={() => handleSubmit("SCHEDULED")}
              className="h-9 text-xs bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Calendar className="w-3.5 h-3.5 mr-1.5" />
              Update Schedule
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={() => handleSubmit("PUBLISHED")}
              className="h-9 text-xs bg-stone-900 hover:bg-stone-800 text-white"
            >
              <Save className="w-3.5 h-3.5 mr-1.5" />
              {initialData?.isPublished ? "Update & Reping" : "Publish Now"}
            </Button>
          )}
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ========================================================= */}
        {/* LEFT COLUMN: Main Editorial Body (8 cols)                 */}
        {/* ========================================================= */}
        <div className="lg:col-span-8 space-y-6">
          {/* Article Title */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
            <div>
              <Label htmlFor="postTitle" className="text-xs uppercase tracking-wider text-stone-500 font-semibold">
                Article Title *
              </Label>
              <Input
                id="postTitle"
                placeholder="e.g. Master Weaver's Guide: Understanding Knot Density & Wool Grades"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="font-serif text-xl sm:text-2xl mt-1.5 font-medium text-stone-900 h-12"
              />
            </div>

            {/* Slug Editor with lock/unlock toggle */}
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="postSlug" className="text-xs text-stone-500 font-medium">
                  URL Permalink: <span className="font-mono text-stone-800">/blog/{slug || "slug"}</span>
                </Label>
                <button
                  type="button"
                  onClick={() => setIsSlugLocked(!isSlugLocked)}
                  className="text-xs text-stone-500 hover:text-stone-900 flex items-center gap-1"
                >
                  {isSlugLocked ? (
                    <>
                      <Lock className="w-3 h-3 text-stone-400" /> Unlock to edit
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3 h-3 text-amber-600" /> Lock slug
                    </>
                  )}
                </button>
              </div>
              {!isSlugLocked && (
                <Input
                  id="postSlug"
                  value={slug}
                  onChange={(e) =>
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-+|-+$/g, "")
                    )
                  }
                  placeholder="article-slug-url"
                  className="font-mono text-xs mt-1.5"
                />
              )}
            </div>

            {/* Excerpt / Summary */}
            <div>
              <Label htmlFor="postExcerpt" className="text-xs text-stone-500 font-medium">
                Short Excerpt / Teaser
              </Label>
              <Textarea
                id="postExcerpt"
                rows={2}
                placeholder="Brief introductory teaser displayed on catalog journal cards and search snippets..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="mt-1.5 text-xs sm:text-sm leading-relaxed"
              />
            </div>
          </div>

          {/* Tiptap Rich Text Editor */}
          <div>
            {/* Authenticity & Information Gain Callout */}
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 mb-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  Craft Authenticity (GEO &amp; Information Gain)
                </span>
                <span className="text-[11px] text-amber-800 font-medium bg-amber-100 px-2 py-0.5 rounded-full">
                  First-Party Signals
                </span>
              </div>
              <p className="text-xs text-amber-950 font-medium">
                &ldquo;Add something only Knotiq knows — knot count, wool origin, workshop photo, client project.&rdquo;
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleInsertPrompt("knot-density")}
                  className="px-2.5 py-1 rounded bg-white border border-amber-300 text-amber-900 hover:bg-amber-100/80 transition-colors shadow-2xs font-medium"
                >
                  + Knot Count &amp; KPSI
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertPrompt("wool-origin")}
                  className="px-2.5 py-1 rounded bg-white border border-amber-300 text-amber-900 hover:bg-amber-100/80 transition-colors shadow-2xs font-medium"
                >
                  + Wool &amp; Fiber Origin
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertPrompt("workshop-context")}
                  className="px-2.5 py-1 rounded bg-white border border-amber-300 text-amber-900 hover:bg-amber-100/80 transition-colors shadow-2xs font-medium"
                >
                  + Workshop &amp; Loom Context
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertPrompt("client-project")}
                  className="px-2.5 py-1 rounded bg-white border border-amber-300 text-amber-900 hover:bg-amber-100/80 transition-colors shadow-2xs font-medium"
                >
                  + Architectural Project Note
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Label className="text-xs uppercase tracking-wider text-stone-500 font-semibold">
                  Article Narrative &amp; Craft Blocks
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsTemplateDialogOpen(true)}
                  className="h-7 text-xs border-amber-300 text-amber-900 bg-amber-50/50 hover:bg-amber-100"
                >
                  <FileText className="w-3.5 h-3.5 mr-1 text-amber-700" />
                  Templates
                </Button>
              </div>
              <span className="text-xs text-stone-500">
                {analysis.words} words • ~{analysis.readingTime} min read
              </span>
            </div>
            <BlogEditor
              content={content}
              onChange={setContent}
              onSearchProducts={searchProductItems}
            />
          </div>

                    {/* Quick Answer (Answer-First Executive Summary for AI & Search Snippets) */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-base font-semibold text-stone-900">
                    Quick Answer (Answer-First Executive Summary)
                  </h3>
                  {selectedTemplateId && (selectedTemplateId === "guide" || selectedTemplateId === "question-guide") && (
                    <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-800 border-amber-300">
                      Required for Guide
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  Direct 40–60 word answer to the primary user query. Rendered at the top of the post and extracted by AI search models.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className={`font-mono font-medium px-2 py-0.5 rounded-md ${
                  countWords(quickAnswer) >= 40 && countWords(quickAnswer) <= 60
                    ? "bg-emerald-100 text-emerald-800 font-bold"
                    : countWords(quickAnswer) > 0
                    ? "bg-amber-100 text-amber-800"
                    : "bg-stone-100 text-stone-500"
                }`}>
                  {countWords(quickAnswer)} words ({quickAnswer.length} chars)
                </span>
                <span className="text-stone-400 text-[11px] hidden sm:inline">
                  (Goal: 40–60 words)
                </span>
              </div>
            </div>

            <Textarea
              rows={3}
              placeholder="Provide a direct, authoritative 40–60 word answer resolving the primary question before expanding into historical or technical nuance..."
              value={quickAnswer}
              onChange={(e) => setQuickAnswer(e.target.value)}
              className="text-xs leading-relaxed"
            />
            {selectedTemplateId && (selectedTemplateId === "guide" || selectedTemplateId === "question-guide") && !quickAnswer.trim() && (
              <p className="text-[11px] text-amber-600 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                Guide templates require an answer-first Quick Answer before publishing.
              </p>
            )}
          </div>

          {/* Key Takeaways Builder */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
              <div>
                <h3 className="font-serif text-base font-semibold text-stone-900">
                  Key Takeaways (Executive Summary)
                </h3>
                <p className="text-xs text-stone-500">
                  Add 3 to 5 core bullet insights. Highly recommended for AI / LLM extractors and quick skim readability.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setKeyTakeaways([...keyTakeaways, ""])}
                className="text-xs h-8"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Point
              </Button>
            </div>

            <div className="space-y-2.5">
              {keyTakeaways.map((takeaway, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#8a5a2b] w-5 text-right">{index + 1}.</span>
                  <Input
                    placeholder="e.g. 300+ KPSI hand-knotted wool rugs last generations with routine vacuuming."
                    value={takeaway}
                    onChange={(e) => {
                      const updated = [...keyTakeaways];
                      updated[index] = e.target.value;
                      setKeyTakeaways(updated);
                    }}
                    className="text-xs flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setKeyTakeaways(keyTakeaways.filter((_, i) => i !== index))}
                    className="h-8 w-8 p-0 text-stone-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
              {keyTakeaways.length === 0 && (
                <p className="text-xs text-stone-400 italic text-center py-3">
                  No takeaways added yet. Click &quot;Add Point&quot; to highlight key craft conclusions.
                </p>
              )}
            </div>
          </div>

          {/* FAQ Accordion Builder (Structured Schema & SEO Rich Snippets) */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 mb-4">
              <div>
                <h3 className="font-serif text-base font-semibold text-stone-900">
                  Frequently Asked Questions (FAQPage Schema)
                </h3>
                <p className="text-xs text-stone-500">
                  Powers rich snippets in Google SERP results and automated conversational answer summaries.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFaq([...faq, { q: "", a: "" }])}
                className="text-xs h-8"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add FAQ
              </Button>
            </div>

            <div className="space-y-4">
              {faq.map((item, index) => (
                <div
                  key={index}
                  className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/50 space-y-2 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8a5a2b]">
                      Question #{index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setFaq(faq.filter((_, i) => i !== index))}
                      className="h-6 w-6 p-0 text-stone-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <Input
                    placeholder="e.g. How do I choose between Hand-Knotted and Hand-Tufted rugs?"
                    value={item.q}
                    onChange={(e) => {
                      const updated = [...faq];
                      updated[index].q = e.target.value;
                      setFaq(updated);
                    }}
                    className="text-xs font-medium"
                  />
                  <Textarea
                    placeholder="Clear, authoritative answer directly addressing the query..."
                    rows={2}
                    value={item.a}
                    onChange={(e) => {
                      const updated = [...faq];
                      updated[index].a = e.target.value;
                      setFaq(updated);
                    }}
                    className="text-xs"
                  />
                </div>
              ))}
              {faq.length === 0 && (
                <p className="text-xs text-stone-400 italic text-center py-3">
                  No FAQs added yet. Add at least 2 questions to unlock the FAQ rich snippet schema.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Publishing, SEO, & Commerce Controls (4 cols)*/}
        {/* ========================================================= */}
        <div className="lg:col-span-4 space-y-6">
          {/* 1. Publishing & Status Card */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="font-serif text-sm font-semibold text-stone-900 border-b border-stone-100 pb-2">
              Publication Settings
            </h3>

            {/* Status Select */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-stone-700">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="IN_REVIEW">In Review</SelectItem>
                  <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                  <SelectItem value="PUBLISHED">Published</SelectItem>
                  <SelectItem value="ARCHIVED">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Scheduled Date Picker */}
            {status === "SCHEDULED" && (
              <div className="space-y-1.5 p-3 rounded-lg bg-blue-50/70 border border-blue-200 text-xs">
                <Label htmlFor="schedDate" className="font-semibold text-blue-900 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  Scheduled Release Date &amp; Time
                </Label>
                <Input
                  id="schedDate"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="text-xs bg-white"
                />
                <p className="text-[11px] text-blue-700 leading-tight">
                  The article will remain hidden (404) until released by the cron scheduler on or after this timestamp.
                </p>
              </div>
            )}

            {/* Author Picker */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-stone-700">Author (E-E-A-T)</Label>
              <Select value={authorId} onValueChange={setAuthorId}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Select Author" />
                </SelectTrigger>
                <SelectContent>
                  {authors.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name} {a.role ? `(${a.role})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Category Picker */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-stone-700">Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tags Selection */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-stone-700">Tags</Label>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 rounded-lg border border-stone-200">
                {tags.map((t) => {
                  const isSelected = selectedTagIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSelectedTagIds(selectedTagIds.filter((id) => id !== t.id));
                        } else {
                          setSelectedTagIds([...selectedTagIds, t.id]);
                        }
                      }}
                      className={`text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                        isSelected
                          ? "bg-[#8a5a2b] text-white border-[#8a5a2b]"
                          : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
                      }`}
                    >
                      #{t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Cover Image & Alt Text Card */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-3.5">
            <h3 className="font-serif text-sm font-semibold text-stone-900 border-b border-stone-100 pb-2">
              Featured Cover Image
            </h3>

            {coverImage ? (
              <div className="relative aspect-16/9 rounded-lg overflow-hidden border border-stone-200 bg-stone-100">
                <Image src={coverImage} alt={coverImageAlt || "Cover"} fill className="object-cover" />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => setCoverImage("")}
                  className="absolute top-2 right-2 h-7 w-7 p-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="coverUrl" className="text-xs text-stone-600">
                  Image URL (Cloudinary or Web)
                </Label>
                <Input
                  id="coverUrl"
                  placeholder="https://res.cloudinary.com/..."
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="text-xs"
                />
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="coverAlt" className="text-xs text-stone-700 font-medium">
                Cover Image Alt Text * (Mandatory for SEO)
              </Label>
              <Input
                id="coverAlt"
                placeholder="e.g. Master weaver artisan crafting hand-knotted wool carpet"
                value={coverImageAlt}
                onChange={(e) => setCoverImageAlt(e.target.value)}
                className={`text-xs ${!coverImageAlt.trim() && coverImage ? "border-amber-400 bg-amber-50/30" : ""}`}
              />
            </div>
          </div>

          {/* 3. SEO & GEO Analysis Engine Panel */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="font-serif text-sm font-semibold text-stone-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                SEO &amp; GEO Score
              </h3>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  analysis.score >= 80
                    ? "bg-emerald-100 text-emerald-800"
                    : analysis.score >= 50
                    ? "bg-amber-100 text-amber-800"
                    : "bg-stone-100 text-stone-600"
                }`}
              >
                {analysis.score} / 100
              </span>
            </div>

            {/* Focus Keyword */}
            <div className="space-y-1.5">
              <Label htmlFor="focusKw" className="text-xs font-medium text-stone-700">
                Primary Focus Keyword
              </Label>
              <Input
                id="focusKw"
                placeholder="e.g. hand knotted rugs"
                value={focusKeyword}
                onChange={(e) => setFocusKeyword(e.target.value)}
                className="text-xs"
              />
            </div>

            {/* Live SERP Preview */}
            <div className="pt-2 border-t border-stone-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Google SERP Snippet
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSerpDevice("desktop")}
                    className={`p-1 rounded ${serpDevice === "desktop" ? "bg-stone-200 text-stone-900" : "text-stone-400"}`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSerpDevice("mobile")}
                    className={`p-1 rounded ${serpDevice === "mobile" ? "bg-stone-200 text-stone-900" : "text-stone-400"}`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Snippet Card */}
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg text-left font-sans">
                <div className="text-[11px] text-stone-500 truncate mb-1">
                  https://www.knotiqrugs.com › blog › {slug || "article-slug"}
                </div>
                <div className="text-sm font-medium text-[#1a0dab] dark:text-[#8ab4f8] hover:underline line-clamp-1 cursor-pointer">
                  {metaTitle || title || "Article Headline - Knotiq Journal"}
                </div>
                <p className="text-xs text-[#4d5156] line-clamp-2 mt-1 leading-relaxed">
                  {metaDesc || excerpt || "Insights on handcrafted luxury rugs, weaving traditions, and mindful interior living from Knotiq Rugs atelier."}
                </p>
              </div>
            </div>

            {/* Meta Title & Meta Desc with Guidance Counters */}
            <div className="space-y-3 pt-2">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <Label htmlFor="metaT">Meta Title (Search)</Label>
                  <span className={metaTitle.length > 60 ? "text-amber-600" : "text-stone-400"}>
                    {metaTitle.length} / 60 chars
                  </span>
                </div>
                <Input
                  id="metaT"
                  placeholder={title ? `${title} | Knotiq Journal` : "Custom search title"}
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <Label htmlFor="metaD">Meta Description (Search)</Label>
                  <span className={metaDesc.length > 160 ? "text-amber-600" : "text-stone-400"}>
                    {metaDesc.length} / 155 chars
                  </span>
                </div>
                <Textarea
                  id="metaD"
                  rows={2}
                  placeholder="Compelling synopsis to maximize click-through rate from search engines..."
                  value={metaDesc}
                  onChange={(e) => setMetaDesc(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <Label htmlFor="reviewerInput" className="text-xs text-stone-700 font-medium">
                  Expert Reviewer / Fact-Checker (Optional)
                </Label>
                <Input
                  id="reviewerInput"
                  placeholder="e.g. Master Artisan Alok Kumar, Knotiq Conservator"
                  value={reviewer}
                  onChange={(e) => setReviewer(e.target.value)}
                  className="text-xs mt-1"
                />
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Displays verified &quot;Reviewed by&quot; badge in the article header and schema.
                </p>
              </div>

              {/* Noindex Switch */}
              <div className="flex items-center justify-between pt-2">
                <div className="space-y-0.5">
                  <Label className="text-xs text-stone-700">Search Engine Indexing</Label>
                  <p className="text-[11px] text-stone-500">Enable to block crawlers (noindex)</p>
                </div>
                <Switch checked={noindex} onCheckedChange={setNoindex} />
              </div>
            </div>

            {/* Checklist items */}
            <div className="pt-2 border-t border-stone-100 space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
                Content &amp; GEO Optimization Checklist
              </span>
              {analysis.criteria.map((item) => (
                <div key={item.id} className="flex items-center gap-2 text-xs">
                  {item.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-stone-300 shrink-0" />
                  )}
                  <span className={item.passed ? "text-stone-800" : "text-stone-500"}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Internal Link Suggester Drawer */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-3">
            <h3 className="font-serif text-sm font-semibold text-stone-900 border-b border-stone-100 pb-2 flex items-center justify-between">
              <span>Internal Link Suggester</span>
              <Globe className="w-4 h-4 text-stone-400" />
            </h3>
            <p className="text-xs text-stone-500">
              Search live products, collections, categories, and past articles to copy internal links into your text.
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="Search catalog links..."
                value={internalQuery}
                onChange={(e) => setInternalQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleInternalSearch()}
                className="text-xs"
              />
              <Button
                type="button"
                size="sm"
                onClick={handleInternalSearch}
                disabled={isSearchingInternal}
                className="text-xs"
              >
                Find
              </Button>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-2 pt-1 divide-y divide-stone-100">
              {internalResults.map((r, i) => (
                <div key={i} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
                  <div className="truncate pr-2">
                    <p className="font-medium text-stone-900 truncate">{r.title}</p>
                    <p className="text-[10px] text-stone-400">{r.subtitle} • {r.url}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopyLink(r.url)}
                    className="h-7 text-[11px] text-[#8a5a2b]"
                  >
                    {copiedUrl === r.url ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Related Products & Collections Picker (Bottom CTA Showcase) */}
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-3">
            <h3 className="font-serif text-sm font-semibold text-stone-900 border-b border-stone-100 pb-2">
              Contextual Rug Showcase (CTA)
            </h3>
            <p className="text-xs text-stone-500">
              Selected rugs appear automatically at the bottom of the article for readers looking to acquire pieces.
            </p>

            <div className="space-y-2">
              <Label className="text-xs text-stone-700">Select Rugs ({relatedProductIds.length} chosen)</Label>
              <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 rounded-lg border border-stone-200">
                {availableProducts.slice(0, 30).map((p) => {
                  const isChecked = relatedProductIds.includes(p.id);
                  return (
                    <label
                      key={p.id}
                      className="flex items-center gap-2 text-xs p-1 rounded hover:bg-stone-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          if (isChecked) {
                            setRelatedProductIds(relatedProductIds.filter((id) => id !== p.id));
                          } else {
                            setRelatedProductIds([...relatedProductIds, p.id]);
                          }
                        }}
                        className="rounded border-stone-300 text-[#8a5a2b] focus:ring-[#8a5a2b]"
                      />
                      <span className="truncate">{p.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Revision History Modal */}
      <Dialog open={isRevisionsOpen} onOpenChange={setIsRevisionsOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Revision History &amp; Audit Trail</DialogTitle>
            <DialogDescription>
              Saved drafts and snapshots recorded on each manual save. You can preview and restore any previous version.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-96 overflow-y-auto divide-y divide-stone-200 py-2">
            {revisions.map((rev) => (
              <div key={rev.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-stone-900">{rev.title}</div>
                  <div className="text-stone-500">
                    Saved by {rev.savedBy || "Admin"} • {new Date(rev.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedRevision(rev)}
                    className="h-8 text-xs"
                  >
                    Preview
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleRestoreRevision(rev.id)}
                    className="h-8 text-xs bg-stone-900 text-white hover:bg-stone-800"
                  >
                    Restore
                  </Button>
                </div>
              </div>
            ))}
            {revisions.length === 0 && (
              <p className="text-xs text-stone-500 text-center py-6">No revisions recorded yet.</p>
            )}
          </div>

          {/* Revision Preview sub-dialog */}
          {selectedRevision && (
            <div className="mt-4 p-4 rounded-xl border border-stone-200 bg-stone-50 max-h-60 overflow-y-auto text-xs space-y-2">
              <div className="font-semibold text-stone-900">Preview: {selectedRevision.title}</div>
              <div
                className="prose prose-sm max-w-none text-stone-700"
                dangerouslySetInnerHTML={{ __html: selectedRevision.content }}
              />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsRevisionsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quotable Content Templates Dialog */}
      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg font-semibold text-stone-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Quotable Content &amp; GEO Templates
            </DialogTitle>
            <DialogDescription className="text-xs text-stone-500">
              Select an editorial framework designed for direct answers, question-led headings, comparison matrices, and citations.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3">
            {Object.values(BLOG_TEMPLATES).map((tmpl) => (
              <div
                key={tmpl.id}
                className="p-4 rounded-xl border border-stone-200 hover:border-amber-400 hover:bg-amber-50/30 transition-all cursor-pointer flex flex-col justify-between space-y-2 group"
                onClick={() => handleApplyTemplate(tmpl)}
              >
                <div>
                  <div className="font-serif font-semibold text-stone-900 group-hover:text-amber-900 flex items-center justify-between text-sm">
                    {tmpl.name}
                    <Badge variant="outline" className="text-[10px] uppercase font-normal">
                      {tmpl.id}
                    </Badge>
                  </div>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">{tmpl.description}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full text-xs h-8 group-hover:bg-amber-600 group-hover:text-white transition-colors"
                >
                  Use Template
                </Button>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsTemplateDialogOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
