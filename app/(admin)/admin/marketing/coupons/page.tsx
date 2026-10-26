"use client";

import { useState, useEffect, useCallback } from "react";
import {
    Ticket,
    Plus,
    Copy,
    Download,
    Sparkles,
    Search,
    CheckCircle2,
    XCircle,
    Users,
    TrendingUp,
    IndianRupee,
    Loader2,
    Trash2,
    Edit2,
    History,
    Percent,
    Truck,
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
import {
    getAdminCoupons,
    createCoupon,
    updateCoupon,
    duplicateCoupon,
    toggleCouponActive,
    deleteCoupon,
    bulkGenerateCoupons,
    exportCouponsCsv,
    getCouponById,
} from "@/actions/coupon";

interface CouponItem {
    id: string;
    code: string;
    description: string | null;
    type: "PERCENT" | "FIXED" | "FREE_SHIPPING";
    value: number;
    currency: string;
    minSubtotal: number | null;
    maxDiscount: number | null;
    startsAt: Date | string;
    endsAt: Date | string | null;
    usageLimit: number | null;
    perCustomerLimit: number | null;
    firstOrderOnly: boolean;
    appliesTo: "ALL" | "PRODUCTS" | "COLLECTIONS" | "CATEGORIES";
    targetIds: string[];
    excludeSaleItems: boolean;
    stackable: boolean;
    isActive: boolean;
    isCurrentlyActive: boolean;
    redemptionsCount: number;
    discountGiven: number;
    revenueInfluenced: number;
    createdAt: Date | string;
}

interface CouponKPIs {
    activeCouponsCount: number;
    totalCouponsCount: number;
    totalRedemptions: number;
    totalDiscountGiven: number;
    totalRevenueInfluenced: number;
}

export default function AdminCouponsPage() {
    const [loading, setLoading] = useState(true);
    const [coupons, setCoupons] = useState<CouponItem[]>([]);
    const [kpis, setKpis] = useState<CouponKPIs>({
        activeCouponsCount: 0,
        totalCouponsCount: 0,
        totalRedemptions: 0,
        totalDiscountGiven: 0,
        totalRevenueInfluenced: 0,
    });

    // Filters
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState<"all" | "active" | "expired" | "draft">("all");

    // Dialog states
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isBulkOpen, setIsBulkOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState<CouponItem | null>(null);
    const [redemptionsList, setRedemptionsList] = useState<Array<{
        id: string;
        orderId: string;
        amount: number | string;
        currency: string;
        createdAt: string | Date;
        order?: {
            orderNumber?: string | null;
            totalAmount?: number | null;
        } | null;
        user?: {
            firstName?: string | null;
            lastName?: string | null;
            email?: string | null;
        } | null;
        email?: string | null;
    }>>([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    // Form inputs for Create / Edit
    const [formId, setFormId] = useState<string | null>(null);
    const [formCode, setFormCode] = useState("");
    const [formDescription, setFormDescription] = useState("");
    const [formType, setFormType] = useState<"PERCENT" | "FIXED" | "FREE_SHIPPING">("PERCENT");
    const [formValue, setFormValue] = useState<number>(10);
    const [formMinSubtotal, setFormMinSubtotal] = useState<string>("");
    const [formMaxDiscount, setFormMaxDiscount] = useState<string>("");
    const [formStartsAt, setFormStartsAt] = useState<string>(new Date().toISOString().split("T")[0]);
    const [formEndsAt, setFormEndsAt] = useState<string>("");
    const [formUsageLimit, setFormUsageLimit] = useState<string>("");
    const [formPerCustomerLimit, setFormPerCustomerLimit] = useState<string>("1");
    const [formFirstOrderOnly, setFormFirstOrderOnly] = useState(false);
    const [formAppliesTo, setFormAppliesTo] = useState<"ALL" | "PRODUCTS" | "COLLECTIONS" | "CATEGORIES">("ALL");
    const [formExcludeSaleItems, setFormExcludeSaleItems] = useState(false);
    const [formStackable, setFormStackable] = useState(false);
    const [formIsActive, setFormIsActive] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Bulk Generator states
    const [bulkPrefix, setBulkPrefix] = useState("SUMMER");
    const [bulkCount, setBulkCount] = useState(25);
    const [bulkLength, setBulkLength] = useState(6);
    const [isGenerating, setIsGenerating] = useState(false);

    const loadCoupons = useCallback(async () => {
        setLoading(true);
        const res = await getAdminCoupons({
            search,
            type: typeFilter,
            status: statusFilter,
        });

        if (res.success && res.data) {
            setCoupons(res.data.coupons as unknown as CouponItem[]);
            setKpis(res.data.kpis);
        } else {
            toast.error("Failed to load coupons.");
        }
        setLoading(false);
    }, [search, typeFilter, statusFilter]);

    useEffect(() => {
        const timer = setTimeout(() => {
            void loadCoupons();
        }, 300);
        return () => clearTimeout(timer);
    }, [loadCoupons]);

    const handleOpenCreate = (couponToEdit?: CouponItem) => {
        if (couponToEdit) {
            setFormId(couponToEdit.id);
            setFormCode(couponToEdit.code);
            setFormDescription(couponToEdit.description || "");
            setFormType(couponToEdit.type);
            setFormValue(couponToEdit.value);
            setFormMinSubtotal(couponToEdit.minSubtotal ? String(couponToEdit.minSubtotal) : "");
            setFormMaxDiscount(couponToEdit.maxDiscount ? String(couponToEdit.maxDiscount) : "");
            setFormStartsAt(new Date(couponToEdit.startsAt).toISOString().split("T")[0]);
            setFormEndsAt(couponToEdit.endsAt ? new Date(couponToEdit.endsAt).toISOString().split("T")[0] : "");
            setFormUsageLimit(couponToEdit.usageLimit ? String(couponToEdit.usageLimit) : "");
            setFormPerCustomerLimit(couponToEdit.perCustomerLimit ? String(couponToEdit.perCustomerLimit) : "1");
            setFormFirstOrderOnly(couponToEdit.firstOrderOnly);
            setFormAppliesTo(couponToEdit.appliesTo);
            setFormExcludeSaleItems(couponToEdit.excludeSaleItems);
            setFormStackable(couponToEdit.stackable);
            setFormIsActive(couponToEdit.isActive);
        } else {
            setFormId(null);
            setFormCode("");
            setFormDescription("");
            setFormType("PERCENT");
            setFormValue(10);
            setFormMinSubtotal("");
            setFormMaxDiscount("");
            setFormStartsAt(new Date().toISOString().split("T")[0]);
            setFormEndsAt("");
            setFormUsageLimit("");
            setFormPerCustomerLimit("1");
            setFormFirstOrderOnly(false);
            setFormAppliesTo("ALL");
            setFormExcludeSaleItems(false);
            setFormStackable(false);
            setFormIsActive(true);
        }
        setIsCreateOpen(true);
    };

    const handleSaveCoupon = async () => {
        if (!formCode.trim()) {
            toast.error("Coupon code is required");
            return;
        }

        setIsSaving(true);
        const payload = {
            code: formCode.trim().toUpperCase(),
            description: formDescription.trim() || null,
            type: formType,
            value: Number(formValue),
            currency: "INR",
            minSubtotal: formMinSubtotal ? Number(formMinSubtotal) : null,
            maxDiscount: formMaxDiscount ? Number(formMaxDiscount) : null,
            startsAt: formStartsAt,
            endsAt: formEndsAt || null,
            usageLimit: formUsageLimit ? parseInt(formUsageLimit, 10) : null,
            perCustomerLimit: formPerCustomerLimit ? parseInt(formPerCustomerLimit, 10) : null,
            firstOrderOnly: formFirstOrderOnly,
            appliesTo: formAppliesTo,
            excludeSaleItems: formExcludeSaleItems,
            stackable: formStackable,
            isActive: formIsActive,
        };

        const res = formId
            ? await updateCoupon(formId, payload)
            : await createCoupon(payload);

        if (res.success) {
            toast.success(res.message);
            setIsCreateOpen(false);
            void loadCoupons();
        } else {
            toast.error(res.error || "Failed to save coupon.");
        }
        setIsSaving(false);
    };

    const handleDuplicate = async (id: string) => {
        const res = await duplicateCoupon(id);
        if (res.success) {
            toast.success(res.message);
            void loadCoupons();
        } else {
            toast.error(res.error || "Failed to duplicate coupon.");
        }
    };

    const handleToggleActive = async (id: string, currentState: boolean) => {
        const res = await toggleCouponActive(id, !currentState);
        if (res.success) {
            toast.success(res.message);
            void loadCoupons();
        } else {
            toast.error("Failed to update status.");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this coupon? This cannot be undone.")) {
            return;
        }

        const res = await deleteCoupon(id);
        if (res.success) {
            toast.success(res.message);
            void loadCoupons();
        } else {
            toast.error("Failed to delete coupon.");
        }
    };

    const handleBulkGenerate = async () => {
        setIsGenerating(true);
        const res = await bulkGenerateCoupons({
            prefix: bulkPrefix,
            count: Number(bulkCount),
            codeLength: Number(bulkLength),
            template: {
                description: `Bulk generated batch (${bulkPrefix})`,
                type: formType,
                value: Number(formValue),
                currency: "INR",
                minSubtotal: formMinSubtotal ? Number(formMinSubtotal) : null,
                maxDiscount: formMaxDiscount ? Number(formMaxDiscount) : null,
                startsAt: formStartsAt,
                endsAt: formEndsAt || null,
                usageLimit: 1, // Default single-use voucher
                perCustomerLimit: 1,
                firstOrderOnly: formFirstOrderOnly,
                appliesTo: formAppliesTo,
                excludeSaleItems: formExcludeSaleItems,
                stackable: formStackable,
                isActive: true,
            },
        });

        if (res.success) {
            toast.success(res.message);
            setIsBulkOpen(false);
            void loadCoupons();
        } else {
            toast.error(res.error || "Bulk generation failed.");
        }
        setIsGenerating(false);
    };

    const handleExportCsv = async () => {
        const res = await exportCouponsCsv();
        if (res.success && res.csv) {
            const blob = new Blob([res.csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.setAttribute("href", url);
            link.setAttribute("download", res.filename || "coupons.csv");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success("CSV exported successfully.");
        } else {
            toast.error("Failed to export CSV.");
        }
    };

    const handleViewRedemptions = async (coupon: CouponItem) => {
        setSelectedCoupon(coupon);
        setIsHistoryOpen(true);
        setHistoryLoading(true);
        const res = await getCouponById(coupon.id);
        if (res.success && res.data) {
            setRedemptionsList((res.data.redemptions as any) || []);
        } else {
            toast.error("Failed to load redemption history.");
        }
        setHistoryLoading(false);
    };

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        toast.success(`Copied '${code}' to clipboard`);
    };

    return (
        <div className="space-y-6 pb-12">
            <PageHeader
                title="Coupons & Vouchers"
                description="Create promotional codes, bulk-generate vouchers, set scope & min-spend rules, and track redemption revenue."
                primaryAction={
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            onClick={handleExportCsv}
                            className="flex items-center gap-2"
                        >
                            <Download className="w-4 h-4" />
                            <span>Export CSV</span>
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setIsBulkOpen(true)}
                            className="flex items-center gap-2"
                        >
                            <Sparkles className="w-4 h-4 text-amber-600" />
                            <span>Bulk Generate</span>
                        </Button>
                        <Button
                            onClick={() => handleOpenCreate()}
                            className="bg-stone-900 text-white hover:bg-stone-800 flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Create Coupon</span>
                        </Button>
                    </div>
                }
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-white border-stone-200 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Active Coupons
                        </CardTitle>
                        <Ticket className="w-4 h-4 text-stone-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-stone-900">
                            {kpis.activeCouponsCount}
                        </div>
                        <p className="text-xs text-stone-500 mt-1">
                            {kpis.totalCouponsCount} total codes created
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-stone-200 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Total Redemptions
                        </CardTitle>
                        <Users className="w-4 h-4 text-emerald-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-stone-900">
                            {kpis.totalRedemptions}
                        </div>
                        <p className="text-xs text-stone-500 mt-1">
                            Completed buyer orders
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-stone-200 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Discounts Given
                        </CardTitle>
                        <IndianRupee className="w-4 h-4 text-amber-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-stone-900">
                            ₹{kpis.totalDiscountGiven.toLocaleString("en-IN")}
                        </div>
                        <p className="text-xs text-stone-500 mt-1">
                            Total buyer savings awarded
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-stone-200 shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                            Influenced Revenue
                        </CardTitle>
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-stone-900">
                            ₹{kpis.totalRevenueInfluenced.toLocaleString("en-IN")}
                        </div>
                        <p className="text-xs text-stone-500 mt-1">
                            Orders using promotional codes
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters Toolbar */}
            <Card className="border-stone-200 shadow-xs bg-white">
                <CardContent className="p-4 flex flex-col md:flex-row items-center gap-4">
                    <div className="relative w-full md:w-80">
                        <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
                        <Input
                            placeholder="Search by code or description..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 bg-stone-50/50"
                        />
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger className="w-36">
                                <SelectValue placeholder="Discount Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="PERCENT">Percentage (%)</SelectItem>
                                <SelectItem value="FIXED">Fixed Amount (₹)</SelectItem>
                                <SelectItem value="FREE_SHIPPING">Free Shipping</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={statusFilter} onValueChange={(val: any) => setStatusFilter(val)}>
                            <SelectTrigger className="w-36">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active Now</SelectItem>
                                <SelectItem value="expired">Expired</SelectItem>
                                <SelectItem value="draft">Inactive / Draft</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Coupons Table */}
            <Card className="border-stone-200 shadow-xs bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500 font-semibold">
                            <tr>
                                <th className="px-5 py-3.5">Code</th>
                                <th className="px-5 py-3.5">Discount</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5">Usage</th>
                                <th className="px-5 py-3.5">Min Spend</th>
                                <th className="px-5 py-3.5">Discount Given</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-stone-500">
                                        <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-stone-400" />
                                        Loading coupons...
                                    </td>
                                </tr>
                            ) : coupons.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-stone-500">
                                        No coupons found matching your criteria.
                                    </td>
                                </tr>
                            ) : (
                                coupons.map((c) => (
                                    <tr key={c.id} className="hover:bg-stone-50/60 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => copyCode(c.code)}
                                                    className="font-mono font-bold text-stone-900 bg-stone-100 hover:bg-stone-200 px-2 py-1 rounded-md text-xs flex items-center gap-1.5 transition-colors"
                                                    title="Click to copy code"
                                                >
                                                    <span>{c.code}</span>
                                                    <Copy className="w-3 h-3 text-stone-400" />
                                                </button>
                                                {c.firstOrderOnly && (
                                                    <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200">
                                                        1st Order
                                                    </Badge>
                                                )}
                                            </div>
                                            {c.description && (
                                                <p className="text-xs text-stone-500 mt-1 line-clamp-1">
                                                    {c.description}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 font-medium text-stone-800">
                                            {c.type === "PERCENT" && (
                                                <span className="flex items-center gap-1">
                                                    <Percent className="w-3.5 h-3.5 text-stone-400" />
                                                    {c.value}% OFF
                                                    {c.maxDiscount && (
                                                        <span className="text-xs text-stone-400 font-normal">
                                                            (max ₹{c.maxDiscount.toLocaleString("en-IN")})
                                                        </span>
                                                    )}
                                                </span>
                                            )}
                                            {c.type === "FIXED" && (
                                                <span>₹{c.value.toLocaleString("en-IN")} FLAT OFF</span>
                                            )}
                                            {c.type === "FREE_SHIPPING" && (
                                                <span className="flex items-center gap-1 text-emerald-700">
                                                    <Truck className="w-3.5 h-3.5" />
                                                    Free Shipping
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            {c.isCurrentlyActive ? (
                                                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                                    Active
                                                </Badge>
                                            ) : !c.isActive ? (
                                                <Badge variant="secondary" className="bg-stone-100 text-stone-600">
                                                    Inactive
                                                </Badge>
                                            ) : (
                                                <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200">
                                                    Expired
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-stone-700">
                                            <div className="flex items-center gap-1.5">
                                                <span className="font-semibold">{c.redemptionsCount}</span>
                                                <span className="text-stone-400">/</span>
                                                <span>{c.usageLimit !== null ? c.usageLimit : "∞"}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-stone-600">
                                            {c.minSubtotal ? `₹${c.minSubtotal.toLocaleString("en-IN")}` : "No minimum"}
                                        </td>
                                        <td className="px-5 py-4 font-medium text-stone-900">
                                            ₹{c.discountGiven.toLocaleString("en-IN")}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleViewRedemptions(c)}
                                                    className="text-stone-600 hover:text-stone-900"
                                                    title="View Redemptions"
                                                >
                                                    <History className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDuplicate(c.id)}
                                                    className="text-stone-600 hover:text-stone-900"
                                                    title="Duplicate Coupon"
                                                >
                                                    <Copy className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleOpenCreate(c)}
                                                    className="text-stone-600 hover:text-stone-900"
                                                    title="Edit Coupon"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleToggleActive(c.id, c.isActive)}
                                                    className={c.isActive ? "text-amber-600 hover:text-amber-700" : "text-emerald-600 hover:text-emerald-700"}
                                                    title={c.isActive ? "Deactivate" : "Activate"}
                                                >
                                                    {c.isActive ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDelete(c.id)}
                                                    className="text-red-500 hover:text-red-700"
                                                    title="Delete Coupon"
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

            {/* Create / Edit Coupon Modal */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{formId ? "Edit Coupon" : "Create New Coupon"}</DialogTitle>
                        <DialogDescription>
                            Configure discount value, minimum order criteria, targeting, and usage limits.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Coupon Code *</Label>
                            <Input
                                placeholder="e.g. FESTIVE25"
                                value={formCode}
                                onChange={(e) => setFormCode(e.target.value.toUpperCase())}
                                className="font-mono uppercase font-bold"
                            />
                        </div>

                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Description / Internal Note</Label>
                            <Input
                                placeholder="e.g. Diwali festive campaign 2026"
                                value={formDescription}
                                onChange={(e) => setFormDescription(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Discount Type *</Label>
                            <Select
                                value={formType}
                                onValueChange={(val: "PERCENT" | "FIXED" | "FREE_SHIPPING") => setFormType(val)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="PERCENT">Percentage (%)</SelectItem>
                                    <SelectItem value="FIXED">Fixed Amount (₹)</SelectItem>
                                    <SelectItem value="FREE_SHIPPING">Free Shipping</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label>
                                {formType === "PERCENT" ? "Percentage Value (%) *" : "Fixed Discount Amount (₹) *"}
                            </Label>
                            <Input
                                type="number"
                                min={0}
                                disabled={formType === "FREE_SHIPPING"}
                                value={formType === "FREE_SHIPPING" ? 0 : formValue}
                                onChange={(e) => setFormValue(Number(e.target.value))}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Minimum Subtotal (₹)</Label>
                            <Input
                                type="number"
                                placeholder="Optional (e.g. 50000)"
                                value={formMinSubtotal}
                                onChange={(e) => setFormMinSubtotal(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Max Discount Cap (₹)</Label>
                            <Input
                                type="number"
                                placeholder="Optional for % coupons (e.g. 15000)"
                                disabled={formType !== "PERCENT"}
                                value={formMaxDiscount}
                                onChange={(e) => setFormMaxDiscount(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Valid From Date *</Label>
                            <Input
                                type="date"
                                value={formStartsAt}
                                onChange={(e) => setFormStartsAt(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Valid Until Date (Expiration)</Label>
                            <Input
                                type="date"
                                value={formEndsAt}
                                onChange={(e) => setFormEndsAt(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Total Usage Limit</Label>
                            <Input
                                type="number"
                                placeholder="Blank for unlimited"
                                value={formUsageLimit}
                                onChange={(e) => setFormUsageLimit(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Per Customer Limit</Label>
                            <Input
                                type="number"
                                placeholder="Default 1 per customer"
                                value={formPerCustomerLimit}
                                onChange={(e) => setFormPerCustomerLimit(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label>Applies To</Label>
                            <Select
                                value={formAppliesTo}
                                onValueChange={(val: "ALL" | "PRODUCTS" | "COLLECTIONS" | "CATEGORIES") => setFormAppliesTo(val)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Store Products</SelectItem>
                                    <SelectItem value="PRODUCTS">Specific Products</SelectItem>
                                    <SelectItem value="COLLECTIONS">Specific Collections</SelectItem>
                                    <SelectItem value="CATEGORIES">Specific Categories</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                            <div>
                                <p className="text-sm font-medium text-stone-800">First-Time Buyers Only</p>
                                <p className="text-xs text-stone-500">Only customers with 0 completed orders</p>
                            </div>
                            <Switch checked={formFirstOrderOnly} onCheckedChange={setFormFirstOrderOnly} />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                            <div>
                                <p className="text-sm font-medium text-stone-800">Exclude Sale Items</p>
                                <p className="text-xs text-stone-500">Do not apply on clearance rugs</p>
                            </div>
                            <Switch checked={formExcludeSaleItems} onCheckedChange={setFormExcludeSaleItems} />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                            <div>
                                <p className="text-sm font-medium text-stone-800">Stackable with Auto-Offers</p>
                                <p className="text-xs text-stone-500">Combine with site-wide promotions</p>
                            </div>
                            <Switch checked={formStackable} onCheckedChange={setFormStackable} />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-stone-50 rounded-lg md:col-span-2">
                            <div>
                                <p className="text-sm font-medium text-stone-800">Enable Coupon (Active)</p>
                                <p className="text-xs text-stone-500">Customers can apply immediately</p>
                            </div>
                            <Switch checked={formIsActive} onCheckedChange={setFormIsActive} />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveCoupon}
                            disabled={isSaving}
                            className="bg-stone-900 text-white hover:bg-stone-800"
                        >
                            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                            {formId ? "Save Changes" : "Create Coupon"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Bulk Generator Modal */}
            <Dialog open={isBulkOpen} onOpenChange={setIsBulkOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-amber-600" />
                            <span>Bulk Generate Vouchers</span>
                        </DialogTitle>
                        <DialogDescription>
                            Generate a batch of unique, single-use coupon codes with shared parameters.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2">
                        <div className="space-y-1.5">
                            <Label>Code Prefix (e.g. VIP, INFLUENCER, EVENT)</Label>
                            <Input
                                placeholder="SUMMER"
                                value={bulkPrefix}
                                onChange={(e) => setBulkPrefix(e.target.value.toUpperCase())}
                                className="font-mono uppercase font-bold"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label>Quantity of Codes</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={500}
                                    value={bulkCount}
                                    onChange={(e) => setBulkCount(Number(e.target.value))}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label>Random Characters</Label>
                                <Input
                                    type="number"
                                    min={4}
                                    max={12}
                                    value={bulkLength}
                                    onChange={(e) => setBulkLength(Number(e.target.value))}
                                />
                            </div>
                        </div>

                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                            Example code: <strong>{bulkPrefix || "CODE"}-X7K9M2</strong>
                            <br />
                            Each voucher will be created as 1-time usage per customer.
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsBulkOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleBulkGenerate}
                            disabled={isGenerating}
                            className="bg-amber-700 text-white hover:bg-amber-800"
                        >
                            {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                            Generate {bulkCount} Coupons
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Redemptions History Sheet / Modal */}
            <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <History className="w-5 h-5 text-stone-600" />
                            <span>Redemption History: {selectedCoupon?.code}</span>
                        </DialogTitle>
                        <DialogDescription>
                            All completed orders and buyers who applied this coupon code.
                        </DialogDescription>
                    </DialogHeader>

                    {historyLoading ? (
                        <div className="py-12 text-center">
                            <Loader2 className="w-6 h-6 animate-spin mx-auto text-stone-400 mb-2" />
                            Loading redemptions...
                        </div>
                    ) : redemptionsList.length === 0 ? (
                        <div className="py-12 text-center text-stone-500">
                            No customers have redeemed this coupon yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500">
                                    <tr>
                                        <th className="py-2.5 px-3">Order #</th>
                                        <th className="py-2.5 px-3">Customer</th>
                                        <th className="py-2.5 px-3">Discount</th>
                                        <th className="py-2.5 px-3">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                    {redemptionsList.map((r) => (
                                        <tr key={r.id}>
                                            <td className="py-2.5 px-3 font-mono font-medium text-stone-900">
                                                {r.order?.orderNumber || r.orderId.substring(0, 8)}
                                            </td>
                                            <td className="py-2.5 px-3 text-stone-700">
                                                {r.user ? `${r.user.firstName || ""} ${r.user.lastName || ""} (${r.user.email})` : (r.email || "Guest")}
                                            </td>
                                            <td className="py-2.5 px-3 font-semibold text-emerald-700">
                                                -₹{Number(r.amount).toLocaleString("en-IN")}
                                            </td>
                                            <td className="py-2.5 px-3 text-stone-500 text-xs">
                                                {new Date(r.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsHistoryOpen(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
