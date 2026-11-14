"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, addDays } from "date-fns";
import {
  FileText,
  Plus,
  Trash2,
  Save,
  Send,
  Eye,
  Download,
  Copy,
  Search,
  Sparkles,
  RefreshCw,
  Layers,
  ArrowLeft,
  ChevronDown,
  Building,
  User,
  Mail,
  Phone,
  Globe,
  DollarSign,
  Percent,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Calendar,
  ImagePlus,
  Upload,
  X,
  Loader2,
  Ruler,
  Scale,
  Calculator,
  Wand2,
} from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import { calculateQuoteTotals } from "@/lib/quotations/pricing";
import { renderQuotationDocumentHtml } from "@/lib/quotations/document-html";
import {
  saveQuotationDraftAction,
  searchProductsForQuotation,
  searchBuyersForQuotation,
  getQuotationLiveRatesAction,
  sendQuotationEmailAction,
  uploadQuotationReferenceImageAction,
} from "@/actions/admin-quotations";
import { parseRugDimensions, estimateRugWeight } from "@/lib/quotations/dimensions";
import { COMPANY_FACTS } from "@/lib/company-facts";

interface QuotationComposerProps {
  initialData?: any; // Existing quote if editing, or prepopulated inquiry data
  isNew?: boolean;
}

const DEFAULT_CURRENCY_RATES: Record<string, number> = {
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0094,
  AED: 0.044,
  INR: 1.0,
  CAD: 0.016,
  AUD: 0.018,
};

