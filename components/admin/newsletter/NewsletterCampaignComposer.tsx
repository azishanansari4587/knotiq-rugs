"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Send,
  Clock,
  Eye,
  Smartphone,
  Monitor,
  Sparkles,
  Layers,
  HelpCircle,
  Mail,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";
import {
  saveCampaignDraftAdmin,
  scheduleCampaignAdmin,
  sendTestCampaignEmailAdmin,
} from "@/actions/admin-newsletter";
import { SITE_URL } from "@/lib/newsletter/constants";

const PRESET_TEMPLATES = [
  {
    id: "editorial_lookbook",
    name: "Editorial Lookbook Showcase",
    subject: "The Heritage Loom Collection — Architectural Hand-Knotted Wool",
    preheader: "An intimate look at our newly off-loom architectural rugs from Bhadohi.",
    html: `<div style="text-align: center; margin-bottom: 28px;">
  <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 2.5px; color: #A88A4E; font-weight: 600; margin: 0 0 8px;">SEASONAL CURATION</p>
  <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 32px; font-weight: 500; color: #1F1B16; margin: 0 0 14px; line-height: 1.25;">The Quiet Luxury of Organic Wool</h1>
  <p style="font-size: 15px; line-height: 1.7; color: #5F574D; max-width: 520px; margin: 0 auto;">Each rug is knotted knot-by-knot by master weavers in Bhadohi, India, taking over 180 days to reach completion. Explore the newly finished collection:</p>
</div>

<!-- 2-Column Product Spotlight -->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 24px 0;">
  <tr>
    <td width="50%" valign="top" style="padding-right: 12px;">
      <div style="background-color: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 6px; padding: 16px; text-align: center;">
        <h3 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 18px; margin: 0 0 6px; color: #1F1B16;">The Minimalist Dune</h3>
        <p style="font-size: 12px; color: #5F574D; margin: 0 0 12px;">Hand-spun New Zealand Wool</p>
        <a href="${SITE_URL}/rugs" style="display: inline-block; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #1B2A41; text-decoration: underline;">View In Atelier &rarr;</a>
      </div>
    </td>
    <td width="50%" valign="top" style="padding-left: 12px;">
      <div style="background-color: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 6px; padding: 16px; text-align: center;">
        <h3 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 18px; margin: 0 0 6px; color: #1F1B16;">The Sovereign Silk</h3>
        <p style="font-size: 12px; color: #5F574D; margin: 0 0 12px;">Hand-knotted Mulberry Silk & Wool</p>
        <a href="${SITE_URL}/rugs" style="display: inline-block; font-size: 11px; text-transform: uppercase; font-weight: 600; color: #1B2A41; text-decoration: underline;">View In Atelier &rarr;</a>
      </div>
    </td>
  </tr>
</table>

<div style="text-align: center; margin: 32px 0 16px;">
  <a href="${SITE_URL}/rugs" style="display: inline-block; background-color: #1B2A41; color: #FFFFFF; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding: 15px 36px; border-radius: 4px; text-decoration: none;">Explore Available Rugs</a>
</div>`,
  },
  {
    id: "artisan_craft",
    name: "Artisan & Loom Story",
    subject: "A Journal from the Dye Vats: How Natural Indigo Breathes",
    preheader: "Behind the loom with master dyer Ramakant in Bhadohi.",
    html: `<div>
  <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #B5573A; font-weight: 600; margin: 0 0 8px;">CRAFT JOURNAL &bull; ENTRY 14</p>
  <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 30px; font-weight: 500; color: #1F1B16; margin: 0 0 18px; line-height: 1.25;">The Rhythm of the Loom</h1>
  <p style="font-size: 15px; line-height: 1.7; color: #5F574D; margin: 0 0 16px;">
    Dear {{SUBSCRIBER_NAME}},<br/><br/>
    In an era of disposable decor and mechanical speed, there is something deeply grounding about listening to the metallic clack of the loom batten hitting the warp. In Bhadohi, Uttar Pradesh, every square inch of our rugs carries the deliberate touch of artisans whose families have lived alongside the loom for over a century.
  </p>
  <blockquote style="margin: 24px 0; padding: 16px 20px; border-left: 3px solid #A88A4E; background-color: #FAF7F2; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 18px; font-style: italic; color: #1F1B16;">
    "When you hand-knot a rug with pure wool, you are weaving a timeline that will outlive the home it enters."
  </blockquote>
  <p style="font-size: 15px; line-height: 1.7; color: #5F574D; margin: 0 0 24px;">
    We invite you to read our complete journal entry on our sustainable dying methods and natural plant pigments:
  </p>
  <div style="text-align: center; margin: 28px 0;">
    <a href="${SITE_URL}/journal" style="display: inline-block; background-color: #1B2A41; color: #FFFFFF; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding: 14px 32px; border-radius: 4px; text-decoration: none;">Read Journal Article</a>
  </div>
</div>`,
  },
  {
    id: "rug_care_guide",
    name: "Collector's Care & Maintenance Guide",
    subject: "Caring for Handcrafted Rugs: An Atelier Care Guide",
    preheader: "Preserving the lustre and longevity of pure wool and mulberry silk.",
    html: `<div>
  <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #A88A4E; font-weight: 600; margin: 0 0 8px;">ATELIER CARE</p>
  <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 28px; font-weight: 500; color: #1F1B16; margin: 0 0 16px;">How to Preserve Your Rug for Generations</h1>
  <p style="font-size: 14px; line-height: 1.7; color: #5F574D; margin: 0 0 16px;">
    Handcrafted rugs made from untreated New Zealand wool and pure silk possess natural lanolin oils that resist dust and moisture naturally. With subtle regular care, their patina only deepens with age.
  </p>
  <div style="background-color: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 6px; padding: 18px; margin: 20px 0;">
    <h3 style="font-family: 'Cormorant Garamond', serif; font-size: 16px; margin: 0 0 8px; color: #1F1B16;">3 Timeless Care Principles:</h3>
    <ol style="margin: 0; padding-left: 20px; font-size: 13px; line-height: 1.7; color: #5F574D;">
      <li><strong>Suction Vacuum Only:</strong> Avoid beater bars that stress hand-knotted pile fibers.</li>
      <li><strong>Seasonal Rotation:</strong> Rotate your rug 180 degrees twice a year to balance sunlight and foot traffic.</li>
      <li><strong>Blot, Never Rub:</strong> If liquid spills occur, blot immediately with clean cotton cloth and lukewarm water.</li>
    </ol>
  </div>
  <div style="text-align: center; margin: 24px 0;">
    <a href="${SITE_URL}/journal/rug-care-guide" style="display: inline-block; background-color: #1B2A41; color: #FFFFFF; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; padding: 13px 28px; border-radius: 4px; text-decoration: none;">Download Full Care PDF</a>
  </div>
</div>`,
  },
];

