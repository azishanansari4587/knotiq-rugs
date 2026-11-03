"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { 
  Ruler, 
  Palette, 
  Upload, 
  Clock, 
  User, 
  Mail, 
  Phone as PhoneIcon, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Check, 
  FileText, 
  X, 
  AlertCircle, 
  Calendar, 
  ShieldCheck, 
  HelpCircle,
  RotateCcw,
  Loader2
} from "lucide-react";
import { WhatsApp } from "@/components/ui/brand-icons";
import { submitCustomInquiry } from "@/actions/inquiry";
import { siteConfig } from "@/lib/siteConfig";

// 1. PRODUCT CONSTRUCTIONS & FIBERS
const CONSTRUCTIONS = [
  {
    id: "Hand-Knotted",
    title: "Hand-Knotted",
    subtitle: "Heirloom Masterpiece",
    desc: "Individually tied knots on upright timber looms. Highest density & longevity (60–300+ KPSI).",
  },
  {
    id: "Hand-Tufted",
    title: "Hand-Tufted",
    subtitle: "Plush Architectural Depth",
    desc: "Dense wool tufts punched into organic canvas. Ideal for carved relief, plush density & curves.",
  },
  {
    id: "Hand-Loom",
    title: "Hand-Loom",
    subtitle: "Understated Texture",
    desc: "Shuttle-woven linear rib, loop & tip-sheared surface textures for minimalist palettes.",
  },
  {
    id: "Flat-Weave",
    title: "Flat-Weave",
    subtitle: "Reversible Dhurrie",
    desc: "Pile-free, geometric clarity, reversible durability for dining spaces and sunny galleries.",
  },
  {
    id: "Hand-Hooked",
    title: "Hand-Hooked",
    subtitle: "Organic Micro-Loop",
    desc: "Tactile loop pile hooked meticulously for cozy, durable residential footprints.",
  },
];

const MATERIALS = [
  { id: "Pure New Zealand Wool", label: "Pure New Zealand Wool", desc: "Long-staple, resilient, naturally stain-resistant lanolin coat" },
  { id: "Pure Mulberry Silk", label: "Pure Mulberry Silk", desc: "Unmatched pearlescent luster, featherlight drape, heirloom prestige" },
  { id: "Wool & Silk Blend (70/30)", label: "Wool & Silk Blend (70/30)", desc: "Optimal balance of wool resilience with shimmering silk pile accents" },
  { id: "Botanical Bamboo Silk", label: "Botanical Bamboo Silk / Viscose", desc: "Eco-friendly botanical sheen with soft velvety underfoot feel" },
  { id: "Natural Jute & Hemp", label: "Natural Jute & Hemp", desc: "Organic earthen texture, highly durable, sustainable un-dyed fibers" },
];

const ROOMS = [
  "Living Room",
  "Dining Room",
  "Master Bedroom",
  "Guest Bedroom / Suite",
  "Hallway / Stair Runner",
  "Executive Office / Library",
  "Hotel Lobby / Hospitality",
  "Covered Veranda / Indoor-Outdoor",
];

const SHAPES = [
  { id: "Rectangular", label: "Rectangular", icon: "▭" },
  { id: "Round", label: "Round", icon: "◯" },
  { id: "Runner", label: "Runner", icon: "▯" },
  { id: "Oval", label: "Oval", icon: "⬭" },
  { id: "Square", label: "Square", icon: "◻" },
  { id: "Organic / Irregular", label: "Organic / Freeform", icon: "〰" },
];

const STANDARD_SIZES = [
  { id: "5x8", label: "5 × 8 ft (150 × 240 cm)", ft: "5 × 8 ft" },
  { id: "6x9", label: "6 × 9 ft (180 × 270 cm)", ft: "6 × 9 ft" },
  { id: "8x10", label: "8 × 10 ft (240 × 300 cm)", ft: "8 × 10 ft" },
  { id: "9x12", label: "9 × 12 ft (270 × 360 cm)", ft: "9 × 12 ft" },
  { id: "10x14", label: "10 × 14 ft (300 × 420 cm)", ft: "10 × 14 ft" },
  { id: "12x15", label: "12 × 15 ft (360 × 450 cm)", ft: "12 × 15 ft" },
];

const PALETTE_SWATCHES = [
  { name: "Warm Ivory", hex: "#FAF7F2", border: "#E2D9CB" },
  { name: "Dune Sand", hex: "#E8E0D2", border: "#D4CBB9" },
  { name: "Earthy Terracotta", hex: "#B5573A", border: "#9A452B" },
  { name: "Deep Indigo Navy", hex: "#1B2A41", border: "#111C2E" },
  { name: "Sage Eucalyptus", hex: "#7E8D7B", border: "#697766" },
  { name: "Antique Ochre", hex: "#C49A45", border: "#A78030" },
  { name: "Charcoal Slate", hex: "#2C2B29", border: "#1E1D1B" },
  { name: "Raw Natural Wool", hex: "#F3EDE3", border: "#DDD4C5" },
  { name: "Olive Verdant", hex: "#5C6347", border: "#494F36" },
  { name: "Dusty Cedar", hex: "#9E6D62", border: "#83554B" },
];

const CLIENT_TYPES = [
  { id: "interior-designer", label: "Interior Designer / Studio" },
  { id: "architect", label: "Architect / Design Firm" },
  { id: "private-client", label: "Private Homeowner / Collector" },
  { id: "hospitality-specifier", label: "Hospitality Procure / Developer" },
];

const BUDGET_RANGES = [
  "Under $2,500",
  "$2,500 – $5,000",
  "$5,000 – $10,000",
  "$10,000 – $25,000",
  "$25,000+ (Palace Scale / Volume)",
];

