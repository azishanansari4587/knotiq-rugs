"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
    Sparkles,
    Plus,
    Zap,
    ExternalLink,
    Search,
    Loader2,
    Edit2,
    Trash2,
    CheckCircle2,
    XCircle,
    Percent,
    ArrowUpRight,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
    getAdminOffers,
    createOffer,
    updateOffer,
    toggleOfferActive,
    deleteOffer,
} from "@/actions/offer";

interface OfferItem {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    validFrom: Date | string;
    validUntil: Date | string;
    productIds: string[];
    collectionIds: string[];
    image: string | null;
    bannerText: string | null;
    terms: string | null;
    isActive: boolean;
    autoApply: boolean;
    stackable: boolean;
    priority: number;
    minSubtotal: number | null;
    isCurrentlyActive: boolean;
    createdAt: Date | string;
}

export default function AdminOffersPage() {
    const [loading, setLoading] = useState(true);
    const [offers, setOffers] = useState<OfferItem[]>([]);
    const [kpis, setKpis] = useState({
        totalOffers: 0,
        activeCount: 0,
        autoApplyCount: 0,
    });
    const [search, setSearch] = useState("");

    // Create / Edit modal state
    const [isOpen, setIsOpen] = useState(false);
    const [formId, setFormId] = useState<string | null>(null);
    const [formTitle, setFormTitle] = useState("");
    const [formSlug, setFormSlug] = useState("");
    const [formDescription, setFormDescription] = useState("");
    const [formDiscountType, setFormDiscountType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
    const [formDiscountValue, setFormDiscountValue] = useState<number>(10);
    const [formValidFrom, setFormValidFrom] = useState<string>(new Date().toISOString().split("T")[0]);
    const [formValidUntil, setFormValidUntil] = useState<string>("");
    const [formAutoApply, setFormAutoApply] = useState(true);
    const [formStackable, setFormStackable] = useState(false);
    const [formPriority, setFormPriority] = useState<number>(1);
    const [formMinSubtotal, setFormMinSubtotal] = useState<string>("");
    const [formBannerText, setFormBannerText] = useState("");
    const [formImageUrl, setFormImageUrl] = useState("");
    const [formTerms, setFormTerms] = useState("");
    const [formIsActive, setFormIsActive] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const loadOffers = useCallback(async () => {
        setLoading(true);
        const res = await getAdminOffers();
        if (res.success && res.data) {
            setOffers(res.data.offers as unknown as OfferItem[]);
            setKpis(res.data.kpis);
        } else {
            toast.error("Failed to load offers.");
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        let active = true;
        getAdminOffers().then((res) => {
            if (!active) return;
            if (res.success && res.data) {
                setOffers(res.data.offers as unknown as OfferItem[]);
                setKpis(res.data.kpis);
            }
            setLoading(false);
        });
        return () => {
            active = false;
        };
    }, []);

    const handleOpenCreate = (offerToEdit?: OfferItem) => {
        if (offerToEdit) {
            setFormId(offerToEdit.id);
            setFormTitle(offerToEdit.title);
            setFormSlug(offerToEdit.slug);
            setFormDescription(offerToEdit.description || "");
            setFormDiscountType(offerToEdit.discountType);
            setFormDiscountValue(offerToEdit.discountValue);
            setFormValidFrom(new Date(offerToEdit.validFrom).toISOString().split("T")[0]);
            setFormValidUntil(new Date(offerToEdit.validUntil).toISOString().split("T")[0]);
            setFormAutoApply(offerToEdit.autoApply);
            setFormStackable(offerToEdit.stackable);
            setFormPriority(offerToEdit.priority);
            setFormMinSubtotal(offerToEdit.minSubtotal ? String(offerToEdit.minSubtotal) : "");
            setFormBannerText(offerToEdit.bannerText || "");
            setFormImageUrl(offerToEdit.image || "");
            setFormTerms(offerToEdit.terms || "");
            setFormIsActive(offerToEdit.isActive);
        } else {
            setFormId(null);
            setFormTitle("");
            setFormSlug("");
            setFormDescription("");
            setFormDiscountType("PERCENTAGE");
            setFormDiscountValue(10);
            setFormValidFrom(new Date().toISOString().split("T")[0]);
            // Default 30 days valid
            const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
            setFormValidUntil(nextMonth.toISOString().split("T")[0]);
            setFormAutoApply(true);
            setFormStackable(false);
            setFormPriority(1);
            setFormMinSubtotal("");
            setFormBannerText("");
            setFormImageUrl("");
            setFormTerms("");
            setFormIsActive(true);
        }
        setIsOpen(true);
    };

    const handleTitleChange = (val: string) => {
        setFormTitle(val);
        if (!formId) {
            // Auto-slug
            setFormSlug(
                val
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-+|-+$/g, "")
            );
        }
    };

    const handleSaveOffer = async () => {
        if (!formTitle.trim() || !formSlug.trim()) {
            toast.error("Title and slug are required");
            return;
        }

        if (!formValidUntil) {
            toast.error("Valid until date is required");
            return;
        }

        setIsSaving(true);
        const payload = {
            title: formTitle.trim(),
            slug: formSlug.trim().toLowerCase(),
            description: formDescription.trim() || null,
            discountType: formDiscountType,
            discountValue: Number(formDiscountValue),
            validFrom: formValidFrom,
            validUntil: formValidUntil,
            autoApply: formAutoApply,
            stackable: formStackable,
            priority: Number(formPriority),
            minSubtotal: formMinSubtotal ? Number(formMinSubtotal) : null,
            bannerText: formBannerText.trim() || null,
            image: formImageUrl.trim() || null,
            terms: formTerms.trim() || null,
            isActive: formIsActive,
        };

        const res = formId
            ? await updateOffer(formId, payload)
            : await createOffer(payload);

        if (res.success) {
            toast.success(res.message);
            setIsOpen(false);
            void loadOffers();
        } else {
            toast.error(res.error || "Failed to save offer.");
        }
        setIsSaving(false);
    };

    const handleToggleActive = async (id: string, currentState: boolean) => {
        const res = await toggleOfferActive(id, !currentState);
        if (res.success) {
            toast.success(res.message);
            void loadOffers();
        } else {
            toast.error("Failed to update status.");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this promotional offer? It will no longer apply in cart or show on product pages.")) {
            return;
        }

        const res = await deleteOffer(id);
        if (res.success) {
            toast.success(res.message);
            void loadOffers();
        } else {
            toast.error("Failed to delete offer.");
        }
    };

    const filteredOffers = offers.filter((o) =>
        o.title.toLowerCase().includes(search.toLowerCase()) ||
        o.slug.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 pb-12">
            <PageHeader
                title="Promotions & Automatic Offers"
                description="Manage storewide seasonal campaigns, automatic cart discounts, landing banners (/offers/[slug]), and product badges."
                primaryAction={
                    <Button
                        onClick={() => handleOpenCreate()}
                        className="bg-stone-900 text-white hover:bg-stone-800 flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Create Promotion</span>
                    </Button>
                }
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="bg-white border-stone-200 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Active Promotions
                        </CardTitle>
                        <Sparkles className="w-4 h-4 text-amber-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-stone-900">
                            {kpis.activeCount}
                        </div>
                        <p className="text-xs text-stone-500 mt-1">
                            {kpis.totalOffers} total campaigns configured
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-stone-200 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Auto-Applied in Cart
                        </CardTitle>
                        <Zap className="w-4 h-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-stone-900">
                            {kpis.autoApplyCount}
                        </div>
                        <p className="text-xs text-stone-500 mt-1">
                            Applied automatically without coupon entry
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-stone-200 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Storefront Landing Pages
                        </CardTitle>
                        <ArrowUpRight className="w-4 h-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-stone-900">
                            {offers.length}
                        </div>
                        <p className="text-xs text-stone-500 mt-1">
                            Available at <code className="text-stone-700">/offers/[slug]</code>
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Toolbar */}
            <Card className="border-stone-200 shadow-xs bg-white">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="relative w-full md:w-80">
                        <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
                        <Input
                            placeholder="Search campaigns by title or slug..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 bg-stone-50/50"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Offers Table */}
            <Card className="border-stone-200 shadow-xs bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500 font-semibold">
                            <tr>
                                <th className="px-5 py-3.5">Campaign</th>
                                <th className="px-5 py-3.5">Discount</th>
                                <th className="px-5 py-3.5">Mode</th>
                                <th className="px-5 py-3.5">Priority</th>
                                <th className="px-5 py-3.5">Validity</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-stone-500">
                                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-stone-400" />
                                        Loading offers...
                                    </td>
                                </tr>
                            ) : filteredOffers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-stone-500">
                                        No offers found. Click &quot;Create Promotion&quot; to add one.
                                    </td>
                                </tr>
                            ) : (
                                filteredOffers.map((o) => (
                                    <tr key={o.id} className="hover:bg-stone-50/60 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                                                <span>{o.title}</span>
                                                <Link
                                                    href={`/offers/${o.slug}`}
                                                    target="_blank"
                                                    className="text-stone-400 hover:text-stone-600 inline-flex items-center"
                                                    title="View public landing page"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </Link>
                                            </div>
                                            <div className="text-xs text-stone-500 font-mono mt-0.5">
                                                /offers/{o.slug}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 font-medium text-stone-800">
                                            {o.discountType === "PERCENTAGE" ? (
                                                <span className="flex items-center gap-1">
                                                    <Percent className="w-3.5 h-3.5 text-stone-400" />
                                                    {o.discountValue}% OFF
                                                </span>
                                            ) : (
                                                <span>₹{o.discountValue.toLocaleString("en-IN")} FLAT OFF</span>
                                            )}
                                            {o.minSubtotal && (
                                                <div className="text-xs text-stone-400 font-normal">
                                                    Min ₹{o.minSubtotal.toLocaleString("en-IN")}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex flex-col gap-1">
                                                {o.autoApply ? (
                                                    <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[10px] w-fit">
                                                        ⚡ Auto-Apply
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-[10px] w-fit">
                                                        Landing Only
                                                    </Badge>
                                                )}
                                                {o.stackable && (
                                                    <span className="text-[11px] text-stone-500">
                                                        Stackable
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 font-mono font-medium text-stone-700">
                                            {o.priority}
                                        </td>
                                        <td className="px-5 py-4 text-xs text-stone-600">
                                            <div>{new Date(o.validFrom).toLocaleDateString()}</div>
                                            <div className="text-stone-400">to {new Date(o.validUntil).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-5 py-4">
                                            {o.isCurrentlyActive ? (
                                                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                                    Active
                                                </Badge>
                                            ) : !o.isActive ? (
                                                <Badge variant="secondary" className="bg-stone-100 text-stone-600">
                                                    Inactive
                                                </Badge>
                                            ) : (
                                                <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200">
                                                    Expired
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleOpenCreate(o)}
                                                    className="text-stone-600 hover:text-stone-900"
                                                    title="Edit Offer"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleToggleActive(o.id, o.isActive)}
                                                    className={o.isActive ? "text-amber-600 hover:text-amber-700" : "text-emerald-600 hover:text-emerald-700"}
                                                    title={o.isActive ? "Deactivate" : "Activate"}
                                                >
                                                    {o.isActive ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDelete(o.id)}
                                                    className="text-red-500 hover:text-red-700"
                                                    title="Delete Offer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Create / Edit Offer Modal */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{formId ? "Edit Promotion" : "Create Promotional Campaign"}</DialogTitle>
                        <DialogDescription>
                            Configure discount value, auto-apply behavior, storefront landing page, and priority.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Campaign Title *</Label>
                            <Input
                                placeholder="e.g. Royal Diwali Festive Atelier Collection"
                                value={formTitle}
                                onChange={(e) => handleTitleChange(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Public Landing Page Slug *</Label>
                            <div className="flex items-center">
                                <span className="bg-stone-100 border border-r-0 border-stone-200 rounded-l-md px-3 py-2 text-xs text-stone-500 font-mono">
                                    /offers/
                                </span>
                                <Input
                                    placeholder="diwali-2026"
                                    value={formSlug}
                                    onChange={(e) => setFormSlug(e.target.value.toLowerCase())}
                                    className="rounded-l-none font-mono"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Marketing Description / Subtitle</Label>
                            <Textarea
                                placeholder="Details about this collection offer..."
                                value={formDescription}
                                onChange={(e) => setFormDescription(e.target.value)}
                                rows={2}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Discount Type *</Label>
                            <Select
                                value={formDiscountType}
                                onValueChange={(val: "PERCENTAGE" | "FIXED") => setFormDiscountType(val)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                                    <SelectItem value="FIXED">Fixed Amount (₹)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label>
                                {formDiscountType === "PERCENTAGE" ? "Discount Percentage (%) *" : "Discount Amount (₹) *"}
                            </Label>
                            <Input
                                type="number"
                                min={0}
                                value={formDiscountValue}
                                onChange={(e) => setFormDiscountValue(Number(e.target.value))}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Valid From Date *</Label>
                            <Input
                                type="date"
                                value={formValidFrom}
                                onChange={(e) => setFormValidFrom(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Valid Until Date (Expiration) *</Label>
                            <Input
                                type="date"
                                value={formValidUntil}
                                onChange={(e) => setFormValidUntil(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Evaluation Priority</Label>
                            <Input
                                type="number"
                                placeholder="Higher number = higher precedence"
                                value={formPriority}
                                onChange={(e) => setFormPriority(Number(e.target.value))}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Minimum Subtotal (₹)</Label>
                            <Input
                                type="number"
                                placeholder="Optional (e.g. 100000)"
                                value={formMinSubtotal}
                                onChange={(e) => setFormMinSubtotal(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Banner Announcement Text</Label>
                            <Input
                                placeholder="e.g. Complimentary shipping and 15% savings across all silk carpets"
                                value={formBannerText}
                                onChange={(e) => setFormBannerText(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Banner / Cover Image URL</Label>
                            <Input
                                placeholder="https://res.cloudinary.com/..."
                                value={formImageUrl}
                                onChange={(e) => setFormImageUrl(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                            <div>
                                <p className="text-sm font-medium text-stone-800">Auto-Apply in Cart</p>
                                <p className="text-xs text-stone-500">Automatically deduct without code</p>
                            </div>
                            <Switch checked={formAutoApply} onCheckedChange={setFormAutoApply} />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                            <div>
                                <p className="text-sm font-medium text-stone-800">Stackable</p>
                                <p className="text-xs text-stone-500">Combine with other promotions</p>
                            </div>
                            <Switch checked={formStackable} onCheckedChange={setFormStackable} />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg md:col-span-2">
                            <div>
                                <p className="text-sm font-medium text-stone-800">Campaign Active</p>
                                <p className="text-xs text-stone-500">Enable on storefront and in pricing engine</p>
                            </div>
                            <Switch checked={formIsActive} onCheckedChange={setFormIsActive} />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveOffer}
                            disabled={isSaving}
                            className="bg-stone-900 text-white hover:bg-stone-800"
                        >
                            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                            {formId ? "Save Changes" : "Create Campaign"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