interface Props {
  initialCampaign?: any;
}

export default function NewsletterCampaignComposer({ initialCampaign }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Form State
  const [name, setName] = useState(initialCampaign?.name || "");
  const [subject, setSubject] = useState(initialCampaign?.subject || "");
  const [preheader, setPreheader] = useState(initialCampaign?.preheader || "");
  const [contentHtml, setContentHtml] = useState(
    initialCampaign?.contentHtml || PRESET_TEMPLATES[0].html
  );
  const [targetLocale, setTargetLocale] = useState("ALL");
  const [targetType, setTargetType] = useState("ALL");
  const [minScore, setMinScore] = useState(0);

  // Preview Mode
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [testEmail, setTestEmail] = useState("");
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");

  // Select Preset
  const handleSelectPreset = (preset: typeof PRESET_TEMPLATES[0]) => {
    if (contentHtml.trim() && !confirm("Replace current content with this preset?")) return;
    setSubject(preset.subject);
    setPreheader(preset.preheader);
    setContentHtml(preset.html);
    toast.info(`Loaded preset: ${preset.name}`);
  };

  // Insert Dynamic Tag helper
  const handleInsertTag = (tag: string) => {
    setContentHtml((prev: string) => prev + ` ${tag}`);
    toast.success(`Inserted ${tag}`);
  };

  // Save Draft
  const handleSaveDraft = async () => {
    if (!name.trim()) {
      toast.error("Please enter a campaign name");
      return;
    }
    if (!subject.trim()) {
      toast.error("Please enter an email subject line");
      return;
    }

    startTransition(async () => {
      const res = await saveCampaignDraftAdmin({
        id: initialCampaign?.id,
        name,
        subject,
        preheader,
        contentHtml,
        segmentFilter: {
          locale: targetLocale !== "ALL" ? targetLocale : undefined,
          type: targetType !== "ALL" ? targetType : undefined,
          minScore: minScore > 0 ? minScore : undefined,
        },
      });

      if (res.success) {
        toast.success(res.message);
        router.push("/admin/newsletter/campaigns");
      } else {
        toast.error(res.message);
      }
    });
  };

  // Schedule Dispatch
  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleDate) return;

    startTransition(async () => {
      // First save draft
      const saveRes = await saveCampaignDraftAdmin({
        id: initialCampaign?.id,
        name,
        subject,
        preheader,
        contentHtml,
        segmentFilter: {
          locale: targetLocale !== "ALL" ? targetLocale : undefined,
          type: targetType !== "ALL" ? targetType : undefined,
          minScore: minScore > 0 ? minScore : undefined,
        },
      });

      if (!saveRes.success || !saveRes.campaign) {
        toast.error(saveRes.message);
        return;
      }

      const schedRes = await scheduleCampaignAdmin(
        saveRes.campaign.id,
        new Date(scheduleDate)
      );

      if (schedRes.success) {
        toast.success(schedRes.message);
        setShowScheduleModal(false);
        router.push("/admin/newsletter/campaigns");
      } else {
        toast.error(schedRes.message);
      }
    });
  };

  // Send Test Email
  const handleSendTest = async () => {
    if (!testEmail || !testEmail.includes("@")) {
      toast.error("Please enter a valid email for the test dispatch");
      return;
    }

    startTransition(async () => {
      // Save draft first to get/update campaign record
      const saveRes = await saveCampaignDraftAdmin({
        id: initialCampaign?.id,
        name: name || "Test Campaign",
        subject: subject || "Test Subject",
        preheader,
        contentHtml,
      });

      if (!saveRes.success || !saveRes.campaign) {
        toast.error(saveRes.message);
        return;
      }

      const testRes = await sendTestCampaignEmailAdmin(
        saveRes.campaign.id,
        testEmail
      );

      if (testRes.success) {
        toast.success(testRes.message);
      } else {
        toast.error(testRes.message);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/newsletter/campaigns">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-[#5F574D]">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <PageHeader
            title={initialCampaign ? "Edit Campaign" : "Compose Campaign"}
            description="Craft editorial email broadcasts with live previews and segmentation"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveDraft}
            disabled={isPending}
            className="border-[#E2D9CB] text-xs font-medium"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" /> Save Draft
          </Button>
          <Button
            size="sm"
            onClick={() => setShowScheduleModal(true)}
            disabled={isPending || !name || !subject}
            className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs font-medium"
          >
            <Clock className="w-3.5 h-3.5 mr-1.5" /> Schedule Dispatch
          </Button>
        </div>
      </div>

      {/* Main Split Grid: Left Editor (50%) - Right Live Preview (50%) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT COLUMN: Controls & Code */}
        <div className="space-y-5 bg-white p-5 rounded-xl border border-[#E2D9CB] shadow-xs text-[#1F1B16]">
          {/* Preset Picker */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5F574D] mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#A88A4E]" />
              Start from Luxury Preset
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_TEMPLATES.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className="p-2.5 rounded-lg border border-[#E2D9CB] text-left hover:border-[#1B2A41] hover:bg-[#FAF7F2] transition-colors text-xs"
                >
                  <span className="font-medium text-[#1F1B16] block truncate">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Campaign Metadata */}
          <div className="space-y-3 pt-2 border-t border-[#E2D9CB]">
            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Campaign Internal Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Autumn 2026 Lookbook: Architectural Wool"
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Email Subject Line *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="The Heritage Loom Collection — Architectural Hand-Knotted Wool"
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Preheader Text (Snippet shown in inbox preview)
              </label>
              <input
                type="text"
                value={preheader}
                onChange={(e) => setPreheader(e.target.value)}
                placeholder="Generations of handloom craft from our Bhadohi atelier..."
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>
          </div>

          {/* Audience Segmentation */}
          <div className="pt-2 border-t border-[#E2D9CB] space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#5F574D]">
              Audience Segment
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[#5F574D] mb-1">Locale</label>
                <select
                  value={targetLocale}
                  onChange={(e) => setTargetLocale(e.target.value)}
                  className="w-full text-xs p-2 border border-[#E2D9CB] rounded-md bg-white"
                >
                  <option value="ALL">All Locales</option>
                  <option value="en">English (en)</option>
                  <option value="ar">Arabic (ar)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#5F574D] mb-1">Audience Type</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value)}
                  className="w-full text-xs p-2 border border-[#E2D9CB] rounded-md bg-white"
                >
                  <option value="ALL">All Types</option>
                  <option value="RETAIL">Retail Collectors</option>
                  <option value="TRADE">Trade & Architects</option>
                  <option value="DESIGNER">Interior Designers</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#5F574D] mb-1">Min Score ({minScore})</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={minScore}
                  onChange={(e) => setMinScore(parseInt(e.target.value, 10))}
                  className="w-full mt-2 accent-[#1B2A41]"
                />
              </div>
            </div>
          </div>

          {/* HTML Body Editor & Variable Inserts */}
          <div className="pt-2 border-t border-[#E2D9CB] space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5F574D]">
                Email Body HTML (Inline CSS)
              </label>
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-stone-400 mr-1">Insert:</span>
                <button
                  type="button"
                  onClick={() => handleInsertTag("{{SUBSCRIBER_NAME}}")}
                  className="text-[10px] bg-[#FAF7F2] border border-[#E2D9CB] px-1.5 py-0.5 rounded hover:bg-[#E2D9CB]"
                >
                  Name
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertTag("{{UNSUBSCRIBE_URL}}")}
                  className="text-[10px] bg-[#FAF7F2] border border-[#E2D9CB] px-1.5 py-0.5 rounded hover:bg-[#E2D9CB]"
                >
                  Unsub
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertTag("{{PREFERENCES_URL}}")}
                  className="text-[10px] bg-[#FAF7F2] border border-[#E2D9CB] px-1.5 py-0.5 rounded hover:bg-[#E2D9CB]"
                >
                  Prefs
                </button>
              </div>
            </div>

            <textarea
              rows={12}
              value={contentHtml}
              onChange={(e) => setContentHtml(e.target.value)}
              className="w-full font-mono text-xs p-3 border border-[#E2D9CB] rounded-md bg-[#FAF7F2] focus:outline-none focus:ring-1 focus:ring-[#1B2A41] leading-relaxed"
            />
          </div>

          {/* Quick Test Dispatch Bar */}
          <div className="pt-2 border-t border-[#E2D9CB] flex items-center gap-2">
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="Test recipient email..."
              className="flex-1 text-xs p-2 border border-[#E2D9CB] rounded-md focus:outline-none"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSendTest}
              disabled={isPending || !testEmail}
              className="text-xs h-8 border-[#E2D9CB]"
            >
              <Send className="w-3 h-3 mr-1" /> Send Test
            </Button>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Responsive Preview */}
        <div className="bg-white p-5 rounded-xl border border-[#E2D9CB] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2D9CB]">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#A88A4E]" />
              <span className="font-serif text-sm font-medium text-[#1F1B16]">
                Live Email Preview
              </span>
            </div>

            <div className="flex items-center border border-[#E2D9CB] rounded-md overflow-hidden">
              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`p-1.5 ${
                  previewDevice === "desktop" ? "bg-[#1B2A41] text-white" : "bg-white text-[#5F574D]"
                }`}
                title="Desktop View (600px)"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`p-1.5 ${
                  previewDevice === "mobile" ? "bg-[#1B2A41] text-white" : "bg-white text-[#5F574D]"
                }`}
                title="Mobile View (375px)"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Subject & From Simulation */}
          <div className="bg-[#FAF7F2] p-3 rounded-lg border border-[#E2D9CB] text-xs space-y-1">
            <div className="flex gap-2">
              <span className="text-[#5F574D] font-medium w-14">From:</span>
              <span className="text-[#1F1B16] font-medium">Knotiq Rugs Atelier &lt;info@knotiqrugs.com&gt;</span>
            </div>
            <div className="flex gap-2">
              <span className="text-[#5F574D] font-medium w-14">Subject:</span>
              <span className="text-[#1F1B16] font-semibold">{subject || "(No subject set)"}</span>
            </div>
            {preheader && (
              <div className="flex gap-2">
                <span className="text-[#5F574D] font-medium w-14">Snippet:</span>
                <span className="text-[#5F574D] italic truncate">{preheader}</span>
              </div>
            )}
          </div>

          {/* Preview Container Container */}
          <div className="flex justify-center bg-[#ECE6DC]/40 p-4 rounded-lg overflow-x-auto min-h-[480px]">
            <div
              className={`bg-white rounded shadow-sm border border-[#E2D9CB] transition-all overflow-hidden ${
                previewDevice === "mobile" ? "w-[360px]" : "w-full max-w-[600px]"
              }`}
            >
              {/* Header Banner */}
              <div className="p-6 text-center border-b border-[#E2D9CB] bg-[#FAF7F2]">
                <span className="font-serif text-2xl tracking-[0.2em] font-medium text-[#1F1B16]">
                  KNOTIQ RUGS
                </span>
                <span className="block text-[9px] uppercase tracking-[0.3em] text-[#A88A4E] mt-1">
                  HANDCRAFTED LOOM ART &bull; BHADOHI
                </span>
              </div>

              {/* Dynamic Body Rendering */}
              <div
                className="p-6 font-sans text-sm"
                dangerouslySetInnerHTML={{
                  __html: contentHtml
                    .replace(/\{\{\s*SUBSCRIBER_NAME\s*\}\}/g, "Eleanor Vance")
                    .replace(/\{\{\s*UNSUBSCRIBE_URL\s*\}\}/g, "#")
                    .replace(/\{\{\s*PREFERENCES_URL\s*\}\}/g, "#"),
                }}
              />

              {/* Verified Physical Address Footer (C04 requirement) */}
              <div className="p-6 bg-[#FAF7F2] border-t border-[#E2D9CB] text-center text-[11px] text-[#5F574D] space-y-2">
                <p className="font-medium text-[#1F1B16]">
                  Knotiq Rugs &bull; Devpurwa, Bhadohi-Mirzapur 231001, UP, India
                </p>
                <p>
                  WhatsApp: +971 544829117 &bull; Email: info@knotiqrugs.com
                </p>
                <div className="pt-2 text-[10px] text-stone-400 space-x-2">
                  <span className="underline cursor-pointer">Unsubscribe</span>
                  <span>&bull;</span>
                  <span className="underline cursor-pointer">Preferences</span>
                  <span>&bull;</span>
                  <span className="underline cursor-pointer">Privacy Policy</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Dispatch Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleScheduleSubmit}
            className="bg-white rounded-xl border border-[#E2D9CB] p-6 max-w-md w-full space-y-4 shadow-xl text-[#1F1B16]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-medium">Schedule Broadcast</h3>
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#5F574D]">
              Choose the dispatch time for <strong>{name}</strong>. The background cron processor will send batches in compliance with suppression rules.
            </p>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Dispatch Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowScheduleModal(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending || !scheduleDate}
                className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs"
              >
                {isPending ? "Scheduling..." : "Confirm Schedule"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