export default function QuotationComposer({
  initialData,
  isNew = false,
}: QuotationComposerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // 1. Form States
  const [id, setId] = useState<string | undefined>(initialData?.id);
  const [quoteNumber, setQuoteNumber] = useState<string>(initialData?.quoteNumber || "Draft (New)");
  const [version, setVersion] = useState<number>(initialData?.version || 1);
  const [status, setStatus] = useState<string>(initialData?.status || "DRAFT");
  const [publicToken, setPublicToken] = useState<string>(initialData?.publicToken || "");

  // Buyer Info
  const [buyerType, setBuyerType] = useState<string>(initialData?.buyerType || "RETAIL");
  const [buyerName, setBuyerName] = useState<string>(initialData?.buyerName || "");
  const [buyerCompany, setBuyerCompany] = useState<string>(initialData?.buyerCompany || "");
  const [buyerEmail, setBuyerEmail] = useState<string>(initialData?.buyerEmail || "");
  const [buyerPhone, setBuyerPhone] = useState<string>(initialData?.buyerPhone || "");
  const [buyerCountry, setBuyerCountry] = useState<string>(initialData?.buyerCountry || "US");
  const [buyerTaxId, setBuyerTaxId] = useState<string>(initialData?.buyerTaxId || "");
  const [projectName, setProjectName] = useState<string>(initialData?.projectName || "");
  const [reference, setReference] = useState<string>(initialData?.reference || "");
  const [tradeAccountId, setTradeAccountId] = useState<string | null>(initialData?.tradeAccountId || null);

  // Address
  const [shippingStreet, setShippingStreet] = useState<string>(initialData?.shippingAddress?.addressLine1 || "");
  const [shippingCity, setShippingCity] = useState<string>(initialData?.shippingAddress?.city || "");
  const [shippingState, setShippingState] = useState<string>(initialData?.shippingAddress?.state || "");
  const [shippingPostalCode, setShippingPostalCode] = useState<string>(initialData?.shippingAddress?.postalCode || "");

  // Currency & FX
  const [currency, setCurrency] = useState<string>(initialData?.currency || "USD");
  const [fxRateToINR, setFxRateToINR] = useState<number>(initialData?.fxRateToINR || DEFAULT_CURRENCY_RATES[initialData?.currency || "USD"] || 0.012);
  const [liveFxRates, setLiveFxRates] = useState<Record<string, number>>(DEFAULT_CURRENCY_RATES);
  const [isFetchingFx, setIsFetchingFx] = useState(false);

  // Items
  const [items, setItems] = useState<any[]>(
    initialData?.items && initialData.items.length > 0
      ? initialData.items.map((it: any, idx: number) => {
          const dims = parseRugDimensions(it.size || "8x10");
          const defaultArea = dims.sqFt || 80;
          const parsedPrice = Number(it.unitPrice || it.unitTradePrice || 0);
          return {
            id: it.id || `item_${idx}_${Date.now()}`,
            productId: it.productId || null,
            productName: it.productName || "Bespoke Hand-Knotted Rug",
            sku: it.sku || null,
            imageUrl: it.imageUrl || null,
            description: it.description || null,
            collection: it.collection || null,
            craft: it.craft || "Hand-Knotted",
            quality: it.quality || "100 Knots/sq inch",
            pileHeight: it.pileHeight || "10-12mm",
            areaUnit: it.areaUnit || (it.customSpecs as any)?.areaUnit || "SQ_FT",
            areaValue: it.areaValue ?? (it.customSpecs as any)?.areaValue ?? defaultArea,
            unitAreaRate:
              it.unitAreaRate ??
              (it.customSpecs as any)?.unitAreaRate ??
              (parsedPrice > 0 ? Math.round((parsedPrice / defaultArea) * 100) / 100 : 40),
            approxWeight: it.approxWeight || (it.customSpecs as any)?.approxWeight || "Approx. 28 kg (62 lbs)",
            material: it.material || "Hand-spun New Zealand Wool & Pure Mulberry Silk",
            origin: it.origin || "Handmade in Bhadohi, India",
            hsCode: it.hsCode || null,
            size: it.size || "8' x 10' (240 x 300 cm)",
            shape: it.shape || "Rectangular",
            color: it.color || "Sand / Terracotta",
            isCustom: Boolean(it.isCustom),
            quantity: Number(it.quantity) || 1,
            unitPrice: parsedPrice,
            unitPriceBaseINR: it.unitPriceBaseINR ? Number(it.unitPriceBaseINR) : null,
            lineDiscount: Number(it.lineDiscount || 0),
            leadTimeWeeks: it.leadTimeWeeks || "10-12 Weeks",
            notes: it.notes || null,
          };
        })
      : [
          {
            id: `item_0_${Date.now()}`,
            productId: null,
            productName: "Signature Oushak Hand-Knotted Rug",
            sku: "KR-OSH-01",
            imageUrl: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=800&q=80",
            description: "Master artisan hand-knotted wool and botanical silk area rug",
            collection: "Heritage Revival",
            craft: "Hand-Knotted",
            quality: "300+ KPSI",
            pileHeight: "10-12mm",
            areaUnit: "SQ_FT",
            areaValue: 80,
            unitAreaRate: 40,
            approxWeight: "Approx. 28 kg (62 lbs)",
            material: "New Zealand Wool & Bamboo Silk",
            origin: "Handmade in Bhadohi, India",
            size: '8\' x 10\' (240 x 300 cm)',
            shape: "Rectangular",
            color: "Ivory / Ochre / Slate",
            isCustom: false,
            quantity: 1,
            unitPrice: 3200,
            unitPriceBaseINR: 260000,
            lineDiscount: 0,
            leadTimeWeeks: "Ready to Dispatch (4-7 days)",
            notes: "Available in warehouse inventory",
          },
        ]
  );

  // Pricing & Commercial Terms
  const [discountType, setDiscountType] = useState<string>(initialData?.discountType || "NONE");
  const [discountValue, setDiscountValue] = useState<number>(Number(initialData?.discountValue || 0));
  const [packingCharge, setPackingCharge] = useState<number>(Number(initialData?.packingCharge || 0));
  const [shippingAmount, setShippingAmount] = useState<number>(Number(initialData?.shippingAmount || 0));
  const [insuranceAmount, setInsuranceAmount] = useState<number>(Number(initialData?.insuranceAmount || 0));
  const [taxMode, setTaxMode] = useState<string>(initialData?.taxMode || "EXPORT_ZERO_RATED");
  const [taxRate, setTaxRate] = useState<number>(Number(initialData?.taxRate || 0));
  const [incoterm, setIncoterm] = useState<string>(initialData?.incoterm || "DAP");
  const [deliveryPort, setDeliveryPort] = useState<string>(initialData?.deliveryPort || "");
  const [depositPercent, setDepositPercent] = useState<number>(Number(initialData?.depositPercent || 50));
  const [paymentTerms, setPaymentTerms] = useState<string>(
    initialData?.paymentTerms || "50% advance upon order placement, 50% prior to dispatch from atelier"
  );
  const [validUntil, setValidUntil] = useState<string>(
    initialData?.validUntil
      ? format(new Date(initialData.validUntil), "yyyy-MM-dd")
      : format(addDays(new Date(), 14), "yyyy-MM-dd")
  );
  const [coverNote, setCoverNote] = useState<string>(
    initialData?.coverNote ||
      "Thank you for considering Knotiq Rugs for your bespoke project. Each rug is individually hand-knotted by master artisans in our Bhadohi atelier using pure natural fibers."
  );
  const [termsSnapshot, setTermsSnapshot] = useState<string>(
    initialData?.termsSnapshot ||
      "1. Validity: 14 days from issue date.\n2. Delivery Term: DAP (Buyer responsible for destination customs clearance and local import taxes/VAT if applicable).\n3. Handcrafted Tolerances: Dimensional and color variations of up to ±3% are inherent to authentic handmade weaving.\n4. Returns: 14 days inspection for eligible standard sizes; bespoke/custom commissioned pieces are final sale."
  );

  // 2. Autocomplete States
  const [buyerQuery, setBuyerQuery] = useState("");
  const [buyerSearchResults, setBuyerSearchResults] = useState<any[]>([]);
  const [isSearchingBuyers, setIsSearchingBuyers] = useState(false);

  const [productQuery, setProductQuery] = useState("");
  const [productSearchResults, setProductSearchResults] = useState<any[]>([]);
  const [isSearchingProducts, setIsSearchingProducts] = useState(false);

  // Email Send Modal State
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailRecipient, setEmailRecipient] = useState(buyerEmail);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailCustomMessage, setEmailCustomMessage] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [uploadingItemIndex, setUploadingItemIndex] = useState<number | null>(null);

  // Zoom / View scale
  const [previewZoom, setPreviewZoom] = useState<number>(100);

  // Load initial live FX rates
  useEffect(() => {
    getQuotationLiveRatesAction().then((res) => {
      if (res.success && res.rates) {
        setLiveFxRates(res.rates);
      }
    });
  }, []);

  // Sync email recipient when buyerEmail changes
  useEffect(() => {
    setEmailRecipient(buyerEmail);
    setEmailSubject(`Quotation ${quoteNumber} — Knotiq Rugs Bespoke Atelier`);
  }, [buyerEmail, quoteNumber]);

  // Handle Currency Change
  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    const rate = liveFxRates[newCurrency] || DEFAULT_CURRENCY_RATES[newCurrency] || 1.0;
    setFxRateToINR(rate);

    // Prompt option to recalculate item prices from Base INR
    const shouldRecalc = confirm(
      `Currency switched to ${newCurrency}. Would you like to recalculate unit prices based on base INR amounts at current exchange rate?`
    );
    if (shouldRecalc) {
      setItems((prev) =>
        prev.map((it) => {
          const baseINR = it.unitPriceBaseINR || (currency === "INR" ? it.unitPrice : null);
          if (baseINR) {
            const newUnitPrice = newCurrency === "INR" ? baseINR : Math.round(baseINR * rate * 100) / 100;
            const newAreaRate =
              it.areaValue && it.areaValue > 0
                ? Math.round((newUnitPrice / it.areaValue) * 100) / 100
                : it.unitAreaRate;
            return {
              ...it,
              unitPrice: newUnitPrice,
              unitAreaRate: newAreaRate,
              unitPriceBaseINR: baseINR,
            };
          }
          return it;
        })
      );
    }
  };

  const handleRefreshFxRate = async () => {
    setIsFetchingFx(true);
    try {
      const res = await getQuotationLiveRatesAction();
      if (res.success && res.rates) {
        setLiveFxRates(res.rates);
        const newRate = res.rates[currency] || DEFAULT_CURRENCY_RATES[currency] || 1.0;
        setFxRateToINR(newRate);
        toast.success(`Updated FX rate: 1 INR = ${newRate} ${currency}`);
      } else {
        toast.error("Could not fetch latest rates; using cached values");
      }
    } finally {
      setIsFetchingFx(false);
    }
  };

  // Buyer Search debounce
  useEffect(() => {
    if (!buyerQuery.trim() || buyerQuery.trim().length < 2) {
      setBuyerSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingBuyers(true);
      try {
        const results = await searchBuyersForQuotation(buyerQuery);
        setBuyerSearchResults(results);
      } finally {
        setIsSearchingBuyers(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [buyerQuery]);

  // Product Search debounce
  useEffect(() => {
    if (!productQuery.trim() || productQuery.trim().length < 2) {
      setProductSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingProducts(true);
      try {
        const results = await searchProductsForQuotation(productQuery);
        setProductSearchResults(results);
      } finally {
        setIsSearchingProducts(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [productQuery]);

  // Select Buyer from Autocomplete
  const handleSelectBuyer = (b: any) => {
    setBuyerName(b.name || "");
    setBuyerCompany(b.company || "");
    setBuyerEmail(b.email || "");
    setBuyerPhone(b.phone || "");
    setBuyerCountry(b.country || "US");
    if (b.taxId) setBuyerTaxId(b.taxId);
    if (b.buyerType) setBuyerType(b.buyerType);
    if (b.tradeAccountId) setTradeAccountId(b.tradeAccountId);
    if (b.shippingAddress) {
      setShippingStreet(b.shippingAddress.addressLine1 || "");
      setShippingCity(b.shippingAddress.city || "");
      setShippingState(b.shippingAddress.state || "");
      setShippingPostalCode(b.shippingAddress.postalCode || "");
    }
    setBuyerQuery("");
    setBuyerSearchResults([]);
    toast.success(`Autofilled client details for ${b.name}`);
  };

  // Add Product from Catalog
  const handleAddProductFromCatalog = (product: any, variant: any) => {
    const unitPriceConverted =
      currency === "INR"
        ? variant.price
        : Math.round(variant.price * fxRateToINR * 100) / 100;

    const dims = parseRugDimensions(variant.size);
    const weightEst = estimateRugWeight({ sizeStr: variant.size, craft: product.craft });
    const areaSqFt = dims.sqFt || 80;
    const unitAreaRate = Math.round((unitPriceConverted / areaSqFt) * 100) / 100;

    const newItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      productId: product.id,
      productName: product.name,
      sku: variant.sku || `KR-${product.id.slice(0, 5)}`,
      imageUrl: variant.image || null,
      description: `${product.craft} rug in ${variant.color}`,
      collection: product.collection || null,
      craft: product.craft || "Hand-Knotted",
      quality: "300+ KPSI",
      pileHeight: product.pileHeight || "10-12mm",
      areaUnit: "SQ_FT",
      areaValue: areaSqFt,
      unitAreaRate: unitAreaRate,
      approxWeight: weightEst.formattedText || "Approx. 28 kg (62 lbs)",
      material: product.material,
      origin: "Handmade in Bhadohi, India",
      size: variant.size,
      shape: "Rectangular",
      color: variant.color,
      isCustom: false,
      quantity: 1,
      unitPrice: unitPriceConverted,
      unitPriceBaseINR: variant.price,
      lineDiscount: 0,
      leadTimeWeeks: "10-12 Weeks",
      notes: null,
    };

    setItems((prev) => [...prev, newItem]);
    setProductQuery("");
    setProductSearchResults([]);
    toast.success(`Added ${product.name} (${variant.size})`);
  };

  // Add Custom Bespoke Line
  const handleAddCustomLine = () => {
    const customSize = "9' x 12' (274 x 366 cm)";
    const dims = parseRugDimensions(customSize);
    const weightEst = estimateRugWeight({ sizeStr: customSize, craft: "Hand-Knotted" });
    const areaSqFt = dims.sqFt || 108;
    const baseINR = 280000;
    const unitPriceVal = currency === "INR" ? baseINR : Math.round(baseINR * fxRateToINR * 100) / 100 || 3400;
    const unitAreaRate = Math.round((unitPriceVal / areaSqFt) * 100) / 100;

    const newItem = {
      id: `custom_${Date.now()}`,
      productId: null,
      productName: "Bespoke Custom Rug Commission",
      sku: null,
      imageUrl: null,
      description: "Custom commissioned rug woven to client specifications",
      collection: "Bespoke Atelier",
      craft: "Hand-Knotted",
      quality: "300+ KPSI",
      pileHeight: "12-14mm",
      areaUnit: "SQ_FT",
      areaValue: areaSqFt,
      unitAreaRate: unitAreaRate,
      approxWeight: weightEst.formattedText || "Approx. 38 kg (84 lbs)",
      material: "Pure New Zealand Wool & Natural Silk",
      origin: "Handmade in Bhadohi, India",
      size: customSize,
      shape: "Rectangular",
      color: "Custom Palette",
      isCustom: true,
      quantity: 1,
      unitPrice: unitPriceVal,
      unitPriceBaseINR: baseINR,
      lineDiscount: 0,
      leadTimeWeeks: "12-14 Weeks",
      notes: "Custom strike-off sample included prior to loom mounting",
    };
    setItems((prev) => [...prev, newItem]);
    toast.success("Added bespoke custom rug line");
  };

  // Handle rate per unit area change
  const handleRateChange = (idx: number, rawVal: string) => {
    const rate = parseFloat(rawVal);
    setItems((prev) => {
      const copy = [...prev];
      const it = copy[idx];
      const newRate = isNaN(rate) ? null : rate;
      let newPrice = it.unitPrice;
      if (newRate !== null && it.areaValue && it.areaValue > 0) {
        newPrice = Math.round(newRate * it.areaValue * 100) / 100;
      }
      copy[idx] = {
        ...it,
        unitAreaRate: newRate,
        unitPrice: newPrice,
      };
      return copy;
    });
  };

  // Handle rug area value change
  const handleAreaChange = (idx: number, rawVal: string) => {
    const area = parseFloat(rawVal);
    setItems((prev) => {
      const copy = [...prev];
      const it = copy[idx];
      const newArea = isNaN(area) ? null : area;
      let newPrice = it.unitPrice;
      if (newArea !== null && it.unitAreaRate && it.unitAreaRate > 0) {
        newPrice = Math.round(it.unitAreaRate * newArea * 100) / 100;
      }
      copy[idx] = {
        ...it,
        areaValue: newArea,
        unitPrice: newPrice,
      };
      return copy;
    });
  };

  // Handle unit price change directly
  const handleUnitPriceChange = (idx: number, rawVal: string) => {
    const price = parseFloat(rawVal);
    setItems((prev) => {
      const copy = [...prev];
      const it = copy[idx];
      const newPrice = isNaN(price) ? 0 : price;
      let newRate = it.unitAreaRate;
      if (it.areaValue && it.areaValue > 0) {
        newRate = Math.round((newPrice / it.areaValue) * 100) / 100;
      }
      copy[idx] = {
        ...it,
        unitPrice: newPrice,
        unitAreaRate: newRate,
      };
      return copy;
    });
  };

  // Toggle area unit between SQ_FT and SQ_M with automatic conversion
  const handleToggleAreaUnit = (idx: number, newUnit: "SQ_FT" | "SQ_M") => {
    setItems((prev) => {
      const copy = [...prev];
      const it = copy[idx];
      if (it.areaUnit === newUnit) return copy;

      const currentArea = it.areaValue;
      const currentPrice = it.unitPrice || 0;

      let newArea = currentArea;
      if (currentArea && currentArea > 0) {
        if (newUnit === "SQ_M") {
          newArea = Math.round(currentArea * 0.092903 * 100) / 100;
        } else {
          newArea = Math.round(currentArea * 10.7639 * 10) / 10;
        }
      }

      const newRate =
        newArea && newArea > 0 && currentPrice > 0
          ? Math.round((currentPrice / newArea) * 100) / 100
          : it.unitAreaRate;

      copy[idx] = {
        ...it,
        areaUnit: newUnit,
        areaValue: newArea,
        unitAreaRate: newRate,
      };
      return copy;
    });
  };

  // Auto-calc area from size string
  const handleAutoCalcArea = (idx: number, sizeStr: string, unit: string) => {
    const { sqFt, sqM } = parseRugDimensions(sizeStr);
    const area = unit === "SQ_M" ? sqM : sqFt;
    if (area && area > 0) {
      setItems((prev) => {
        const copy = [...prev];
        const it = copy[idx];
        let newUnitPrice = it.unitPrice;
        let newAreaRate = it.unitAreaRate;

        if (newAreaRate && newAreaRate > 0) {
          newUnitPrice = Math.round(newAreaRate * area * 100) / 100;
        } else if (newUnitPrice && newUnitPrice > 0) {
          newAreaRate = Math.round((newUnitPrice / area) * 100) / 100;
        }

        copy[idx] = {
          ...it,
          areaValue: area,
          areaUnit: unit,
          unitPrice: newUnitPrice,
          unitAreaRate: newAreaRate,
        };
        return copy;
      });
      toast.success(`Calculated area: ${area} ${unit === "SQ_M" ? "m²" : "sq ft"}`);
    } else {
      toast.error("Could not parse dimensions from size. Enter area manually.");
    }
  };

  // Auto-estimate weight based on size and craft
  const handleAutoEstimateWeight = (idx: number, sizeStr: string, areaVal?: number, unit?: string) => {
    const it = items[idx];
    const est = estimateRugWeight({
      sizeStr,
      areaValue: areaVal,
      areaUnit: unit,
      craft: it?.craft,
    });
    if (est.formattedText) {
      handleUpdateItem(idx, "approxWeight", est.formattedText);
      toast.success(`Estimated weight: ${est.formattedText}`);
    } else {
      toast.info("Please enter size (e.g. 8x10 ft) or area to estimate weight.");
    }
  };

  // Remove Item
  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      toast.error("Quotation must have at least one line item.");
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Update Item Field
  const handleUpdateItem = (index: number, field: string, value: any) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Direct File Upload from Device
  const handleDirectFileSelect = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingItemIndex(idx);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadQuotationReferenceImageAction(formData);
      if (!res.success || !res.url) {
        throw new Error(res.error || "Failed to upload file");
      }
      handleUpdateItem(idx, "imageUrl", res.url);
      toast.success("Design reference uploaded successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload image file.");
    } finally {
      setUploadingItemIndex(null);
      e.target.value = "";
    }
  };

  // 3. Deterministic Real-time Pricing Calculation
  const calculation = useMemo(() => {
    return calculateQuoteTotals({
      currency,
      fxRateToINR,
      items: items.map((it) => ({
        productName: it.productName || "Handmade Rug",
        size: it.size || '8x10',
        quantity: Number(it.quantity) || 1,
        unitPrice: Number(it.unitPrice) || 0,
        lineDiscount: Number(it.lineDiscount) || 0,
      })),
      discountType: discountType === "NONE" ? undefined : (discountType as any),
      discountValue: Number(discountValue) || 0,
      packingCharge: Number(packingCharge) || 0,
      shippingAmount: Number(shippingAmount) || 0,
      insuranceAmount: Number(insuranceAmount) || 0,
      taxMode: taxMode as any,
      taxRate: Number(taxRate) || 0,
    });
  }, [items, discountType, discountValue, packingCharge, shippingAmount, insuranceAmount, taxMode, taxRate]);

  // 4. Real-time Live Document HTML Preview
  const previewHtml = useMemo(() => {
    const previewQuote: any = {
      quoteNumber: quoteNumber || "KQ-DRAFT",
      version: version || 1,
      status: status || "DRAFT",
      issueDate: new Date().toISOString(),
      validUntil: validUntil ? new Date(validUntil).toISOString() : new Date().toISOString(),
      buyerName: buyerName || "Valued Client",
      buyerCompany: buyerCompany || null,
      buyerCountry: buyerCountry || "US",
      projectName: projectName || null,
      reference: reference || null,
      currency,
      subtotalAmount: calculation.subtotal,
      discountAmount: calculation.discountAmount,
      packingCharge: calculation.packingCharge,
      shippingAmount: calculation.shippingAmount,
      insuranceAmount: calculation.insuranceAmount,
      taxMode: calculation.taxMode,
      taxRate: calculation.taxRate,
      taxAmount: calculation.taxAmount,
      totalAmount: calculation.grandTotal,
      totalInWords: calculation.totalInWords,
      incoterm,
      incotermDescription: incoterm === "DAP" ? "Delivered at Place (Buyer pays local import VAT/duties)" : incoterm,
      deliveryPort: deliveryPort || null,
      leadTimeWeeks: "10-12 Weeks",
      depositPercent,
      paymentTerms,
      coverNote,
      termsSnapshot,
      shippingAddress: shippingStreet
        ? {
            addressLine1: shippingStreet,
            city: shippingCity,
            state: shippingState,
            postalCode: shippingPostalCode,
            country: buyerCountry,
          }
        : null,
      items: items.map((it) => ({
        id: it.id,
        productName: it.productName,
        imageUrl: it.imageUrl,
        description: it.description,
        craft: it.craft,
        quality: it.quality,
        pileHeight: it.pileHeight,
        areaUnit: it.areaUnit,
        areaValue: it.areaValue,
        unitAreaRate: it.unitAreaRate,
        approxWeight: it.approxWeight,
        customSpecs: {
          areaUnit: it.areaUnit,
          areaValue: it.areaValue,
          unitAreaRate: it.unitAreaRate,
          approxWeight: it.approxWeight,
        },
        material: it.material,
        origin: it.origin,
        size: it.size,
        color: it.color,
        isCustom: it.isCustom,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        lineDiscount: it.lineDiscount,
        lineTotal: Math.max(0, it.quantity * it.unitPrice - (it.lineDiscount || 0)),
        leadTimeWeeks: it.leadTimeWeeks,
        notes: it.notes,
      })),
    };

    return renderQuotationDocumentHtml(previewQuote);
  }, [
    quoteNumber,
    version,
    status,
    validUntil,
    buyerName,
    buyerCompany,
    buyerCountry,
    projectName,
    reference,
    currency,
    calculation,
    incoterm,
    deliveryPort,
    depositPercent,
    paymentTerms,
    coverNote,
    termsSnapshot,
    shippingStreet,
    shippingCity,
    shippingState,
    shippingPostalCode,
    items,
  ]);

  // 5. Save Draft Action
  const handleSaveDraft = async () => {
    if (!buyerName.trim()) {
      toast.error("Please enter a Buyer / Client Name.");
      return;
    }
    if (!buyerEmail.trim() || !buyerEmail.includes("@")) {
      toast.error("Please enter a valid Buyer Email.");
      return;
    }
    if (items.length === 0) {
      toast.error("Please add at least one line item.");
      return;
    }

    const payload = {
      id,
      buyerType: buyerType as any,
      buyerName,
      buyerCompany: buyerCompany || null,
      buyerEmail,
      buyerPhone: buyerPhone || null,
      buyerCountry,
      buyerTaxId: buyerTaxId || null,
      projectName: projectName || null,
      reference: reference || null,
      tradeAccountId: tradeAccountId || null,

      shippingAddress: shippingStreet
        ? {
            addressLine1: shippingStreet,
            city: shippingCity,
            state: shippingState,
            postalCode: shippingPostalCode,
            country: buyerCountry,
          }
        : null,

      currency,
      fxRateToINR,

      items: items.map((it, idx) => ({
        id: it.id?.startsWith("item_") || it.id?.startsWith("custom_") ? undefined : it.id,
        productId: it.productId || null,
        productName: it.productName,
        sku: it.sku || null,
        imageUrl: it.imageUrl || null,
        description: it.description || null,
        collection: it.collection || null,
        craft: it.craft || null,
        quality: it.quality || null,
        pileHeight: it.pileHeight || null,
        unitAreaRate: it.unitAreaRate ? Number(it.unitAreaRate) : null,
        areaUnit: it.areaUnit || "SQ_FT",
        areaValue: it.areaValue ? Number(it.areaValue) : null,
        approxWeight: it.approxWeight || null,
        customSpecs: {
          ...(typeof it.customSpecs === "object" && it.customSpecs ? it.customSpecs : {}),
          unitAreaRate: it.unitAreaRate ? Number(it.unitAreaRate) : null,
          areaUnit: it.areaUnit || "SQ_FT",
          areaValue: it.areaValue ? Number(it.areaValue) : null,
          approxWeight: it.approxWeight || null,
        },
        material: it.material || null,
        origin: it.origin || "Handmade in Bhadohi, India",
        hsCode: it.hsCode || null,
        size: it.size,
        shape: it.shape || null,
        color: it.color || null,
        isCustom: Boolean(it.isCustom),
        quantity: Number(it.quantity) || 1,
        unitPrice: Number(it.unitPrice) || 0,
        unitPriceBaseINR: it.unitPriceBaseINR ? Number(it.unitPriceBaseINR) : null,
        lineDiscount: Number(it.lineDiscount) || 0,
        leadTimeWeeks: it.leadTimeWeeks || null,
        notes: it.notes || null,
        sortOrder: idx,
      })),

      discountType: discountType === "NONE" ? null : (discountType as any),
      discountValue: Number(discountValue) || 0,
      packingCharge: Number(packingCharge) || 0,
      shippingAmount: Number(shippingAmount) || 0,
      insuranceAmount: Number(insuranceAmount) || 0,
      taxMode: taxMode as any,
      taxRate: Number(taxRate) || 0,

      incoterm,
      deliveryPort: deliveryPort || null,
      depositPercent: Number(depositPercent) || 50,
      paymentTerms: paymentTerms || null,
      validUntil: new Date(validUntil).toISOString(),

      coverNote: coverNote || null,
      termsSnapshot: termsSnapshot || null,
    };

    const promise = saveQuotationDraftAction(payload);
    toast.promise(promise, {
      loading: "Saving quotation draft...",
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        const q = (res as any).quote;
        setId(q.id);
        setQuoteNumber(q.quoteNumber);
        setPublicToken(q.publicToken);
        return `Saved quotation ${q.quoteNumber}`;
      },
      error: (err) => err.message || "Failed to save draft",
    });
  };

  // 6. Send Email Action
  const handleSendEmail = async () => {
    if (!id) {
      toast.error("Please save the quotation first before emailing.");
      return;
    }
    if (!emailRecipient || !emailRecipient.includes("@")) {
      toast.error("Please enter a valid recipient email.");
      return;
    }

    setIsSendingEmail(true);
    try {
      const res = await sendQuotationEmailAction(id, {
        customSubject: emailSubject,
        customMessage: emailCustomMessage,
      });

      if (!res.success) {
        throw new Error(res.message || "Failed to send email");
      }

      setStatus("SENT");
      setIsEmailModalOpen(false);
      toast.success(`Quotation email successfully dispatched to ${emailRecipient}`);
    } catch (e: any) {
      toast.error(e.message || "Failed to dispatch email");
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleCopyLink = () => {
    if (!publicToken) {
      toast.error("Save the draft first to generate the public buyer link.");
      return;
    }
    const url = `${window.location.origin}/q/${publicToken}`;
    navigator.clipboard.writeText(url);
    toast.success("Buyer link copied to clipboard");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden bg-background">
      {/* Sticky Top Header Bar */}
      <header className="h-14 border-b bg-card px-4 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/quotations"
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              {quoteNumber}
            </h1>
            {version > 1 && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                Rev v{version}
              </span>
            )}
            <StatusBadge status={status} />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {publicToken && (
            <Button variant="outline" size="sm" onClick={handleCopyLink} className="h-8 gap-1.5 text-xs">
              <Copy className="h-3.5 w-3.5" />
              Copy Link
            </Button>
          )}

          {id && (
            <a href={`/api/admin/quotations/${id}/pdf`} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" />
                View PDF
              </Button>
            </a>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEmailModalOpen(true)}
            disabled={!id || isPending}
            className="h-8 gap-1.5 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            <Send className="h-3.5 w-3.5" />
            Send Email
          </Button>

          <Button
            size="sm"
            onClick={handleSaveDraft}
            disabled={isPending}
            className="h-8 gap-1.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </Button>
        </div>
      </header>

      {/* Main 2-Pane Work Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Pane: Composer Form (Scrollable) */}
        <div className="w-full lg:w-[52%] xl:w-[50%] h-full overflow-y-auto p-5 space-y-6 border-r custom-scrollbar bg-card/40">
          {/* Section 1: Buyer & Project Information */}
          <div className="rounded-lg border bg-card p-4 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b pb-2.5">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Buyer & Client Details
                </h2>
              </div>
              <span className="text-[11px] text-muted-foreground">Required</span>
            </div>

            {/* Quick Autocomplete Search */}
            <div className="relative">
              <Label className="text-xs text-muted-foreground">Quick Autofill (Existing Customers / Trade / Leads)</Label>
              <div className="relative mt-1">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search customer, trade account, or lead name/email..."
                  value={buyerQuery}
                  onChange={(e) => setBuyerQuery(e.target.value)}
                  className="pl-8 text-xs h-8"
                />
              </div>

              {buyerSearchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-popover border rounded-md shadow-lg z-20 max-h-48 overflow-y-auto p-1 divide-y divide-border">
                  {buyerSearchResults.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleSelectBuyer(b)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-muted rounded flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium text-foreground">{b.name} {b.company ? `(${b.company})` : ""}</p>
                        <p className="text-[11px] text-muted-foreground">{b.email} · {b.country}</p>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                        {b.source}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Client Name *</Label>
                <Input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g. Eleanor Vance"
                  className="h-8 text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Company / Studio</Label>
                <Input
                  value={buyerCompany}
                  onChange={(e) => setBuyerCompany(e.target.value)}
                  placeholder="e.g. Vance Interiors LLC"
                  className="h-8 text-xs mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Email Address *</Label>
                <Input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="eleanor@vanceinteriors.com"
                  className="h-8 text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Phone / WhatsApp</Label>
                <Input
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="+1 (415) 555-0192"
                  className="h-8 text-xs mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Buyer Type</Label>
                <Select value={buyerType} onValueChange={setBuyerType}>
                  <SelectTrigger className="h-8 text-xs mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RETAIL">Retail</SelectItem>
                    <SelectItem value="INTERIOR_DESIGNER">Interior Designer</SelectItem>
                    <SelectItem value="WHOLESALE">Wholesale</SelectItem>
                    <SelectItem value="HOSPITALITY">Hospitality</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Destination Country</Label>
                <Input
                  value={buyerCountry}
                  onChange={(e) => setBuyerCountry(e.target.value.toUpperCase())}
                  placeholder="US, GB, AE, DE..."
                  className="h-8 text-xs mt-1 font-mono uppercase"
                />
              </div>
              <div>
                <Label className="text-xs">Tax ID / VAT / GSTIN</Label>
                <Input
                  value={buyerTaxId}
                  onChange={(e) => setBuyerTaxId(e.target.value)}
                  placeholder="Optional VAT/Tax ID"
                  className="h-8 text-xs mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Project / Residence Name</Label>
                <Input
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Aspen Penthouse Suite"
                  className="h-8 text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Buyer's PO / Reference</Label>
                <Input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="e.g. PO-2026-88"
                  className="h-8 text-xs mt-1"
                />
              </div>
            </div>

            {/* Delivery Address */}
            <div className="border-t pt-3 space-y-2">
              <Label className="text-xs font-medium text-foreground">Delivery Address (DAP Destination)</Label>
              <Input
                placeholder="Street address line..."
                value={shippingStreet}
                onChange={(e) => setShippingStreet(e.target.value)}
                className="h-8 text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="City"
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  className="h-8 text-xs"
                />
                <Input
                  placeholder="State / Region"
                  value={shippingState}
                  onChange={(e) => setShippingState(e.target.value)}
                  className="h-8 text-xs"
                />
                <Input
                  placeholder="Postal Code"
                  value={shippingPostalCode}
                  onChange={(e) => setShippingPostalCode(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Currency & Live FX Locking */}
          <div className="rounded-lg border bg-card p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between border-b pb-2">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-emerald-600" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Quote Currency & Locked FX Rate
                </h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefreshFxRate}
                disabled={isFetchingFx}
                className="h-6 text-[11px] gap-1 px-2"
              >
                <RefreshCw className={`h-3 w-3 ${isFetchingFx ? "animate-spin" : ""}`} />
                Refresh Rate
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <Label className="text-xs">Proposal Currency</Label>
                <Select value={currency} onValueChange={handleCurrencyChange}>
                  <SelectTrigger className="h-8 text-xs mt-1 font-semibold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($) — United States Dollar</SelectItem>
                    <SelectItem value="EUR">EUR (€) — Euro</SelectItem>
                    <SelectItem value="GBP">GBP (£) — British Pound</SelectItem>
                    <SelectItem value="AED">AED (AED) — UAE Dirham</SelectItem>
                    <SelectItem value="INR">INR (₹) — Indian Rupee</SelectItem>
                    <SelectItem value="CAD">CAD (C$) — Canadian Dollar</SelectItem>
                    <SelectItem value="AUD">AUD (A$) — Australian Dollar</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Locked FX Rate (1 INR = {currency})</Label>
                <Input
                  type="number"
                  step="0.000001"
                  value={fxRateToINR}
                  onChange={(e) => setFxRateToINR(Number(e.target.value) || 0.012)}
                  className="h-8 text-xs mt-1 font-mono"
                />
              </div>
            </div>

            <div className="rounded bg-muted/50 p-2 text-[11px] text-muted-foreground flex items-center justify-between">
              <span>All line items lock this conversion rate for commercial audit integrity.</span>
              <span className="font-mono text-foreground font-medium">Base Store Currency: INR</span>
            </div>
          </div>

          {/* Section 3: Line Items */}
          <div className="rounded-lg border bg-card p-4 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b pb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Quotation Line Items ({items.length})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAddCustomLine}
                  className="h-7 text-xs gap-1"
                >
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  + Custom Bespoke Rug
                </Button>
              </div>
            </div>

            {/* Catalog Search Bar */}
            <div className="relative">
              <Label className="text-xs text-muted-foreground">Add from Knotiq Rug Catalog</Label>
              <div className="relative mt-1">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search catalog product name or collection..."
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  className="pl-8 text-xs h-8"
                />
              </div>

              {productSearchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-popover border rounded-md shadow-lg z-20 max-h-60 overflow-y-auto p-1 divide-y divide-border">
                  {productSearchResults.map((prod) => (
                    <div key={prod.id} className="p-2 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-foreground">{prod.name}</p>
                        <span className="text-[10px] text-muted-foreground">{prod.craft}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {prod.variants.map((v: any) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => handleAddProductFromCatalog(prod, v)}
                            className="px-2 py-1 text-[11px] rounded border bg-muted/50 hover:bg-primary hover:text-primary-foreground transition-colors text-left flex items-center gap-1.5"
                          >
                            <span>{v.size}</span>
                            <span className="opacity-70">({v.color})</span>
                            <span className="font-semibold num">
                              {currency === "INR" ? `₹${v.price}` : `$${Math.round(v.price * fxRateToINR)}`}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Items List */}
            <div className="space-y-4">
              {items.map((it, idx) => {
                const lineTotal = Math.max(
                  0,
                  (Number(it.quantity) || 1) * (Number(it.unitPrice) || 0) - (Number(it.lineDiscount) || 0)
                );

                return (
                  <div
                    key={it.id || idx}
                    className="rounded-xl border border-border/80 p-4 bg-card/70 shadow-xs space-y-4 relative group"
                  >
                    {/* 1. Header Bar: Line Number, Custom Bespoke Toggle, Product Title, Line Total & Actions */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-border/60">
                      <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
                        <span className="text-xs font-mono font-bold text-muted-foreground bg-muted px-2 py-1 rounded shrink-0">
                          #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateItem(idx, "isCustom", !it.isCustom)}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 shrink-0 ${
                            it.isCustom
                              ? "bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800"
                              : "bg-muted text-muted-foreground border border-border hover:bg-muted/80"
                          }`}
                          title="Toggle Custom Bespoke vs Standard Catalog"
                        >
                          {it.isCustom ? "★ Custom Bespoke" : "Standard Catalog"}
                        </button>
                        <Input
                          value={it.productName}
                          onChange={(e) => handleUpdateItem(idx, "productName", e.target.value)}
                          placeholder="Rug Title / Commission Name"
                          className="h-8 text-xs font-semibold text-foreground bg-background flex-1 min-w-[200px]"
                        />
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                        <div className="text-right">
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Line Total</span>
                          <span className="text-sm font-bold text-foreground font-mono">
                            {currency} {lineTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(idx)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* 2. Buyer Reference Image / Artwork Upload Section */}
                    <div
                      className={`p-3 rounded-lg border ${
                        it.isCustom
                          ? "bg-amber-50/50 border-amber-200/90 dark:bg-amber-950/20 dark:border-amber-900/60"
                          : "bg-muted/30 border-border/70"
                      } space-y-2`}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {it.imageUrl ? (
                            <div className="relative group/img w-14 h-14 shrink-0 rounded-lg border border-border overflow-hidden bg-background shadow-2xs">
                              <img
                                src={it.imageUrl}
                                alt={it.productName || "Rug preview"}
                                className="w-full h-full object-cover"
                              />
                              <a
                                href={it.imageUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="absolute inset-0 bg-black/50 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white"
                                title="Open full image in new tab"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </div>
                          ) : (
                            <div className="w-14 h-14 shrink-0 rounded-lg border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center text-muted-foreground bg-muted/40">
                              <ImagePlus className="h-4 w-4 opacity-50" />
                              <span className="text-[8px] mt-0.5 opacity-70">No image</span>
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Label className="text-xs font-semibold text-foreground">
                                {it.isCustom
                                  ? "Buyer Design Reference / Inspiration CAD"
                                  : "Item Image"}
                              </Label>
                              {it.imageUrl && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300">
                                  ✓ Attached to PDF
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">
                              {it.isCustom
                                ? "Upload client sketch, room photo or CAD artwork. Rendered in quotation & A4 PDF."
                                : "Product thumbnail displayed in the quotation document."}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 flex-wrap">
                          {/* Direct Device File Upload */}
                          <label className="cursor-pointer inline-flex">
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/avif"
                              className="hidden"
                              disabled={uploadingItemIndex === idx}
                              onChange={(e) => handleDirectFileSelect(idx, e)}
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              asChild
                              disabled={uploadingItemIndex === idx}
                              className="h-7 text-xs gap-1 border-primary/40 text-primary hover:bg-primary/10 shrink-0 pointer-events-none"
                            >
                              <span>
                                {uploadingItemIndex === idx ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    <span>Uploading...</span>
                                  </>
                                ) : (
                                  <>
                                    <Upload className="h-3 w-3" />
                                    <span>{it.imageUrl ? "Replace File" : "Choose File"}</span>
                                  </>
                                )}
                              </span>
                            </Button>
                          </label>

                          {/* Cloudinary Upload Widget */}
                          <CldUploadWidget
                            onSuccess={(result: any) => {
                              if (result?.info?.secure_url) {
                                handleUpdateItem(idx, "imageUrl", result.info.secure_url);
                                toast.success("Design reference image uploaded!");
                              }
                            }}
                            uploadPreset="splendid_preset"
                            options={{
                              multiple: false,
                              maxFiles: 1,
                            }}
                          >
                            {({ open }) => (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => open()}
                                className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground shrink-0 border border-border/60"
                                title="Open Cloudinary Media Widget"
                              >
                                <ImagePlus className="h-3 w-3" />
                                <span className="hidden sm:inline">Cloudinary</span>
                              </Button>
                            )}
                          </CldUploadWidget>

                          {it.imageUrl && (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => handleUpdateItem(idx, "imageUrl", null)}
                              className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                              title="Remove image"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Direct URL Input fallback */}
                      <div className="pt-0.5">
                        <Input
                          value={it.imageUrl || ""}
                          onChange={(e) => handleUpdateItem(idx, "imageUrl", e.target.value)}
                          placeholder="Or paste direct image URL (https://...)"
                          className="h-7 text-[11px] font-mono bg-background"
                        />
                      </div>
                    </div>

                    {/* 3. Dimensions & Physical Atelier Specifications */}
                    <div className="rounded-lg border border-border/70 bg-background/50 p-3 space-y-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <Ruler className="h-3.5 w-3.5 text-primary" />
                        <span>Dimensions & Physical Specifications</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <Label className="text-[11px] font-medium text-foreground flex items-center justify-between">
                            <span>Rug Dimensions (ft / cm) *</span>
                            <span className="text-[10px] text-muted-foreground">e.g. 9&apos; x 12&apos; (274 x 366 cm)</span>
                          </Label>
                          <Input
                            value={it.size}
                            onChange={(e) => handleUpdateItem(idx, "size", e.target.value)}
                            placeholder="e.g. 9' x 12' (274 x 366 cm) or 8x10 ft"
                            className="h-8 text-xs mt-1 font-medium"
                          />
                        </div>

                        <div>
                          <Label className="text-[11px] font-medium text-foreground">Color / Palette</Label>
                          <Input
                            value={it.color || ""}
                            onChange={(e) => handleUpdateItem(idx, "color", e.target.value)}
                            placeholder="e.g. Custom Palette / Natural Undyed"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                        <div>
                          <Label className="text-[11px] font-medium text-foreground flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <span>Pile Height</span>
                              <span className="text-[9px] px-1 py-0.2 rounded font-semibold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950 dark:text-amber-300">
                                Manual
                              </span>
                            </span>
                            <span className="text-[10px] text-muted-foreground">Specified in mm</span>
                          </Label>
                          <Input
                            value={it.pileHeight || ""}
                            onChange={(e) => handleUpdateItem(idx, "pileHeight", e.target.value)}
                            placeholder="e.g. 10-12 mm / 8 mm / Low Flatweave"
                            className="h-8 text-xs mt-1 font-medium"
                          />
                        </div>

                        <div>
                          <Label className="text-[11px] font-medium text-foreground flex items-center justify-between">
                            <span>Approx. Finished Weight</span>
                            <button
                              type="button"
                              onClick={() => handleAutoEstimateWeight(idx, it.size, it.areaValue, it.areaUnit)}
                              className="text-[10px] text-primary hover:underline font-semibold flex items-center gap-1"
                              title="Auto estimate weight based on dimensions and weave"
                            >
                              <Scale className="h-3 w-3" />
                              <span>⚡ Auto Estimate</span>
                            </button>
                          </Label>
                          <Input
                            value={it.approxWeight || ""}
                            onChange={(e) => handleUpdateItem(idx, "approxWeight", e.target.value)}
                            placeholder="e.g. Approx. 38 kg (84 lbs)"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 4. Commercial Pricing & Area Rate Engine */}
                    <div className="rounded-lg border border-amber-300/80 bg-amber-50/40 dark:bg-amber-950/20 dark:border-amber-900/60 p-3.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-950 dark:text-amber-200">
                          <Calculator className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Commercial Pricing & Area Rate Engine</span>
                        </div>
                        <span className="text-[10px] font-mono font-medium text-amber-800 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/50 px-2 py-0.5 rounded border border-amber-200/60">
                          Quotation Currency: {currency}
                        </span>
                      </div>

                      {/* Row 1: Area Rate Basis, Rate Input, and Total Area */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <Label className="text-[11px] font-semibold text-foreground">
                            Pricing Unit
                          </Label>
                          <Select
                            value={it.areaUnit || "SQ_FT"}
                            onValueChange={(val: "SQ_FT" | "SQ_M") => handleToggleAreaUnit(idx, val)}
                          >
                            <SelectTrigger className="h-8 text-xs mt-1 bg-background font-medium">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="SQ_FT">Per sq ft (/ sq ft)</SelectItem>
                              <SelectItem value="SQ_M">Per sq meter (/ m²)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-[11px] font-semibold text-foreground">
                            Rate per {it.areaUnit === "SQ_M" ? "m²" : "sq ft"} ({currency})
                          </Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={it.unitAreaRate ?? ""}
                            onChange={(e) => handleRateChange(idx, e.target.value)}
                            placeholder={it.areaUnit === "SQ_M" ? "e.g. 340.00" : "e.g. 31.50"}
                            className="h-8 text-xs mt-1 bg-background font-mono font-medium num"
                          />
                        </div>

                        <div>
                          <Label className="text-[11px] font-semibold text-foreground flex items-center justify-between">
                            <span>Total Area ({it.areaUnit === "SQ_M" ? "m²" : "sq ft"})</span>
                            <button
                              type="button"
                              onClick={() => handleAutoCalcArea(idx, it.size, it.areaUnit || "SQ_FT")}
                              className="text-[10px] text-primary hover:underline font-semibold flex items-center gap-0.5"
                              title="Auto calculate area from size dimensions"
                            >
                              <Wand2 className="h-3 w-3" />
                              <span>⚡ Auto Calc</span>
                            </button>
                          </Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={it.areaValue ?? ""}
                            onChange={(e) => handleAreaChange(idx, e.target.value)}
                            placeholder={it.areaUnit === "SQ_M" ? "e.g. 10.03" : "e.g. 108.00"}
                            className="h-8 text-xs mt-1 bg-background font-mono num"
                          />
                        </div>
                      </div>

                      {/* Row 2: Final Unit Price, Quantity & Line Discount */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1 border-t border-amber-200/60 dark:border-amber-900/40">
                        <div>
                          <Label className="text-[11px] font-semibold text-foreground">
                            Unit Price ({currency}) *
                          </Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={it.unitPrice ?? 0}
                            onChange={(e) => handleUnitPriceChange(idx, e.target.value)}
                            className="h-8 text-xs mt-1 bg-background font-mono font-bold text-foreground num"
                          />
                        </div>

                        <div>
                          <Label className="text-[11px] font-semibold text-foreground">Quantity</Label>
                          <Input
                            type="number"
                            min="1"
                            value={it.quantity ?? 1}
                            onChange={(e) => handleUpdateItem(idx, "quantity", Math.max(1, parseInt(e.target.value, 10) || 1))}
                            className="h-8 text-xs mt-1 bg-background font-mono num"
                          />
                        </div>

                        <div>
                          <Label className="text-[11px] font-semibold text-foreground">Line Discount ({currency})</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={it.lineDiscount ?? 0}
                            onChange={(e) => handleUpdateItem(idx, "lineDiscount", Math.max(0, parseFloat(e.target.value) || 0))}
                            placeholder="0.00"
                            className="h-8 text-xs mt-1 bg-background font-mono num"
                          />
                        </div>
                      </div>

                      {/* Row 3: Live Calculation Hint & Formula Strip */}
                      <div className="rounded-md bg-amber-100/70 dark:bg-amber-950/60 px-3 py-1.5 text-[11px] text-amber-950 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1 border border-amber-200/70 dark:border-amber-900/50">
                        <div className="flex items-center gap-1.5 font-medium flex-wrap">
                          <span>📐 Formula:</span>
                          {it.areaValue && it.unitAreaRate ? (
                            <span>
                              {it.areaValue} {it.areaUnit === "SQ_M" ? "m²" : "sq ft"} × {currency} {it.unitAreaRate} ={" "}
                              <strong className="font-semibold">
                                {currency} {(Math.round(it.areaValue * it.unitAreaRate * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                              </strong>
                            </span>
                          ) : it.areaValue && it.unitPrice ? (
                            <span>
                              {currency} {it.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })} ÷ {it.areaValue} {it.areaUnit === "SQ_M" ? "m²" : "sq ft"} ={" "}
                              <strong className="font-semibold">
                                {currency} {(Math.round((it.unitPrice / it.areaValue) * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })} / {it.areaUnit === "SQ_M" ? "m²" : "sq ft"}
                              </strong>
                            </span>
                          ) : (
                            <span className="opacity-80">Enter Rate and Area (or Unit Price) to compute line pricing</span>
                          )}
                        </div>

                        <div className="text-right font-mono font-bold text-amber-900 dark:text-amber-100 shrink-0">
                          Total: {currency} {lineTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>

                    {/* 5. Atelier Craft, Materials & Production Notes */}
                    <div className="rounded-lg border border-border/70 bg-background/50 p-3 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <Label className="text-[11px] font-medium text-foreground">Material Composition</Label>
                          <Input
                            value={it.material || ""}
                            onChange={(e) => handleUpdateItem(idx, "material", e.target.value)}
                            placeholder="e.g. Wool & Bamboo Silk"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium text-foreground">Craft / Knot Density</Label>
                          <Input
                            value={it.quality || ""}
                            onChange={(e) => handleUpdateItem(idx, "quality", e.target.value)}
                            placeholder="e.g. 300+ KPSI Hand-Knotted"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] font-medium text-foreground">Lead Time</Label>
                          <Input
                            value={it.leadTimeWeeks || ""}
                            onChange={(e) => handleUpdateItem(idx, "leadTimeWeeks", e.target.value)}
                            placeholder="e.g. 10-12 Weeks"
                            className="h-8 text-xs mt-1"
                          />
                        </div>
                      </div>

                      <div className="text-xs pt-1 border-t border-border/50">
                        <Label className="text-[11px] font-medium text-muted-foreground">
                          Artisan Production Notes / Special Weaving Instructions
                        </Label>
                        <Input
                          value={it.notes || ""}
                          onChange={(e) => handleUpdateItem(idx, "notes", e.target.value)}
                          placeholder="e.g. Strike-off sample approval required prior to loom mounting"
                          className="h-8 text-xs mt-1"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 4: Commercial Terms, Incoterms & Taxes */}
          <div className="rounded-lg border bg-card p-4 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2 border-b pb-2">
              <Globe className="h-4 w-4 text-blue-600" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Incoterms, Freight & Taxes
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Incoterm</Label>
                <Select value={incoterm} onValueChange={setIncoterm}>
                  <SelectTrigger className="h-8 text-xs mt-1 font-semibold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DAP">DAP — Delivered at Place (Standard)</SelectItem>
                    <SelectItem value="CIF">CIF — Cost, Insurance & Freight</SelectItem>
                    <SelectItem value="FOB">FOB — Free on Board</SelectItem>
                    <SelectItem value="EXW">EXW — Ex Works (Atelier Bhadohi)</SelectItem>
                    <SelectItem value="DDP">DDP — Delivered Duty Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Destination Port / Airport</Label>
                <Input
                  value={deliveryPort}
                  onChange={(e) => setDeliveryPort(e.target.value)}
                  placeholder="e.g. JFK / Dubai DXB"
                  className="h-8 text-xs mt-1"
                />
              </div>

              <div>
                <Label className="text-xs">Taxation Mode</Label>
                <Select value={taxMode} onValueChange={setTaxMode}>
                  <SelectTrigger className="h-8 text-xs mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXPORT_ZERO_RATED">Export — Zero-Rated 0% (LUT)</SelectItem>
                    <SelectItem value="NONE">None / Exempt (0%)</SelectItem>
                    <SelectItem value="GST_DOMESTIC">Domestic GST (12% / 18%)</SelectItem>
                    <SelectItem value="VAT_DESTINATION">Destination VAT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {taxMode !== "EXPORT_ZERO_RATED" && taxMode !== "NONE" && (
              <div className="w-1/3">
                <Label className="text-xs">Tax Rate (%)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.5"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                  className="h-8 text-xs mt-1 num"
                />
              </div>
            )}

            {/* Freight, Packing, Insurance */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Shipping Charge ({currency})</Label>
                <Input
                  type="number"
                  min="0"
                  value={shippingAmount}
                  onChange={(e) => setShippingAmount(Number(e.target.value) || 0)}
                  placeholder="0 (Free worldwide)"
                  className="h-8 text-xs mt-1 num"
                />
                <span className="text-[10px] text-muted-foreground">Default 0 = Free Delivery</span>
              </div>

              <div>
                <Label className="text-xs">Packing & Crating ({currency})</Label>
                <Input
                  type="number"
                  min="0"
                  value={packingCharge}
                  onChange={(e) => setPackingCharge(Number(e.target.value) || 0)}
                  placeholder="0"
                  className="h-8 text-xs mt-1 num"
                />
              </div>

              <div>
                <Label className="text-xs">Transit Insurance ({currency})</Label>
                <Input
                  type="number"
                  min="0"
                  value={insuranceAmount}
                  onChange={(e) => setInsuranceAmount(Number(e.target.value) || 0)}
                  placeholder="0 (On request)"
                  className="h-8 text-xs mt-1 num"
                />
                <span className="text-[10px] text-muted-foreground">0 = Quoted on request</span>
              </div>
            </div>

            {/* Discount Section */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t">
              <div>
                <Label className="text-xs">Proposal Discount</Label>
                <Select value={discountType} onValueChange={setDiscountType}>
                  <SelectTrigger className="h-8 text-xs mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">No Discount</SelectItem>
                    <SelectItem value="PERCENT">Percentage (%)</SelectItem>
                    <SelectItem value="FIXED">Fixed Amount ({currency})</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {discountType !== "NONE" && (
                <div>
                  <Label className="text-xs">Discount Value ({discountType === "PERCENT" ? "%" : currency})</Label>
                  <Input
                    type="number"
                    min="0"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value) || 0)}
                    className="h-8 text-xs mt-1 num"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Section 5: Terms, Validity & Notes */}
          <div className="rounded-lg border bg-card p-4 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2 border-b pb-2">
              <Calendar className="h-4 w-4 text-purple-600" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Validity & Payment Terms
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Valid Until (Expiry Date)</Label>
                <Input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="h-8 text-xs mt-1 num"
                />
              </div>

              <div>
                <Label className="text-xs">Advance Deposit (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={depositPercent}
                  onChange={(e) => setDepositPercent(Number(e.target.value) || 50)}
                  className="h-8 text-xs mt-1 num"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Payment Schedule / Terms Description</Label>
              <Input
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Personal Cover Note to Client</Label>
              <Textarea
                rows={2}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                className="text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Commercial Terms & Conditions Snapshot</Label>
              <Textarea
                rows={3}
                value={termsSnapshot}
                onChange={(e) => setTermsSnapshot(e.target.value)}
                className="text-xs mt-1 font-mono text-[11px]"
              />
            </div>
          </div>
        </div>

        {/* Right Pane: Live Document Preview (1:1 with PDF) */}
        <div className="hidden lg:flex flex-1 flex-col h-full bg-[#E8E2D9] overflow-hidden">
          {/* Preview Toolbar */}
          <div className="h-10 border-b bg-[#DDD5C7] px-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1B16]">
              <Eye className="h-3.5 w-3.5 text-primary" />
              <span>Live A4 Document Preview</span>
              <span className="text-[10px] text-muted-foreground font-normal">
                (Vector Print Exact Match)
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPreviewZoom((z) => Math.max(50, z - 10))}
                className="h-6 w-6 text-foreground hover:bg-black/10"
              >
                <ZoomOut className="h-3 w-3" />
              </Button>
              <span className="text-[11px] font-mono text-foreground font-semibold px-1">
                {previewZoom}%
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPreviewZoom((z) => Math.min(150, z + 10))}
                className="h-6 w-6 text-foreground hover:bg-black/10"
              >
                <ZoomIn className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPreviewZoom(100)}
                className="h-6 w-6 text-foreground hover:bg-black/10 text-[10px]"
                title="Reset Zoom"
              >
                100%
              </Button>
            </div>
          </div>

          {/* Iframe Viewport Container */}
          <div className="flex-1 overflow-auto p-6 flex justify-center items-start custom-scrollbar">
            <div
              style={{
                transform: `scale(${previewZoom / 100})`,
                transformOrigin: "top center",
                transition: "transform 0.15s ease-out",
                width: "210mm",
                minHeight: "297mm",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              }}
              className="bg-white rounded-xs overflow-hidden shrink-0"
            >
              <iframe
                srcDoc={previewHtml}
                title="Live Quotation Document"
                className="w-full h-full min-h-[297mm] border-0"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Email Dispatch Modal */}
      <Dialog open={isEmailModalOpen} onOpenChange={setIsEmailModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              Send Quotation to Buyer
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs">Recipient Email Address</Label>
              <Input
                type="email"
                value={emailRecipient}
                onChange={(e) => setEmailRecipient(e.target.value)}
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Subject Line</Label>
              <Input
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Personalized Message (Optional)</Label>
              <Textarea
                rows={3}
                placeholder="Include any personal remarks, workshop notes, or shipping details..."
                value={emailCustomMessage}
                onChange={(e) => setEmailCustomMessage(e.target.value)}
                className="text-xs mt-1"
              />
            </div>

            <div className="rounded bg-muted/50 p-2 text-xs text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Includes instant link to online client portal and attached vector A4 PDF.</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsEmailModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSendEmail}
              disabled={isSendingEmail}
              className="gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Send className="h-3.5 w-3.5" />
              {isSendingEmail ? "Dispatching..." : "Send Quotation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