const COUNTRY_DIAL_CODES = [
  { code: "+971", country: "United Arab Emirates", flag: "🇦🇪" },
  { code: "+1", country: "United States / Canada", flag: "🇺🇸" },
  { code: "+44", country: "United Kingdom", flag: "🇬🇧" },
  { code: "+91", country: "India", flag: "🇮🇳" },
  { code: "+966", country: "Saudi Arabia", flag: "🇸🇦" },
  { code: "+61", country: "Australia", flag: "🇦🇺" },
  { code: "+65", country: "Singapore", flag: "🇸🇬" },
  { code: "+33", country: "France", flag: "🇫🇷" },
  { code: "+49", country: "Germany", flag: "🇩🇪" },
  { code: "+39", country: "Italy", flag: "🇮🇹" },
  { code: "+41", country: "Switzerland", flag: "🇨🇭" },
  { code: "+974", country: "Qatar", flag: "🇶🇦" },
];

interface UploadedFilePreview {
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
  base64?: string;
}

const LOCAL_STORAGE_KEY = "knotiq_custom_inquiry_draft_v2";

export default function CustomizeInquiryClient() {
  const searchParams = useSearchParams();
  const queryProductName = searchParams.get("productName") || "";
  const queryProductId = searchParams.get("productId") || "";
  const queryShape = searchParams.get("shape") || "";
  const queryWidth = searchParams.get("width") || "";
  const queryLength = searchParams.get("length") || "";
  const queryUnit = searchParams.get("unit") || "ft";

  // Current Active Step (1 to 4)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [hasRestoredDraft, setHasRestoredDraft] = useState<boolean>(false);

  // STEP 1: PROJECT
  const [construction, setConstruction] = useState<string>("Hand-Knotted");
  const [material, setMaterial] = useState<string>("Pure New Zealand Wool");
  const [quantity, setQuantity] = useState<number>(1);
  const [room, setRoom] = useState<string>("Living Room");

  // STEP 2: SIZE & SHAPE
  const [shape, setShape] = useState<string>(queryShape || "Rectangular");
  const [dimensionMode, setDimensionMode] = useState<"standard" | "custom">(
    queryWidth || queryLength ? "custom" : "standard"
  );
  const [standardSize, setStandardSize] = useState<string>("8x10");
  const [unit, setUnit] = useState<"ft" | "cm">(queryUnit === "cm" ? "cm" : "ft");
  const [customWidth, setCustomWidth] = useState<string>(queryWidth || "8");
  const [customLength, setCustomLength] = useState<string>(queryLength || "10");

  // STEP 3: DESIGN & INSPIRATION
  const [selectedSwatches, setSelectedSwatches] = useState<string[]>(["Warm Ivory"]);
  const [designNotes, setDesignNotes] = useState<string>("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFilePreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // STEP 4: CLIENT & TIMELINE
  const [clientName, setClientName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [countryCode, setCountryCode] = useState<string>("+971");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [country, setCountry] = useState<string>("United Arab Emirates");
  const [city, setCity] = useState<string>("");
  const [clientType, setClientType] = useState<string>("private-client");
  const [budgetRange, setBudgetRange] = useState<string>("$5,000 – $10,000");
  const [requiredByDate, setRequiredByDate] = useState<string>("");
  const [timelinePriority, setTimelinePriority] = useState<"heirloom" | "priority">("heirloom");

  // VALIDATION & SUBMISSION
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionResult, setSubmissionResult] = useState<{
    success: boolean;
    referenceNumber: string;
    message: string;
  } | null>(null);

  // RESTORE DRAFT FROM LOCAL STORAGE ON MOUNT
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.construction) setConstruction(parsed.construction);
        if (parsed.material) setMaterial(parsed.material);
        if (parsed.quantity) setQuantity(parsed.quantity);
        if (parsed.room) setRoom(parsed.room);
        if (parsed.shape && !queryShape) setShape(parsed.shape);
        if (parsed.dimensionMode && !queryWidth) setDimensionMode(parsed.dimensionMode);
        if (parsed.standardSize) setStandardSize(parsed.standardSize);
        if (parsed.unit && !queryUnit) setUnit(parsed.unit);
        if (parsed.customWidth && !queryWidth) setCustomWidth(parsed.customWidth);
        if (parsed.customLength && !queryLength) setCustomLength(parsed.customLength);
        if (parsed.selectedSwatches) setSelectedSwatches(parsed.selectedSwatches);
        if (parsed.designNotes) setDesignNotes(parsed.designNotes);
        if (parsed.clientName) setClientName(parsed.clientName);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.countryCode) setCountryCode(parsed.countryCode);
        if (parsed.phoneNumber) setPhoneNumber(parsed.phoneNumber);
        if (parsed.country) setCountry(parsed.country);
        if (parsed.city) setCity(parsed.city);
        if (parsed.clientType) setClientType(parsed.clientType);
        if (parsed.budgetRange) setBudgetRange(parsed.budgetRange);
        if (parsed.requiredByDate) setRequiredByDate(parsed.requiredByDate);
        if (parsed.timelinePriority) setTimelinePriority(parsed.timelinePriority);
        setHasRestoredDraft(true);
      }
    } catch (e) {
      console.warn("Could not parse saved custom inquiry draft:", e);
    }
  }, [queryShape, queryWidth, queryLength, queryUnit]);

  // AUTOSAVE DRAFT TO LOCAL STORAGE ON STATE CHANGE
  useEffect(() => {
    if (submissionResult?.success) return;
    try {
      const draft = {
        construction,
        material,
        quantity,
        room,
        shape,
        dimensionMode,
        standardSize,
        unit,
        customWidth,
        customLength,
        selectedSwatches,
        designNotes,
        clientName,
        email,
        countryCode,
        phoneNumber,
        country,
        city,
        clientType,
        budgetRange,
        requiredByDate,
        timelinePriority,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore quota errors
    }
  }, [
    construction,
    material,
    quantity,
    room,
    shape,
    dimensionMode,
    standardSize,
    unit,
    customWidth,
    customLength,
    selectedSwatches,
    designNotes,
    clientName,
    email,
    countryCode,
    phoneNumber,
    country,
    city,
    clientType,
    budgetRange,
    requiredByDate,
    timelinePriority,
    submissionResult,
  ]);

  const clearDraft = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setHasRestoredDraft(false);
    setConstruction("Hand-Knotted");
    setMaterial("Pure New Zealand Wool");
    setQuantity(1);
    setRoom("Living Room");
    setShape("Rectangular");
    setDimensionMode("standard");
    setStandardSize("8x10");
    setCustomWidth("8");
    setCustomLength("10");
    setSelectedSwatches(["Warm Ivory"]);
    setDesignNotes("");
    setUploadedFiles([]);
    setClientName("");
    setEmail("");
    setPhoneNumber("");
    setCity("");
    setCurrentStep(1);
  };

  // STEP VALIDATION
  const validateStep = (stepNumber: number): boolean => {
    const errors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!construction) errors.construction = "Please select a construction method.";
      if (!material) errors.material = "Please select a primary fiber.";
      if (!room) errors.room = "Please select an intended room or use.";
      if (quantity < 1) errors.quantity = "Quantity must be at least 1.";
    }

    if (stepNumber === 2) {
      if (!shape) errors.shape = "Please select a rug shape.";
      if (dimensionMode === "custom") {
        const w = parseFloat(customWidth);
        const l = parseFloat(customLength);
        if (isNaN(w) || w <= 0) errors.customWidth = `Please enter a valid width in ${unit}.`;
        if (isNaN(l) || l <= 0) errors.customLength = `Please enter a valid length in ${unit}.`;
      } else {
        if (!standardSize) errors.standardSize = "Please select a standard size preset.";
      }
    }

    if (stepNumber === 3) {
      if (selectedSwatches.length === 0 && !designNotes.trim() && uploadedFiles.length === 0) {
        errors.design = "Please pick at least one color swatch or write design notes.";
      }
    }

    if (stepNumber === 4) {
      if (!clientName.trim() || clientName.trim().length < 2) {
        errors.clientName = "Please enter your full name.";
      }
      if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
        errors.email = "Please enter a valid email address.";
      }
      if (!phoneNumber.trim() || phoneNumber.replace(/\D/g, "").length < 6) {
        errors.phone = "Please enter a valid phone or WhatsApp number.";
      }
      if (!country.trim()) {
        errors.country = "Please enter your delivery country.";
      }
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setStepErrors({});
      setCurrentStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo({ top: 200, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    setStepErrors({});
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 200, behavior: "smooth" });
  };

  // FILE UPLOAD HANDLING (Multiple formats: JPG, PNG, WEBP, HEIC, PDF, AI, SVG, DWG, DXF)
  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    const validExtensions = ["jpg", "jpeg", "png", "webp", "heic", "pdf", "ai", "svg", "dwg", "dxf"];
    const maxFileSize = 25 * 1024 * 1024; // 25 MB

    const newFiles: UploadedFilePreview[] = [];
    for (const f of files) {
      const ext = f.name.split(".").pop()?.toLowerCase() || "";
      if (!validExtensions.includes(ext)) {
        alert(`File format ".${ext}" is not supported. Please upload JPG, PNG, WEBP, HEIC, PDF, AI, SVG, DWG, or DXF.`);
        continue;
      }
      if (f.size > maxFileSize) {
        alert(`File "${f.name}" exceeds the 25MB limit.`);
        continue;
      }

      const isImage = ["jpg", "jpeg", "png", "webp", "svg"].includes(ext);
      const previewUrl = isImage ? URL.createObjectURL(f) : undefined;

      newFiles.push({
        name: f.name,
        size: f.size,
        type: ext.toUpperCase(),
        previewUrl,
      });
    }

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // PALETTE SWATCH TOGGLE
  const toggleSwatch = (swatchName: string) => {
    setSelectedSwatches((prev) =>
      prev.includes(swatchName)
        ? prev.filter((s) => s !== swatchName)
        : [...prev, swatchName]
    );
  };

  // FINAL SUBMISSION
  const handleSubmitBrief = async () => {
    if (!validateStep(4)) return;

    setIsSubmitting(true);
    setStepErrors({});

    // Compute dimensions
    const computedSize = dimensionMode === "standard"
      ? (STANDARD_SIZES.find((s) => s.id === standardSize)?.label || standardSize)
      : `${customWidth} × ${customLength} ${unit}`;

    // Format comprehensive design brief
    const fullPatternVision = `
[BESPOKE COMMISION BRIEF]
Product Reference: ${queryProductName || "Custom Commission From Scratch"} ${queryProductId ? `(ID: ${queryProductId})` : ""}
Construction: ${construction}
Material / Fiber: ${material}
Quantity: ${quantity}
Intended Room / Use: ${room}
Shape: ${shape}
Dimensions: ${computedSize}
Selected Palette: ${selectedSwatches.join(", ") || "Client Custom Reference"}
Delivery Destination: ${city ? `${city}, ` : ""}${country}
Client Role: ${clientType}
Budget Expectation: ${budgetRange}
Target Delivery Date: ${requiredByDate || "Flexible Heirloom Timeline"}
Commission Tier: ${timelinePriority === "priority" ? "Priority Allocation (6-8 wks, fee quoted separately)" : "Heirloom Standard (10-14 wks)"}
Attached Reference Files: ${uploadedFiles.map((f) => `${f.name} (${f.type})`).join(", ") || "None"}

[DESIGNER & CLIENT SPECIFICATIONS]
${designNotes || "No additional design notes provided."}
    `.trim();

    try {
      const payload = {
        name: clientName,
        email,
        phone: `${countryCode} ${phoneNumber}`.trim(),
        clientType,
        dimensionType: dimensionMode,
        standardSize: dimensionMode === "standard" ? computedSize : undefined,
        customWidth: dimensionMode === "custom" ? customWidth : undefined,
        customLength: dimensionMode === "custom" ? customLength : undefined,
        colors: selectedSwatches.join(", ") || "Custom Palette",
        patternVision: fullPatternVision,
        timeline: timelinePriority === "priority" ? ("expedited" as const) : ("standard" as const),
        inspirationImages: uploadedFiles.map((f) => f.name),
      };

      const res = await submitCustomInquiry(payload);

      if (res.success) {
        // Generate memorable luxury reference number
        const refId = `KN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        setSubmissionResult({
          success: true,
          referenceNumber: refId,
          message: res.message || "Your bespoke commission brief has been received.",
        });
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      } else {
        setStepErrors({ submit: res.message || "Failed to submit inquiry. Please try again." });
      }
    } catch {
      setStepErrors({ submit: "Network error occurred. Please check your connection or contact our Dubai desk directly." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS SCREEN
  if (submissionResult?.success) {
    const whatsAppConfirmationUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
      `Hello Knotiq Rugs Atelier, I have submitted bespoke commission brief [Ref: ${submissionResult.referenceNumber}] for "${construction}" (${material}, ${dimensionMode === "standard" ? standardSize : `${customWidth}×${customLength} ${unit}`}). Please review.`
    )}`;

    return (
      <div className="max-w-4xl mx-auto px-6 pb-24">
        <div className="bg-surface border border-line rounded-xs p-8 sm:p-14 shadow-sm text-center space-y-8 animate-in fade-in duration-500">
          
          {/* Badge & Ref */}
          <div className="space-y-3">
            <div className="w-16 h-16 rounded-full bg-accent-navy text-white flex items-center justify-center mx-auto shadow-sm">
              <Check className="w-8 h-8" />
            </div>
            <span className="text-eyebrow text-accent-terracotta">Commission Brief Lodged</span>
            <h2 className="font-serif text-3xl sm:text-5xl text-ink font-medium tracking-tight">
              Bespoke Brief Confirmed
            </h2>
            <div className="inline-flex items-center gap-2 bg-surface-raised border border-line px-4 py-2 rounded-xs font-mono text-xs text-ink">
              <span className="text-ink-muted">Reference Number:</span>
              <strong className="text-accent-navy tracking-wider">{submissionResult.referenceNumber}</strong>
            </div>
          </div>

          {/* Summary Card */}
          <div className="bg-bg border border-line rounded-xs p-6 text-left max-w-2xl mx-auto space-y-3 text-xs sm:text-sm">
            <h3 className="font-serif text-base text-ink font-medium border-b border-line pb-2">
              Commission Brief Summary
            </h3>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-ink-muted">
              <div><strong className="text-ink font-normal">Client:</strong> {clientName}</div>
              <div><strong className="text-ink font-normal">Contact:</strong> {email}</div>
              <div><strong className="text-ink font-normal">Construction:</strong> {construction}</div>
              <div><strong className="text-ink font-normal">Primary Fiber:</strong> {material}</div>
              <div>
                <strong className="text-ink font-normal">Dimensions:</strong>{" "}
                {dimensionMode === "standard" ? (STANDARD_SIZES.find(s => s.id === standardSize)?.label || standardSize) : `${customWidth} × ${customLength} ${unit} (${shape})`}
              </div>
              <div><strong className="text-ink font-normal">Destination:</strong> {city ? `${city}, ` : ""}{country}</div>
              <div className="col-span-2">
                <strong className="text-ink font-normal">Timeline Priority:</strong>{" "}
                {timelinePriority === "priority" ? "Priority Allocation (6–8 weeks, separate allocation fee)" : "Heirloom Standard (10–14 weeks)"}
              </div>
            </div>
          </div>

          {/* 4-Stage "What Happens Next" Timeline */}
          <div className="text-left max-w-2xl mx-auto space-y-4 pt-2">
            <h3 className="font-serif text-lg text-ink font-medium text-center">
              What Happens Next
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-bg border border-line rounded-xs space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-accent-navy">
                  <span className="w-5 h-5 rounded-full bg-accent-navy text-white flex items-center justify-center text-[10px]">1</span>
                  <span>Atelier Review (24 Hours)</span>
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light pl-7">
                  Master weavers in Bhadohi review your scale, yarn count, and fiber density.
                </p>
              </div>

              <div className="p-4 bg-bg border border-line rounded-xs space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-accent-navy">
                  <span className="w-5 h-5 rounded-full bg-accent-navy text-white flex items-center justify-center text-[10px]">2</span>
                  <span>CAD &amp; Yarn Strike-Off</span>
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light pl-7">
                  Detailed architectural CAD graph and physical dyed yarn poms sent for approval.
                </p>
              </div>

              <div className="p-4 bg-bg border border-line rounded-xs space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-accent-navy">
                  <span className="w-5 h-5 rounded-full bg-accent-navy text-white flex items-center justify-center text-[10px]">3</span>
                  <span>Handcrafting on Master Looms</span>
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light pl-7">
                  Loom warping and rhythmic knotting begin, accompanied by progressive video logs.
                </p>
              </div>

              <div className="p-4 bg-bg border border-line rounded-xs space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-accent-navy">
                  <span className="w-5 h-5 rounded-full bg-accent-navy text-white flex items-center justify-center text-[10px]">4</span>
                  <span>White-Glove Global Dispatch</span>
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light pl-7">
                  Herbal washing, sun-drying, edge-binding, and tracked door-to-door courier delivery.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a
              href={whatsAppConfirmationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 h-12 px-7 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors shadow-sm"
            >
              <WhatsApp className="w-4 h-4" />
              <span>Connect on WhatsApp With Ref</span>
            </a>

            <Link
              href="/rugs"
              className="w-full sm:w-auto inline-flex items-center justify-center h-12 px-7 border border-line bg-surface hover:bg-ink hover:text-white text-ink text-xs font-medium uppercase tracking-wider rounded-xs transition-colors"
            >
              <span>Explore Atelier Collection</span>
            </Link>
          </div>

        </div>
      </div>
    );
  }

  // STEP PROGRESS PERCENTAGE
  const progressPercent = currentStep === 1 ? 25 : currentStep === 2 ? 50 : currentStep === 3 ? 75 : 100;

  return (
    <div className="max-w-4xl mx-auto px-6 pb-28">

      {/* Product Reference Banner if coming from PDP */}
      {queryProductName && (
        <div className="mb-8 p-5 bg-surface border border-accent-gold/40 rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-widest font-semibold text-accent-terracotta flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accent-terracotta" /> Custom Commission Based On:
            </span>
            <p className="font-serif text-lg text-ink font-medium">{queryProductName}</p>
            {queryWidth && (
              <p className="text-xs text-ink-muted">
                Pre-selected size: <strong className="text-ink">{queryWidth} × {queryLength} {queryUnit}</strong>
              </p>
            )}
          </div>
          {queryProductId && (
            <span className="text-[11px] font-mono uppercase tracking-wider text-ink bg-bg border border-line px-3 py-1.5 self-start sm:self-center">
              Catalog Ref: {queryProductId.slice(0, 8)}
            </span>
          )}
        </div>
      )}

      {/* Restored Draft Banner */}
      {hasRestoredDraft && (
        <div className="mb-6 p-3.5 bg-surface border border-line rounded-xs flex items-center justify-between text-xs text-ink">
          <span className="flex items-center gap-2">
            <RotateCcw className="w-3.5 h-3.5 text-accent-navy" />
            <span>Restored your saved bespoke commission draft.</span>
          </span>
          <button
            type="button"
            onClick={clearDraft}
            className="text-ink-muted hover:text-accent-terracotta underline ml-3 cursor-pointer"
          >
            Start Fresh
          </button>
        </div>
      )}

      {/* =========================================================================
          STEPPER HEADER WITH PROGRESS BAR
          ========================================================================= */}
      <div className="mb-10 space-y-4">
        {/* Step Indicators */}
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { step: 1, title: "1. Project", subtitle: "Weave & Fiber" },
            { step: 2, title: "2. Dimensions", subtitle: "Shape & Scale" },
            { step: 3, title: "3. Design", subtitle: "Palette & Files" },
            { step: 4, title: "4. Timeline", subtitle: "Contact & Dispatch" },
          ].map((s) => {
            const isDone = currentStep > s.step;
            const isCurrent = currentStep === s.step;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  if (s.step < currentStep) setCurrentStep(s.step);
                }}
                disabled={s.step > currentStep}
                className={`text-left p-2.5 sm:p-3 rounded-xs border transition-all ${
                  isCurrent
                    ? "bg-surface-raised border-accent-navy text-ink shadow-xs"
                    : isDone
                    ? "bg-surface border-line text-ink cursor-pointer hover:border-ink/40"
                    : "bg-transparent border-transparent text-ink-muted/50 opacity-60 cursor-not-allowed"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                      isDone
                        ? "bg-accent-navy text-white"
                        : isCurrent
                        ? "bg-accent-navy text-white"
                        : "bg-line text-ink-muted"
                    }`}
                  >
                    {isDone ? "✓" : s.step}
                  </span>
                  <span className="text-xs font-semibold tracking-wide truncate">{s.title}</span>
                </div>
                <p className="text-[10px] text-ink-muted hidden sm:block truncate pl-5">
                  {s.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Progress Bar Line */}
        <div className="w-full bg-line h-1 rounded-full overflow-hidden">
          <div
            className="bg-accent-navy h-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Global Form Errors */}
      {stepErrors.submit && (
        <div role="alert" aria-live="assertive" className="mb-6 p-4 bg-red-50 border border-red-200 text-red-900 text-xs rounded-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{stepErrors.submit}</span>
        </div>
      )}

      {/* =========================================================================
          STEP 1: PROJECT (CONSTRUCTION, FIBER, QUANTITY, ROOM)
          ========================================================================= */}
      {currentStep === 1 && (
        <div className="bg-surface border border-line rounded-xs p-6 sm:p-10 space-y-8 animate-in fade-in duration-300">
          <div>
            <span className="text-eyebrow text-accent-terracotta">Step 01 of 04</span>
            <h2 className="font-serif text-2xl sm:text-3xl text-ink font-medium tracking-tight">
              Select Weaving Construction &amp; Noble Fiber
            </h2>
            <p className="text-ink-muted text-xs sm:text-sm font-light mt-1">
              Choose the foundational technique and material suitable for your space&apos;s tactile profile and traffic demands.
            </p>
          </div>

          {/* Construction Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink font-sans">
              Weaving Construction <span className="text-accent-terracotta">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CONSTRUCTIONS.map((c) => {
                const isSelected = construction === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setConstruction(c.id)}
                    className={`p-4 rounded-xs border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? "bg-surface-raised border-accent-navy ring-1 ring-accent-navy shadow-xs"
                        : "bg-bg border-line hover:border-ink/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-serif text-base font-medium text-ink">{c.title}</span>
                        {isSelected && <Check className="w-4 h-4 text-accent-navy" />}
                      </div>
                      <span className="text-[10px] text-accent-terracotta uppercase tracking-wider block mb-2 font-medium">
                        {c.subtitle}
                      </span>
                      <p className="text-[11px] text-ink-muted leading-relaxed font-light">
                        {c.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            {stepErrors.construction && (
              <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.construction}</p>
            )}
          </div>

          {/* Fiber Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink font-sans">
              Primary Fiber Selection <span className="text-accent-terracotta">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MATERIALS.map((m) => {
                const isSelected = material === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => setMaterial(m.id)}
                    className={`p-4 rounded-xs border cursor-pointer transition-all flex items-start justify-between ${
                      isSelected
                        ? "bg-surface-raised border-accent-navy ring-1 ring-accent-navy shadow-xs"
                        : "bg-bg border-line hover:border-ink/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs sm:text-sm font-medium text-ink">{m.label}</span>
                      </div>
                      <p className="text-[11px] text-ink-muted leading-relaxed font-light">
                        {m.desc}
                      </p>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-accent-navy shrink-0 mt-0.5" />}
                  </div>
                );
              })}
            </div>
            {stepErrors.material && (
              <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.material}</p>
            )}
          </div>

          {/* Room / Use & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div>
              <label htmlFor="inquiry-room" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-2 font-sans">
                Intended Room / Footprint <span className="text-accent-terracotta">*</span>
              </label>
              <select
                id="inquiry-room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors cursor-pointer"
              >
                {ROOMS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="inquiry-quantity" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-2 font-sans">
                Number of Rugs (Quantity) <span className="text-accent-terracotta">*</span>
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-11 border border-line bg-bg hover:bg-surface text-ink text-lg rounded-xs flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Decrease quantity"
                >
                  –
                </button>
                <input
                  id="inquiry-quantity"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 h-11 text-center bg-bg border border-line rounded-xs text-sm font-medium text-ink outline-none focus:border-accent-navy"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-11 h-11 border border-line bg-bg hover:bg-surface text-ink text-lg rounded-xs flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </button>
                <span className="text-xs text-ink-muted">
                  {quantity > 1 ? "Custom suite" : "Single commission"}
                </span>
              </div>
            </div>
          </div>

          {/* Step 1 Actions */}
          <div className="pt-6 border-t border-line flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 h-12 px-8 bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer"
            >
              <span>Continue to Size &amp; Shape</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          STEP 2: SIZE & SHAPE (STANDARD PRESETS VS CUSTOM WxH WITH UNIT TOGGLE)
          ========================================================================= */}
      {currentStep === 2 && (
        <div className="bg-surface border border-line rounded-xs p-6 sm:p-10 space-y-8 animate-in fade-in duration-300">
          <div>
            <span className="text-eyebrow text-accent-terracotta">Step 02 of 04</span>
            <h2 className="font-serif text-2xl sm:text-3xl text-ink font-medium tracking-tight">
              Rug Shape &amp; Architectural Dimensions
            </h2>
            <p className="text-ink-muted text-xs sm:text-sm font-light mt-1">
              Select standard residential proportions or specify custom millimeter-accurate dimensions with unit toggle.
            </p>
          </div>

          {/* Shape Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink font-sans">
              Geometry / Shape <span className="text-accent-terracotta">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {SHAPES.map((s) => {
                const isSelected = shape === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => setShape(s.id)}
                    className={`p-3.5 rounded-xs border text-center cursor-pointer transition-all ${
                      isSelected
                        ? "bg-surface-raised border-accent-navy ring-1 ring-accent-navy shadow-xs"
                        : "bg-bg border-line hover:border-ink/40"
                    }`}
                  >
                    <span className="text-xl block mb-1 text-accent-navy">{s.icon}</span>
                    <span className="text-xs font-medium text-ink block">{s.label}</span>
                  </div>
                );
              })}
            </div>
            {stepErrors.shape && (
              <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.shape}</p>
            )}
          </div>

          {/* Dimension Mode Toggle (Standard vs Custom) */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <button
                type="button"
                onClick={() => setDimensionMode("standard")}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-wider rounded-xs transition-colors cursor-pointer ${
                  dimensionMode === "standard"
                    ? "bg-accent-navy text-white shadow-xs"
                    : "bg-bg border border-line text-ink-muted hover:text-ink"
                }`}
              >
                Standard Architectural Sizes
              </button>
              <button
                type="button"
                onClick={() => setDimensionMode("custom")}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-wider rounded-xs transition-colors cursor-pointer ${
                  dimensionMode === "custom"
                    ? "bg-accent-navy text-white shadow-xs"
                    : "bg-bg border border-line text-ink-muted hover:text-ink"
                }`}
              >
                Bespoke Dimensions (W × L)
              </button>
            </div>

            {/* Standard Size Preset Grid */}
            {dimensionMode === "standard" ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {STANDARD_SIZES.map((sz) => {
                    const isSelected = standardSize === sz.id;
                    return (
                      <div
                        key={sz.id}
                        onClick={() => setStandardSize(sz.id)}
                        className={`p-4 rounded-xs border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? "bg-surface-raised border-accent-navy ring-1 ring-accent-navy shadow-xs"
                            : "bg-bg border-line hover:border-ink/40"
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-medium text-ink">{sz.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-accent-navy" />}
                      </div>
                    );
                  })}
                </div>
                {stepErrors.standardSize && (
                  <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.standardSize}</p>
                )}
              </div>
            ) : (
              /* Custom W x L Inputs with Unit Toggle */
              <div className="space-y-4 bg-bg border border-line p-6 rounded-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-ink font-sans">
                    Specify Custom Measurements
                  </span>
                  {/* Unit toggle */}
                  <div className="inline-flex items-center p-0.5 bg-surface border border-line rounded-xs text-xs">
                    <button
                      type="button"
                      onClick={() => setUnit("ft")}
                      className={`px-3 py-1 rounded-xs transition-colors cursor-pointer ${
                        unit === "ft" ? "bg-accent-navy text-white font-medium" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      Feet (ft)
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnit("cm")}
                      className={`px-3 py-1 rounded-xs transition-colors cursor-pointer ${
                        unit === "cm" ? "bg-accent-navy text-white font-medium" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      Centimeters (cm)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="custom-width" className="block text-xs text-ink-muted mb-1 font-sans">
                      Width ({unit}) <span className="text-accent-terracotta">*</span>
                    </label>
                    <input
                      id="custom-width"
                      type="number"
                      step="any"
                      min={1}
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                      placeholder={unit === "ft" ? "e.g. 8.5" : "e.g. 260"}
                      className="w-full h-11 px-3.5 bg-surface-raised border border-line rounded-xs text-sm text-ink outline-none focus:border-accent-navy"
                    />
                    {stepErrors.customWidth && (
                      <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.customWidth}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="custom-length" className="block text-xs text-ink-muted mb-1 font-sans">
                      Length ({unit}) <span className="text-accent-terracotta">*</span>
                    </label>
                    <input
                      id="custom-length"
                      type="number"
                      step="any"
                      min={1}
                      value={customLength}
                      onChange={(e) => setCustomLength(e.target.value)}
                      placeholder={unit === "ft" ? "e.g. 11.5" : "e.g. 350"}
                      className="w-full h-11 px-3.5 bg-surface-raised border border-line rounded-xs text-sm text-ink outline-none focus:border-accent-navy"
                    />
                    {stepErrors.customLength && (
                      <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.customLength}</p>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-ink-muted font-light">
                  Seamless weaving capability available up to 30 feet (9 meters) width on our oversized timber looms in Bhadohi.
                </p>
              </div>
            )}
          </div>

          {/* Step 2 Actions */}
          <div className="pt-6 border-t border-line flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 h-12 px-6 border border-line hover:border-ink text-ink text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 h-12 px-8 bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer"
            >
              <span>Continue to Design &amp; Palette</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          STEP 3: DESIGN (COLOR PALETTE SWATCHES, FREE TEXT, FILE UPLOAD PREVIEWS)
          ========================================================================= */}
      {currentStep === 3 && (
        <div className="bg-surface border border-line rounded-xs p-6 sm:p-10 space-y-8 animate-in fade-in duration-300">
          <div>
            <span className="text-eyebrow text-accent-terracotta">Step 03 of 04</span>
            <h2 className="font-serif text-2xl sm:text-3xl text-ink font-medium tracking-tight">
              Color Palette &amp; Design References
            </h2>
            <p className="text-ink-muted text-xs sm:text-sm font-light mt-1">
              Select atelier tones, specify Pantone codes, and upload architectural plans, sketches, or fabric swatches.
            </p>
          </div>

          {/* Curated Swatch Palette */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink font-sans">
                Atelier Palette References (Pick One or More)
              </label>
              <span className="text-xs text-ink-muted">
                Selected: <strong className="text-ink">{selectedSwatches.length}</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {PALETTE_SWATCHES.map((swatch) => {
                const isSelected = selectedSwatches.includes(swatch.name);
                return (
                  <div
                    key={swatch.name}
                    onClick={() => toggleSwatch(swatch.name)}
                    className={`p-3 rounded-xs border cursor-pointer transition-all flex flex-col items-center gap-2 ${
                      isSelected
                        ? "bg-surface-raised border-accent-navy ring-1 ring-accent-navy shadow-xs"
                        : "bg-bg border-line hover:border-ink/40"
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-full border shadow-inner shrink-0 relative flex items-center justify-center"
                      style={{ backgroundColor: swatch.hex, borderColor: swatch.border }}
                    >
                      {isSelected && (
                        <Check className={`w-4 h-4 ${["Warm Ivory", "Dune Sand", "Raw Natural Wool"].includes(swatch.name) ? "text-ink" : "text-white"}`} />
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-ink text-center truncate w-full">
                      {swatch.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Text Notes & Pantone References */}
          <div className="space-y-2">
            <label htmlFor="design-notes" className="block text-xs font-semibold uppercase tracking-wider text-ink font-sans">
              Specific Design Notes, Pantone Codes or Texture Preferences
            </label>
            <textarea
              id="design-notes"
              rows={4}
              value={designNotes}
              onChange={(e) => setDesignNotes(e.target.value)}
              placeholder="e.g. Prefer high-low carving with 12mm wool and 10mm silk pile. Matching Benjamin Moore 'Balboa Mist' paint code and dark walnut floorboards."
              className="w-full p-4 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy transition-colors resize-y placeholder:text-ink-muted/50"
            />
            {stepErrors.design && (
              <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.design}</p>
            )}
          </div>

          {/* Inspiration Multi-file Upload (JPG/PNG/WEBP/HEIC/PDF/AI/SVG/DWG/DXF) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink font-sans">
                Upload Floor Plans, CAD Drawings, or Inspiration Files
              </label>
              <span className="text-[11px] text-ink-muted">Up to 25MB total</span>
            </div>

            {/* Hidden Input */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.heic,.pdf,.ai,.svg,.dwg,.dxf"
              onChange={handleFilesSelected}
              className="hidden"
            />

            {/* Drag & Drop Trigger Box */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-line hover:border-accent-navy/60 rounded-xs p-8 text-center bg-bg hover:bg-surface-raised cursor-pointer transition-all space-y-2"
            >
              <div className="w-10 h-10 rounded-full bg-surface border border-line flex items-center justify-center mx-auto text-accent-navy">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-xs sm:text-sm font-medium text-ink">
                Click to browse files or drag and drop reference documents
              </p>
              <p className="text-[11px] text-ink-muted">
                Supported formats: <strong>JPG, PNG, WEBP, HEIC, PDF, AI, SVG, DWG, DXF</strong>
              </p>
            </div>

            {/* File Previews */}
            {uploadedFiles.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {uploadedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-bg border border-line rounded-xs relative group flex flex-col justify-between"
                  >
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-ink/70 hover:bg-ink text-white flex items-center justify-center text-xs transition-colors cursor-pointer z-10"
                      aria-label={`Remove file ${file.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    {file.previewUrl ? (
                      <div className="relative aspect-4/3 w-full bg-surface rounded-xs overflow-hidden mb-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={file.previewUrl}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="aspect-4/3 w-full bg-surface rounded-xs flex flex-col items-center justify-center mb-2 text-accent-navy">
                        <FileText className="w-7 h-7 mb-1" />
                        <span className="text-[10px] font-mono uppercase font-bold text-accent-terracotta">
                          {file.type}
                        </span>
                      </div>
                    )}

                    <div className="space-y-0.5">
                      <p className="text-[11px] font-medium text-ink truncate" title={file.name}>
                        {file.name}
                      </p>
                      <p className="text-[10px] text-ink-muted">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Step 3 Actions */}
          <div className="pt-6 border-t border-line flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 h-12 px-6 border border-line hover:border-ink text-ink text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 h-12 px-8 bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer"
            >
              <span>Continue to You &amp; Timeline</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          STEP 4: YOU & TIMELINE (CONTACT, BUDGET, HEIRLOOM VS PRIORITY, SUBMIT)
          ========================================================================= */}
      {currentStep === 4 && (
        <div className="bg-surface border border-line rounded-xs p-6 sm:p-10 space-y-8 animate-in fade-in duration-300">
          <div>
            <span className="text-eyebrow text-accent-terracotta">Step 04 of 04</span>
            <h2 className="font-serif text-2xl sm:text-3xl text-ink font-medium tracking-tight">
              Project Contact &amp; Timeline Priority
            </h2>
            <p className="text-ink-muted text-xs sm:text-sm font-light mt-1">
              Provide your delivery specifications. Our master design desk will prepare your CAD strike-off proposal within 24 hours.
            </p>
          </div>

          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="client-name" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
                Full Name <span className="text-accent-terracotta">*</span>
              </label>
              <input
                id="client-name"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Lady Sarah Bennett"
                className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy"
              />
              {stepErrors.clientName && (
                <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.clientName}</p>
              )}
            </div>

            <div>
              <label htmlFor="client-email" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
                Email Address <span className="text-accent-terracotta">*</span>
              </label>
              <input
                id="client-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarah@bennettinteriors.com"
                className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy"
              />
              {stepErrors.email && (
                <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.email}</p>
              )}
            </div>

            {/* Clean Single Phone Field (Fixed duplicate label bug!) */}
            <div>
              <label htmlFor="inquiry-phone" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
                Phone / WhatsApp (With Country Dial Code) <span className="text-accent-terracotta">*</span>
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-28 h-11 px-2 bg-bg border border-line rounded-xs text-xs text-ink outline-none focus:border-accent-navy cursor-pointer shrink-0"
                  aria-label="Country Dial Code"
                >
                  {COUNTRY_DIAL_CODES.map((c) => (
                    <option key={c.code + c.country} value={c.code}>
                      {c.flag} {c.code}
                    </option>
                  ))}
                </select>
                <input
                  id="inquiry-phone"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="54 482 9117"
                  className="flex-1 h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy"
                />
              </div>
              {stepErrors.phone && (
                <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.phone}</p>
              )}
            </div>

            <div>
              <label htmlFor="client-type" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
                Your Professional Role / Profile <span className="text-accent-terracotta">*</span>
              </label>
              <select
                id="client-type"
                value={clientType}
                onChange={(e) => setClientType(e.target.value)}
                className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy cursor-pointer"
              >
                {CLIENT_TYPES.map((ct) => (
                  <option key={ct.id} value={ct.id}>{ct.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="delivery-country" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
                Delivery Country <span className="text-accent-terracotta">*</span>
              </label>
              <input
                id="delivery-country"
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. United Arab Emirates, USA, UK"
                className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy"
              />
              {stepErrors.country && (
                <p role="alert" className="text-red-600 text-xs mt-1">{stepErrors.country}</p>
              )}
            </div>

            <div>
              <label htmlFor="delivery-city" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
                Delivery City / Region (Optional)
              </label>
              <input
                id="delivery-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Dubai, London, New York"
                className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy"
              />
            </div>
          </div>

          {/* Budget Range & Required-By Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label htmlFor="budget-range" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
                Estimated Project Budget (USD)
              </label>
              <select
                id="budget-range"
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy cursor-pointer"
              >
                {BUDGET_RANGES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="required-date" className="block text-xs font-semibold uppercase tracking-wider text-ink mb-1.5 font-sans">
                Target Project Completion / Install Date
              </label>
              <input
                id="required-date"
                type="date"
                value={requiredByDate}
                onChange={(e) => setRequiredByDate(e.target.value)}
                className="w-full h-11 px-3.5 bg-bg border border-line rounded-xs text-xs sm:text-sm text-ink outline-none focus:border-accent-navy cursor-pointer"
              />
            </div>
          </div>

          {/* Heirloom vs Priority Commission Timeline */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink font-sans">
              Weaving Timeline Allocation
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => setTimelinePriority("heirloom")}
                className={`p-5 rounded-xs border cursor-pointer transition-all ${
                  timelinePriority === "heirloom"
                    ? "bg-surface-raised border-accent-navy ring-1 ring-accent-navy shadow-xs"
                    : "bg-bg border-line hover:border-ink/40"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-serif text-lg font-medium text-ink">Heirloom Craft (Standard)</span>
                  {timelinePriority === "heirloom" && <Check className="w-4 h-4 text-accent-navy" />}
                </div>
                <span className="text-[11px] text-accent-navy font-semibold block mb-2">
                  10–14 Weeks Handcrafted Weaving
                </span>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light">
                  Standard master loom pacing with unhurried traditional herbal washing, natural sun-drying, and meticulous hand-shearing in Bhadohi.
                </p>
              </div>

              <div
                onClick={() => setTimelinePriority("priority")}
                className={`p-5 rounded-xs border cursor-pointer transition-all ${
                  timelinePriority === "priority"
                    ? "bg-surface-raised border-accent-navy ring-1 ring-accent-navy shadow-xs"
                    : "bg-bg border-line hover:border-ink/40"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-serif text-lg font-medium text-ink">Priority Commission</span>
                  {timelinePriority === "priority" && <Check className="w-4 h-4 text-accent-navy" />}
                </div>
                <span className="text-[11px] text-accent-terracotta font-semibold block mb-2">
                  6–8 Weeks Expedited Loom Allocation (Quoted Separately)
                </span>
                <p className="text-[11px] text-ink-muted leading-relaxed font-light">
                  Dedicated master weaver team assigned exclusively to your loom. Expedited allocation fee is quoted separately upon atelier review.
                </p>
              </div>
            </div>
          </div>

          {/* Privacy & Legal notice (No "at least 18 years" line!) */}
          <div className="pt-2">
            <p className="text-[11px] text-ink-muted leading-relaxed text-center max-w-lg mx-auto font-sans">
              By submitting this bespoke brief, your project details are received directly by our Bhadohi atelier and Dubai trade desk. 
              We never distribute client data or trade specifications.
            </p>
          </div>

          {/* Step 4 Actions */}
          <div className="pt-6 border-t border-line flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 h-12 px-6 border border-line hover:border-ink text-ink text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitBrief}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 h-12 px-9 bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer shadow-sm disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Commission Brief...</span>
                </>
              ) : (
                <>
                  <span>Submit Bespoke Commission Brief</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
