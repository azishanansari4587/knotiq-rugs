"use client";

import React, { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Share2,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Send,
  HelpCircle,
  Bookmark,
  Plus,
  Trash2,
  FileText,
  Mail,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";

import {
  getDistributionPostData,
  updateDistributionLog,
  saveQuoraQuestions,
  QuoraQuestionItem,
} from "@/actions/admin-distribution";

interface PostSummary {
  id: string;
  title: string;
  slug: string;
  status: string;
  publishedAt: Date | string | null;
  category?: { name: string } | null;
  distributions: Array<{
    id: string;
    platform: string;
    status: "DRAFTED" | "POSTED" | "SKIPPED";
    url?: string | null;
    postedAt?: Date | string | null;
    clicks: number;
    notes?: string | null;
  }>;
}

interface DistributionClientProps {
  posts: PostSummary[];
}

export default function DistributionClient({ posts }: DistributionClientProps) {
  const [selectedPostId, setSelectedPostId] = useState<string>(posts[0]?.id || "");
  const [activePlatform, setActivePlatform] = useState<string>("reddit");
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Active post detailed distribution data
  const [data, setData] = useState<any>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quora specific
  const [includeQuoraLink, setIncludeQuoraLink] = useState(false);
  const [quoraQuestions, setQuoraQuestions] = useState<QuoraQuestionItem[]>([]);
  const [newQuoraUrl, setNewQuoraUrl] = useState("");

  // Platform log editing states
  const [logStatus, setLogStatus] = useState<"DRAFTED" | "POSTED" | "SKIPPED">("DRAFTED");
  const [logUrl, setLogUrl] = useState("");
  const [logNotes, setLogNotes] = useState("");

  // Repurpose modal
  const [isRepurposeOpen, setIsRepurposeOpen] = useState(false);

  // Reddit checklist
  const [redditChecks, setRedditChecks] = useState<Record<number, boolean>>({});

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Load post details when selection changes
  useEffect(() => {
    if (!selectedPostId) return;
    setIsLoading(true);
    getDistributionPostData(selectedPostId)
      .then((res) => {
        setData(res);
        setQuoraQuestions(res.quoraQuestions || []);
      })
      .catch((err) => {
        toast.error("Failed to load distribution data.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [selectedPostId]);

  // Sync log fields whenever platform or post data changes
  useEffect(() => {
    if (!data) return;
    const existing = data.distributions?.find(
      (d: any) => d.platform.toLowerCase() === activePlatform.toLowerCase()
    );
    setLogStatus(existing?.status || "DRAFTED");
    setLogUrl(existing?.url || "");
    setLogNotes(existing?.notes || "");
  }, [activePlatform, data]);

  const handleSaveLog = () => {
    if (!selectedPostId) return;
    startTransition(async () => {
      try {
        await updateDistributionLog({
          postId: selectedPostId,
          platform: activePlatform,
          status: logStatus,
          url: logUrl.trim() || null,
          notes: logNotes.trim() || null,
        });
        toast.success(`Updated ${activePlatform.toUpperCase()} distribution status!`);
        // Refresh local state
        const refreshed = await getDistributionPostData(selectedPostId);
        setData(refreshed);
      } catch (err: any) {
        toast.error(err.message || "Failed to update log.");
      }
    });
  };

  const handleAddQuoraQuestion = () => {
    if (!newQuoraUrl.trim()) return;
    const item: QuoraQuestionItem = {
      id: Math.random().toString(36).slice(2, 9),
      url: newQuoraUrl.trim(),
      status: "TODO",
      createdAt: new Date().toISOString(),
    };
    const updated = [...quoraQuestions, item];
    setQuoraQuestions(updated);
    setNewQuoraUrl("");
    saveQuoraQuestions(selectedPostId, updated).then(() => {
      toast.success("Added Quora question tracker!");
    });
  };

  const handleUpdateQuoraStatus = (id: string, newStatus: "TODO" | "ANSWERED", answerUrl?: string) => {
    const updated = quoraQuestions.map((q) =>
      q.id === id ? { ...q, status: newStatus, answerUrl: answerUrl !== undefined ? answerUrl : q.answerUrl } : q
    );
    setQuoraQuestions(updated);
    saveQuoraQuestions(selectedPostId, updated).then(() => {
      toast.success("Updated Quora question status!");
    });
  };

  const handleDeleteQuoraQuestion = (id: string) => {
    const updated = quoraQuestions.filter((q) => q.id !== id);
    setQuoraQuestions(updated);
    saveQuoraQuestions(selectedPostId, updated).then(() => {
      toast.success("Removed Quora question.");
    });
  };

  const activePost = posts.find((p) => p.id === selectedPostId);

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-serif font-semibold text-stone-900">
              Distribution &amp; Syndication Hub
            </h1>
            <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-800 border-emerald-300">
              Rule-Respecting
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Assisted, rule-respecting distribution across Reddit, Quora, Medium, LinkedIn, and social channels with automated UTM tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {data?.repurposed && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsRepurposeOpen(true)}
              className="h-9 text-xs border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
              Repurpose Asset Engine
            </Button>
          )}

          {activePost && (
            <Link href={`/blog/${activePost.slug}`} target="_blank">
              <Button variant="outline" size="sm" className="h-9 text-xs">
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                View Post Live
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Article Selector Strip */}
      <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex-1 w-full md:w-auto">
          <Label className="text-xs text-stone-500 font-medium mb-1 block">
            Select Journal Article to Distribute:
          </Label>
          <Select value={selectedPostId} onValueChange={setSelectedPostId}>
            <SelectTrigger className="text-xs font-medium text-stone-900 w-full md:max-w-xl">
              <SelectValue placeholder="Choose an article..." />
            </SelectTrigger>
            <SelectContent>
              {posts.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.title} (/blog/{p.slug})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {activePost && (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-stone-500">Syndication Coverage:</span>
            <div className="flex items-center gap-1">
              {["reddit", "quora", "medium", "linkedin", "pinterest"].map((plat) => {
                const dist = activePost.distributions?.find(
                  (d) => d.platform.toLowerCase() === plat
                );
                return (
                  <span
                    key={plat}
                    title={`${plat.toUpperCase()}: ${dist?.status || "NOT STARTED"}`}
                    className={`w-2.5 h-2.5 rounded-full ${
                      dist?.status === "POSTED"
                        ? "bg-emerald-500"
                        : dist?.status === "SKIPPED"
                        ? "bg-stone-300"
                        : "bg-amber-400"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ========================================================= */}
        {/* LEFT COLUMN: Channels & Draft Studio (8 cols)             */}
        {/* ========================================================= */}
        <div className="lg:col-span-8 space-y-6">
          {/* Channel Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-stone-200 text-xs">
            {[
              { id: "reddit", label: "Reddit", badge: "Community" },
              { id: "quora", label: "Quora", badge: "Q&A" },
              { id: "medium", label: "Medium", badge: "Canonical" },
              { id: "linkedin", label: "LinkedIn", badge: "B2B" },
              { id: "pinterest", label: "Pinterest", badge: "Visual" },
              { id: "threads", label: "X / Threads", badge: "Short" },
              { id: "instagram", label: "Instagram", badge: "Caption" },
              { id: "newsletter", label: "Newsletter", badge: "Email" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePlatform(tab.id)}
                className={`px-3 py-2 rounded-lg font-medium transition-all shrink-0 flex items-center gap-1.5 ${
                  activePlatform === tab.id
                    ? "bg-[#8a5a2b] text-white shadow-xs"
                    : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    activePlatform === tab.id ? "bg-white/20 text-white" : "bg-stone-100 text-stone-500"
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="min-h-[400px] border border-stone-200 rounded-xl bg-white flex items-center justify-center text-sm text-stone-500">
              <RefreshCw className="w-5 h-5 animate-spin mr-2 text-[#8a5a2b]" />
              Generating assisted channel drafts...
            </div>
          ) : data ? (
            <div className="space-y-6">
              {/* 1. REDDIT STUDIO */}
              {activePlatform === "reddit" && (
                <div className="space-y-5">
                  {/* Anti-spam & Disclosure Warning */}
                  <div className="p-4 rounded-xl border border-orange-200 bg-orange-50/70 text-xs text-orange-950 space-y-2">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="flex items-center gap-1.5 text-orange-900">
                        <AlertTriangle className="w-4 h-4 text-orange-600" />
                        Reddit Rules &amp; Anti-Spam Guidance
                      </span>
                      <span className="text-[11px] text-orange-700">Participate Genuinely</span>
                    </div>
                    <p className="leading-relaxed">
                      Reddit moderation teams strictly penalize blind link dumping and deceptive promotion. Always be honest, provide educational answers in text form, and disclose your affiliation with Knotiq directly in the post.
                    </p>
                    <div className="pt-2 border-t border-orange-200/80 space-y-1.5">
                      <span className="font-semibold text-orange-900 text-[11px] uppercase tracking-wider block mb-1">
                        Pre-Submission Checklist:
                      </span>
                      {data.drafts.reddit.checklist.map((item: string, idx: number) => (
                        <label key={idx} className="flex items-start gap-2 cursor-pointer text-xs">
                          <input
                            type="checkbox"
                            checked={!!redditChecks[idx]}
                            onChange={(e) => setRedditChecks({ ...redditChecks, [idx]: e.target.checked })}
                            className="mt-0.5 rounded border-orange-300 text-orange-600 focus:ring-orange-500"
                          />
                          <span className={redditChecks[idx] ? "line-through text-orange-700" : "text-orange-900"}>
                            {item}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Suggested Subreddits */}
                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-3">
                    <h3 className="font-serif text-sm font-semibold text-stone-900">
                      Suggested Subreddits to Review:
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {data.drafts.reddit.suggestedSubreddits.map((sub: any) => (
                        <div key={sub.name} className="p-2.5 rounded-lg border border-stone-200 bg-stone-50">
                          <div className="font-semibold text-stone-900 flex items-center justify-between">
                            <span>{sub.name}</span>
                            <a
                              href={`https://reddit.com/${sub.name}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-stone-400 hover:text-orange-600"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                          <p className="text-[11px] text-stone-500 mt-0.5">{sub.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Post Title */}
                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Suggested Reddit Post Title
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(data.drafts.reddit.suggestedTitle, "reddit-title")}
                        className="h-7 text-xs"
                      >
                        {copiedKey === "reddit-title" ? (
                          <>
                            <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-1" /> Copy Title
                          </>
                        )}
                      </Button>
                    </div>
                    <Input readOnly value={data.drafts.reddit.suggestedTitle} className="text-xs font-medium" />
                  </div>

                  {/* Post Body */}
                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Educational Discussion Body (Includes Disclosure &amp; UTM Link)
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(data.drafts.reddit.body, "reddit-body")}
                        className="h-7 text-xs"
                      >
                        {copiedKey === "reddit-body" ? (
                          <>
                            <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-1" /> Copy Body
                          </>
                        )}
                      </Button>
                    </div>
                    <Textarea
                      rows={12}
                      defaultValue={data.drafts.reddit.body}
                      className="font-mono text-xs leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* 2. QUORA STUDIO */}
              {activePlatform === "quora" && (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70 text-xs text-amber-950 space-y-2">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="flex items-center gap-1.5 text-amber-900">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Quora Moderation Note
                      </span>
                      <span className="text-[11px] text-amber-700">Self-Contained Content</span>
                    </div>
                    <p className="leading-relaxed">{data.drafts.quora.warning}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-amber-200/80">
                      <span className="text-xs font-medium text-amber-900">
                        Include optional source link in draft:
                      </span>
                      <Switch
                        checked={includeQuoraLink}
                        onCheckedChange={(checked) => setIncludeQuoraLink(checked)}
                      />
                    </div>
                  </div>

                  {/* Answer Draft */}
                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Quora Direct-Answer Draft
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const text = includeQuoraLink
                            ? `${data.drafts.quora.body}\n\n---\n*Reference & Disclosure: I am with Knotiq Rugs, an Indian artisan atelier. Sizing tables and loom specs available here: ${data.drafts.quora.utmUrl}*`
                            : data.drafts.quora.body;
                          handleCopy(text, "quora-answer");
                        }}
                        className="h-7 text-xs"
                      >
                        {copiedKey === "quora-answer" ? (
                          <>
                            <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-1" /> Copy Answer
                          </>
                        )}
                      </Button>
                    </div>
                    <Textarea
                      rows={10}
                      value={
                        includeQuoraLink
                          ? `${data.drafts.quora.body}\n\n---\n*Reference & Disclosure: I am with Knotiq Rugs, an Indian artisan atelier. Sizing tables and loom specs available here: ${data.drafts.quora.utmUrl}*`
                          : data.drafts.quora.body
                      }
                      readOnly
                      className="text-xs leading-relaxed"
                    />
                  </div>

                  {/* Quora Questions To Answer Tracker */}
                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-3">
                    <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                      <h3 className="font-serif text-sm font-semibold text-stone-900">
                        Track Quora Questions to Answer:
                      </h3>
                      <span className="text-xs text-stone-400">
                        {quoraQuestions.filter((q) => q.status === "ANSWERED").length} / {quoraQuestions.length} answered
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Input
                        placeholder="Paste Quora question URL (e.g. https://www.quora.com/What-is-the-best-wool-for-rugs)"
                        value={newQuoraUrl}
                        onChange={(e) => setNewQuoraUrl(e.target.value)}
                        className="text-xs flex-1"
                      />
                      <Button type="button" size="sm" onClick={handleAddQuoraQuestion} className="h-8 text-xs">
                        <Plus className="w-3.5 h-3.5 mr-1" /> Add Question
                      </Button>
                    </div>

                    <div className="space-y-2 pt-2">
                      {quoraQuestions.map((q) => (
                        <div
                          key={q.id}
                          className="p-3 rounded-lg border border-stone-200 bg-stone-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex-1 min-w-0">
                            <a
                              href={q.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-stone-900 hover:text-red-700 block truncate"
                            >
                              {q.url}
                            </a>
                            {q.answerUrl && (
                              <a
                                href={q.answerUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-emerald-700 hover:underline block truncate mt-0.5"
                              >
                                Answer: {q.answerUrl}
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <Select
                              value={q.status}
                              onValueChange={(val: any) => handleUpdateQuoraStatus(q.id, val)}
                            >
                              <SelectTrigger className="h-7 text-[11px] w-24">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="TODO">To Answer</SelectItem>
                                <SelectItem value="ANSWERED">Answered</SelectItem>
                              </SelectContent>
                            </Select>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteQuoraQuestion(q.id)}
                              className="h-7 w-7 p-0 text-stone-400 hover:text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}

                      {quoraQuestions.length === 0 && (
                        <p className="text-xs text-stone-400 text-center py-4">
                          No Quora questions tracked yet. Find questions related to this topic on Quora and add them above.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 3. MEDIUM STUDIO */}
              {activePlatform === "medium" && (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 text-xs text-stone-800 space-y-2">
                    <span className="font-semibold text-stone-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Canonical Syndication Rules (SEO Safe)
                    </span>
                    <ul className="space-y-1 text-stone-600 list-disc list-inside">
                      {data.drafts.medium.guidance.map((g: string, i: number) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Distinct Medium Introduction Note
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(data.drafts.medium.distinctIntro, "medium-intro")}
                        className="h-7 text-xs"
                      >
                        {copiedKey === "medium-intro" ? (
                          <>
                            <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-1" /> Copy Intro
                          </>
                        )}
                      </Button>
                    </div>
                    <Textarea readOnly rows={4} value={data.drafts.medium.distinctIntro} className="text-xs font-mono" />
                  </div>

                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Canonical URL to Enter in Medium Advanced Settings
                    </Label>
                    <div className="flex gap-2">
                      <Input readOnly value={data.drafts.medium.originalUrl} className="text-xs font-mono flex-1" />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(data.drafts.medium.originalUrl, "medium-canonical")}
                        className="h-8 text-xs"
                      >
                        {copiedKey === "medium-canonical" ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. LINKEDIN STUDIO */}
              {activePlatform === "linkedin" && (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/70 text-xs text-blue-950 space-y-1.5">
                    <span className="font-semibold text-blue-900 flex items-center gap-1.5">
                      <Bookmark className="w-4 h-4 text-blue-600" />
                      LinkedIn B2B &amp; Trade Architecture Positioning
                    </span>
                    <p className="leading-relaxed">{data.drafts.linkedin.guidance}</p>
                  </div>

                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        LinkedIn Thought-Leadership Post (With UTM Link)
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(data.drafts.linkedin.body, "linkedin-body")}
                        className="h-7 text-xs"
                      >
                        {copiedKey === "linkedin-body" ? (
                          <>
                            <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-1" /> Copy Post
                          </>
                        )}
                      </Button>
                    </div>
                    <Textarea rows={12} defaultValue={data.drafts.linkedin.body} className="text-xs leading-relaxed" />
                  </div>
                </div>
              )}

              {/* 5. PINTEREST STUDIO */}
              {activePlatform === "pinterest" && (
                <div className="space-y-5">
                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                          Pin Title (Max 100 chars)
                        </Label>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(data.drafts.pinterest.pinTitle, "pin-title")}
                          className="h-6 text-xs"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                      <Input readOnly value={data.drafts.pinterest.pinTitle} className="text-xs" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                          Rich Pin Description (SEO Keywords)
                        </Label>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(data.drafts.pinterest.pinDescription, "pin-desc")}
                          className="h-6 text-xs"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                      <Textarea rows={4} readOnly value={data.drafts.pinterest.pinDescription} className="text-xs" />
                    </div>

                    <div>
                      <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1 block">
                        Suggested Boards:
                      </Label>
                      <div className="flex flex-wrap gap-1.5">
                        {data.drafts.pinterest.suggestedBoards.map((b: string) => (
                          <Badge key={b} variant="outline" className="text-[11px] font-normal">
                            {b}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                          Destination UTM URL:
                        </Label>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(data.drafts.pinterest.destinationUrl, "pin-dest")}
                          className="h-6 text-xs"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                      <Input readOnly value={data.drafts.pinterest.destinationUrl} className="text-xs font-mono" />
                    </div>
                  </div>
                </div>
              )}

              {/* 6. THREADS / X STUDIO */}
              {activePlatform === "threads" && (
                <div className="space-y-4">
                  {data.drafts.threads.threadPosts.map((postText: string, i: number) => (
                    <div key={i} className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase text-stone-500">
                          Post {i + 1} of {data.drafts.threads.threadPosts.length}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(postText, `thread-${i}`)}
                          className="h-7 text-xs"
                        >
                          {copiedKey === `thread-${i}` ? (
                            <>
                              <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 mr-1" /> Copy
                            </>
                          )}
                        </Button>
                      </div>
                      <Textarea rows={3} readOnly value={postText} className="text-xs" />
                    </div>
                  ))}
                </div>
              )}

              {/* 7. INSTAGRAM / FACEBOOK STUDIO */}
              {activePlatform === "instagram" && (
                <div className="space-y-4">
                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Visual Caption (With Hashtags &amp; Bio Cue)
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(data.drafts.instagram.caption, "insta-caption")}
                        className="h-7 text-xs"
                      >
                        {copiedKey === "insta-caption" ? (
                          <>
                            <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-1" /> Copy Caption
                          </>
                        )}
                      </Button>
                    </div>
                    <Textarea rows={8} defaultValue={data.drafts.instagram.caption} className="text-xs leading-relaxed" />
                  </div>
                </div>
              )}

              {/* 8. NEWSLETTER STUDIO */}
              {activePlatform === "newsletter" && (
                <div className="space-y-5">
                  <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-3">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Subject Line Options
                    </Label>
                    <div className="space-y-2">
                      {data.drafts.newsletter.subjectOptions.map((sub: string, i: number) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-lg border border-stone-200 bg-stone-50 text-xs">
                          <span className="font-medium text-stone-900">{sub}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopy(sub, `sub-${i}`)}
                            className="h-6 text-xs"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-1">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                          Email Body &amp; Link
                        </Label>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(data.drafts.newsletter.body, "email-body")}
                          className="h-7 text-xs"
                        >
                          {copiedKey === "email-body" ? (
                            <>
                              <Check className="w-3 h-3 mr-1 text-emerald-600" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 mr-1" /> Copy Body
                            </>
                          )}
                        </Button>
                      </div>
                      <Textarea rows={10} defaultValue={data.drafts.newsletter.body} className="text-xs leading-relaxed" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-stone-500 text-center py-10">No article selected.</p>
          )}
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Channel Tracking Log & Status (4 cols)     */}
        {/* ========================================================= */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="border-b border-stone-100 pb-2">
              <h3 className="font-serif text-sm font-semibold text-stone-900 uppercase tracking-wider">
                {activePlatform.toUpperCase()} Distribution Log
              </h3>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Track status and outbound URLs for this channel
              </p>
            </div>

            {/* Status Select */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-stone-700">Distribution Status</Label>
              <Select value={logStatus} onValueChange={(val: any) => setLogStatus(val)}>
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFTED">DRAFTED (Prepared)</SelectItem>
                  <SelectItem value="POSTED">POSTED (Live)</SelectItem>
                  <SelectItem value="SKIPPED">SKIPPED (Not Suitable)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Published URL */}
            <div className="space-y-1.5">
              <Label htmlFor="logUrlInput" className="text-xs font-medium text-stone-700">
                Live URL on Platform (Optional)
              </Label>
              <Input
                id="logUrlInput"
                placeholder={`https://${activePlatform}.com/...`}
                value={logUrl}
                onChange={(e) => setLogUrl(e.target.value)}
                className="text-xs"
              />
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="logNotesInput" className="text-xs font-medium text-stone-700">
                Internal Channel Notes
              </Label>
              <Textarea
                id="logNotesInput"
                rows={3}
                placeholder="e.g. Posted in r/InteriorDesign; 15 upvotes, answered questions regarding lanolin durability."
                value={logNotes}
                onChange={(e) => setLogNotes(e.target.value)}
                className="text-xs"
              />
            </div>

            <Button
              type="button"
              disabled={isPending}
              onClick={handleSaveLog}
              className="w-full text-xs h-9 bg-stone-900 hover:bg-stone-800 text-white"
            >
              {isPending ? "Saving..." : "Save Distribution Log"}
            </Button>
          </div>

          {/* Quick UTM Link Card */}
          {activePost && (
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 text-xs space-y-2">
              <span className="font-semibold text-stone-700 block">
                Channel Campaign Link:
              </span>
              <div className="p-2 rounded bg-white border border-stone-200 font-mono text-[11px] text-stone-600 break-all select-all">
                {`${process.env.NEXT_PUBLIC_SITE_URL || "https://knotiq.com"}/blog/${activePost.slug}?utm_source=${activePlatform}&utm_medium=social&utm_campaign=${activePost.slug}`}
              </div>
              <p className="text-[11px] text-stone-400">
                Canonical tag on Knotiq always points to the original article without UTM query parameters.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* REPURPOSE MODAL */}
      <Dialog open={isRepurposeOpen} onOpenChange={setIsRepurposeOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg font-semibold text-stone-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Content Repurposing Engine
            </DialogTitle>
            <DialogDescription className="text-xs text-stone-500">
              Assisted draft text adapted from this article. Review and edit to fit your tone before posting.
            </DialogDescription>
          </DialogHeader>

          {data?.repurposed && (
            <div className="space-y-6 py-3">
              {/* 1. 5 Bullet Takeaways */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-stone-200 pb-1.5">
                  <h4 className="font-semibold text-sm text-stone-900">5 Bullet Takeaways</h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleCopy(data.repurposed.bulletTakeaways.join("\n\n"), "repurpose-takeaways")
                    }
                    className="h-7 text-xs"
                  >
                    <Copy className="w-3 h-3 mr-1" /> Copy All
                  </Button>
                </div>
                <div className="space-y-1.5 text-xs text-stone-700 bg-stone-50 p-3 rounded-lg border border-stone-200">
                  {data.repurposed.bulletTakeaways.map((b: string, i: number) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="font-bold text-amber-800">{i + 1}.</span>
                      <p className="leading-relaxed">{b}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Pinterest Asset */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-stone-200 pb-1.5">
                  <h4 className="font-semibold text-sm text-stone-900">Pinterest Title &amp; Description</h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleCopy(
                        `Title: ${data.repurposed.pinterest.title}\n\nDescription: ${data.repurposed.pinterest.description}`,
                        "repurpose-pin"
                      )
                    }
                    className="h-7 text-xs"
                  >
                    <Copy className="w-3 h-3 mr-1" /> Copy Pin
                  </Button>
                </div>
                <div className="p-3 rounded-lg border border-stone-200 bg-stone-50 text-xs space-y-1.5">
                  <div>
                    <span className="font-semibold text-stone-600 text-[11px] uppercase">Title:</span>
                    <p className="font-medium text-stone-900">{data.repurposed.pinterest.title}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-stone-600 text-[11px] uppercase">Description:</span>
                    <p className="text-stone-700">{data.repurposed.pinterest.description}</p>
                  </div>
                </div>
              </div>

              {/* 3. LinkedIn Carousel Outline */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-stone-200 pb-1.5">
                  <h4 className="font-semibold text-sm text-stone-900">LinkedIn Carousel Outline (5 Slides)</h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const allSlides = data.repurposed.carouselSlides
                        .map((s: any) => `[SLIDE ${s.slideNumber}: ${s.type}]\n${s.content}`)
                        .join("\n\n---\n\n");
                      handleCopy(allSlides, "repurpose-carousel");
                    }}
                    className="h-7 text-xs"
                  >
                    <Copy className="w-3 h-3 mr-1" /> Copy All Slides
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {data.repurposed.carouselSlides.map((slide: any) => (
                    <div key={slide.slideNumber} className="p-3 rounded-lg border border-stone-200 bg-stone-50 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-amber-800">
                        <span>SLIDE {slide.slideNumber}</span>
                        <span className="text-stone-500 font-normal">{slide.type}</span>
                      </div>
                      <p className="font-mono text-[11px] whitespace-pre-wrap text-stone-800 leading-relaxed">
                        {slide.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsRepurposeOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
