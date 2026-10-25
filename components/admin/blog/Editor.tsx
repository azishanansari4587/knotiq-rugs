"use client";

import React, { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading2,
  Heading3,
  Heading4,
  List,
  ListOrdered,
  Quote,
  Minus,
  Table as TableIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  ShoppingBag,
  Sparkles,
  Undo,
  Redo,
  Unlink,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface EditorProps {
  content: string;
  onChange: (html: string) => void;
  onSearchProducts?: (q: string) => Promise<any[]>;
}

export default function BlogEditor({ content, onChange, onSearchProducts }: EditorProps) {
  // Modal states
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");

  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageCaption, setImageCaption] = useState("");

  const [isYoutubeDialogOpen, setIsYoutubeDialogOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");

  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [productQuery, setProductQuery] = useState("");
  const [productResults, setProductResults] = useState<any[]>([]);
  const [isSearchingProduct, setIsSearchingProduct] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3, 4],
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-[#8a5a2b] underline underline-offset-2 hover:text-[#6e461f] transition-colors",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-xl border border-stone-200 my-6 max-h-[550px] w-auto mx-auto shadow-xs",
        },
      }),
      Youtube.configure({
        HTMLAttributes: {
          class: "rounded-xl overflow-hidden aspect-video w-full my-6 shadow-sm",
        },
        width: 640,
        height: 360,
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: "w-full border-collapse my-6 text-sm",
        },
      }),
      TableRow,
      TableHeader.configure({
        HTMLAttributes: {
          class: "bg-stone-100 dark:bg-stone-800 p-2 border border-stone-200 dark:border-stone-700 font-semibold text-left",
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: "p-2 border border-stone-200 dark:border-stone-700",
        },
      }),
    ],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-stone dark:prose-invert max-w-none focus:outline-none min-h-[420px] p-6 text-stone-800 dark:text-stone-200 leading-relaxed font-sans",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  React.useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  if (!editor) {
    return (
      <div className="min-h-[400px] border border-stone-200 rounded-xl bg-stone-50 flex items-center justify-center text-sm text-stone-500">
        Loading editor...
      </div>
    );
  }

  // Handle Link
  const handleSetLink = () => {
    if (!linkUrl.trim()) {
      editor.chain().focus().unsetLink().run();
    } else {
      const url = linkUrl.trim().startsWith("http") || linkUrl.trim().startsWith("/")
        ? linkUrl.trim()
        : `https://${linkUrl.trim()}`;

      if (linkText.trim() && editor.state.selection.empty) {
        editor.chain().focus().insertContent(`<a href="${url}">${linkText.trim()}</a>`).run();
      } else {
        editor.chain().focus().setLink({ href: url }).run();
      }
    }
    setLinkUrl("");
    setLinkText("");
    setIsLinkDialogOpen(false);
  };

  // Handle Image
  const handleInsertImage = () => {
    if (imageUrl.trim()) {
      if (imageCaption.trim()) {
        const figureHtml = `
          <figure class="my-6 text-center">
            <img src="${imageUrl.trim()}" alt="${imageAlt.trim() || "Knotiq Rugs Journal"}" class="rounded-xl border border-stone-200 max-h-[550px] mx-auto" />
            <figcaption class="text-xs text-stone-500 mt-2 italic">${imageCaption.trim()}</figcaption>
          </figure>
        `;
        editor.chain().focus().insertContent(figureHtml).run();
      } else {
        editor
          .chain()
          .focus()
          .setImage({ src: imageUrl.trim(), alt: imageAlt.trim() })
          .run();
      }
    }
    setImageUrl("");
    setImageAlt("");
    setImageCaption("");
    setIsImageDialogOpen(false);
  };

  // Handle Youtube
  const handleInsertYoutube = () => {
    if (youtubeUrl.trim()) {
      editor.chain().focus().setYoutubeVideo({ src: youtubeUrl.trim() }).run();
    }
    setYoutubeUrl("");
    setIsYoutubeDialogOpen(false);
  };

  // Handle Product Search & Insert
  const handleSearchProducts = async () => {
    if (!onSearchProducts || !productQuery.trim()) return;
    setIsSearchingProduct(true);
    try {
      const results = await onSearchProducts(productQuery);
      setProductResults(results);
    } catch {
      setProductResults([]);
    } finally {
      setIsSearchingProduct(false);
    }
  };

  const handleInsertProductCard = (p: any) => {
    const cardHtml = `
      <div class="knotiq-product-card my-8 p-4 sm:p-5 rounded-2xl border border-stone-200 bg-stone-50/80 shadow-xs flex flex-col sm:flex-row items-center gap-5 not-prose">
        ${
          p.images?.[0]?.url
            ? `<div class="w-full sm:w-36 h-36 relative shrink-0 rounded-xl overflow-hidden bg-stone-200">
                <img src="${p.images[0].url}" alt="${p.name}" class="w-full h-full object-cover" />
               </div>`
            : ""
        }
        <div class="flex-1 text-center sm:text-left">
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#8a5a2b] block mb-1">Featured Artisan Creation</span>
          <h4 class="font-serif text-lg font-medium text-stone-900 mb-1">${p.name}</h4>
          <p class="text-xs text-stone-600 line-clamp-2 mb-3">${p.shortDescription || p.category?.name || "Bespoke handcrafted Indian rug from Bhadohi loom."}</p>
          <div class="flex items-center justify-center sm:justify-start gap-3">
            <a href="/product/${p.slug}" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-full bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-colors inline-block">
              View Rug Details →
            </a>
            <span class="text-xs text-stone-500 font-medium">Trade &amp; Bespoke Pricing Available</span>
          </div>
        </div>
      </div>
    `;
    editor.chain().focus().insertContent(cardHtml).run();
    setIsProductDialogOpen(false);
    setProductQuery("");
    setProductResults([]);
  };

  // Handle Callout / Key Takeaway block
  const handleInsertCallout = () => {
    const calloutHtml = `
      <div class="knotiq-callout my-6 p-5 rounded-xl border-l-4 border-[#8a5a2b] bg-[#faf7f2] text-stone-900 not-prose shadow-xs">
        <div class="flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider text-[#8a5a2b]">
          <span>★ Atelier Expert Insight</span>
        </div>
        <p class="text-sm sm:text-base font-serif italic text-stone-800 leading-relaxed mb-0">
          Enter key takeaway or master weaver recommendation here...
        </p>
      </div>
    `;
    editor.chain().focus().insertContent(calloutHtml).run();
  };

  return (
    <div className="border border-stone-200 dark:border-stone-800 rounded-xl bg-white dark:bg-stone-900 overflow-hidden shadow-xs">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/60 text-stone-700 dark:text-stone-300">
        {/* Headings */}
        <div className="flex items-center gap-0.5 border-r border-stone-200 dark:border-stone-800 pr-1 mr-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`h-8 w-8 p-0 ${editor.isActive("heading", { level: 2 }) ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Heading 2 (H2)"
          >
            <Heading2 className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={`h-8 w-8 p-0 ${editor.isActive("heading", { level: 3 }) ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Heading 3 (H3)"
          >
            <Heading3 className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
            className={`h-8 w-8 p-0 ${editor.isActive("heading", { level: 4 }) ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Heading 4 (H4)"
          >
            <Heading4 className="w-4 h-4" />
          </Button>
        </div>

        {/* Basic formatting */}
        <div className="flex items-center gap-0.5 border-r border-stone-200 dark:border-stone-800 pr-1 mr-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`h-8 w-8 p-0 ${editor.isActive("bold") ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`h-8 w-8 p-0 ${editor.isActive("italic") ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={`h-8 w-8 p-0 ${editor.isActive("strike") ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Strikethrough"
          >
            <Strikethrough className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleCode().run()}
            className={`h-8 w-8 p-0 ${editor.isActive("code") ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Inline Code"
          >
            <Code className="w-4 h-4" />
          </Button>
        </div>

        {/* Lists & Quotes */}
        <div className="flex items-center gap-0.5 border-r border-stone-200 dark:border-stone-800 pr-1 mr-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`h-8 w-8 p-0 ${editor.isActive("bulletList") ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`h-8 w-8 p-0 ${editor.isActive("orderedList") ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`h-8 w-8 p-0 ${editor.isActive("blockquote") ? "bg-stone-200 dark:bg-stone-800 text-stone-900" : ""}`}
            title="Blockquote"
          >
            <Quote className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            className="h-8 w-8 p-0"
            title="Horizontal Divider"
          >
            <Minus className="w-4 h-4" />
          </Button>
        </div>

        {/* Links & Media */}
        <div className="flex items-center gap-0.5 border-r border-stone-200 dark:border-stone-800 pr-1 mr-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              const previousUrl = editor.getAttributes("link").href;
              setLinkUrl(previousUrl || "");
              setIsLinkDialogOpen(true);
            }}
            className={`h-8 w-8 p-0 ${editor.isActive("link") ? "bg-stone-200 dark:bg-stone-800 text-[#8a5a2b]" : ""}`}
            title="Add / Edit Link"
          >
            <LinkIcon className="w-4 h-4" />
          </Button>
          {editor.isActive("link") && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().unsetLink().run()}
              className="h-8 w-8 p-0 text-red-600"
              title="Remove Link"
            >
              <Unlink className="w-4 h-4" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsImageDialogOpen(true)}
            className="h-8 w-8 p-0"
            title="Insert Image"
          >
            <ImageIcon className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsYoutubeDialogOpen(true)}
            className="h-8 w-8 p-0"
            title="Embed YouTube Video"
          >
            <Video className="w-4 h-4" />
          </Button>
        </div>

        {/* Tables */}
        <div className="flex items-center gap-0.5 border-r border-stone-200 dark:border-stone-800 pr-1 mr-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
            className="h-8 w-8 p-0"
            title="Insert Table (3x3)"
          >
            <TableIcon className="w-4 h-4" />
          </Button>
          {editor.isActive("table") && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().addRowAfter().run()}
                className="h-8 text-[10px] px-1.5"
                title="Add Row"
              >
                +Row
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().addColumnAfter().run()}
                className="h-8 text-[10px] px-1.5"
                title="Add Column"
              >
                +Col
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().deleteTable().run()}
                className="h-8 w-8 p-0 text-red-600"
                title="Delete Table"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </>
          )}
        </div>

        {/* Custom Knotiq Content Blocks */}
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsProductDialogOpen(true)}
            className="h-8 text-xs font-medium text-stone-800 border-stone-300 hover:bg-stone-100"
            title="Insert Curated Rug Product Card"
          >
            <ShoppingBag className="w-3.5 h-3.5 mr-1 text-[#8a5a2b]" />
            Product Card
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleInsertCallout}
            className="h-8 text-xs font-medium text-stone-800 border-stone-300 hover:bg-stone-100"
            title="Insert Callout / Key Takeaway"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-600" />
            Key Insight
          </Button>
        </div>

        {/* Undo / Redo */}
        <div className="ml-auto flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            className="h-8 w-8 p-0"
            title="Undo"
          >
            <Undo className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            className="h-8 w-8 p-0"
            title="Redo"
          >
            <Redo className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Editor Content Area */}
      <EditorContent editor={editor} />

      {/* Dialog: Link */}
      <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Insert / Edit Hyperlink</DialogTitle>
            <DialogDescription>
              Enter the target web address or internal path (e.g. /product/zahir-wool-rug).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {editor.state.selection.empty && (
              <div className="space-y-1.5">
                <Label htmlFor="linkText">Display Text</Label>
                <Input
                  id="linkText"
                  placeholder="e.g. Handcrafted New Zealand wool collection"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="linkUrl">URL</Label>
              <Input
                id="linkUrl"
                placeholder="https://... or /rugs"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsLinkDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSetLink} className="bg-stone-900 text-white hover:bg-stone-800">
              Apply Link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Image */}
      <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Insert Article Image</DialogTitle>
            <DialogDescription>
              Add an image with descriptive alternative text and optional caption.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="imgUrl">Image URL (Cloudinary or Direct URL)</Label>
              <Input
                id="imgUrl"
                placeholder="https://res.cloudinary.com/..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="imgAlt">Alt Text (Accessibility &amp; SEO)</Label>
              <Input
                id="imgAlt"
                placeholder="e.g. Master weaver hand-knotting Tibetan wool on Bhadohi loom"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="imgCap">Optional Caption</Label>
              <Input
                id="imgCap"
                placeholder="e.g. Detail view of 150 knots-per-inch weave."
                value={imageCaption}
                onChange={(e) => setImageCaption(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsImageDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleInsertImage} className="bg-stone-900 text-white hover:bg-stone-800">
              Insert Image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: YouTube */}
      <Dialog open={isYoutubeDialogOpen} onOpenChange={setIsYoutubeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Embed YouTube Video</DialogTitle>
            <DialogDescription>
              Paste the URL of the YouTube video to embed in the article.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Label htmlFor="ytUrl">YouTube URL</Label>
            <Input
              id="ytUrl"
              placeholder="https://www.youtube.com/watch?v=..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsYoutubeDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleInsertYoutube} className="bg-stone-900 text-white hover:bg-stone-800">
              Embed Video
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Curated Product Card */}
      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Insert Product Card</DialogTitle>
            <DialogDescription>
              Search a live rug from the atelier catalog to insert an interactive showcase card.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex gap-2">
              <Input
                placeholder="Search by rug name or collection..."
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchProducts()}
              />
              <Button type="button" onClick={handleSearchProducts} disabled={isSearchingProduct}>
                {isSearchingProduct ? "Searching..." : "Search"}
              </Button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 divide-y divide-stone-100">
              {productResults.map((p) => (
                <div
                  key={p.id || p.slug}
                  onClick={() => handleInsertProductCard(p)}
                  className="pt-2 first:pt-0 flex items-center justify-between p-2 hover:bg-stone-50 rounded-lg cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {p.images?.[0]?.url && (
                      <img src={p.images[0].url} alt={p.name} className="w-10 h-10 object-cover rounded-md" />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-stone-900">{p.name}</p>
                      <p className="text-[11px] text-stone-500">{p.category?.name || "Rug"}</p>
                    </div>
                  </div>
                  <Button type="button" size="sm" variant="ghost" className="h-7 text-xs text-[#8a5a2b]">
                    <Plus className="w-3.5 h-3.5 mr-1" /> Insert
                  </Button>
                </div>
              ))}
              {productResults.length === 0 && !isSearchingProduct && productQuery && (
                <p className="text-xs text-stone-500 text-center py-4">No matching rugs found.</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsProductDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
