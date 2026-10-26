"use client";

import { useState, useEffect, useCallback } from "react";
import {
    Truck,
    Plus,
    Trash2,
    Edit3,
    ShieldCheck,
    CheckCircle2,
    Clock,
    AlertCircle,
    Info,
    RefreshCw,
    Globe2,
    DollarSign,
    Layers,
    Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
    getShippingZonesAdmin,
    createShippingZone,
    updateShippingZone,
    deleteShippingZone,
    createShippingRate,
    updateShippingRate,
    deleteShippingRate,
    seedDefaultShippingZones,
    type SerializedShippingZone,
    type SerializedShippingRate,
} from "@/actions/shipping-settings";

export default function ShippingSettingsPage() {
    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);
    const [zones, setZones] = useState<SerializedShippingZone[]>([]);

    // Zone Modal / Form State
    const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
    const [zoneFormOpen, setZoneFormOpen] = useState(false);
    const [zoneName, setZoneName] = useState("");
    const [zoneCountriesText, setZoneCountriesText] = useState("");
    const [zoneIsActive, setZoneIsActive] = useState(true);
    const [savingZone, setSavingZone] = useState(false);

    // Rate Modal / Form State
    const [activeZoneForRate, setActiveZoneForRate] = useState<string | null>(null);
    const [editingRateId, setEditingRateId] = useState<string | null>(null);
    const [rateFormOpen, setRateFormOpen] = useState(false);
    const [rateName, setRateName] = useState("");
    const [rateType, setRateType] = useState<"FLAT" | "QUOTE" | "WEIGHT" | "SUBTOTAL">("FLAT");
    const [ratePrice, setRatePrice] = useState<number>(0);
    const [rateCurrency, setRateCurrency] = useState("INR");
    const [rateFreeOver, setRateFreeOver] = useState<string>("");
    const [rateEtaMin, setRateEtaMin] = useState<string>("3");
    const [rateEtaMax, setRateEtaMax] = useState<string>("7");
    const [rateInsurance, setRateInsurance] = useState("Complimentary all-risk transit cargo insurance");
    const [rateDescription, setRateDescription] = useState("");
    const [rateRequiresQuote, setRateRequiresQuote] = useState(false);
    const [rateSortOrder, setRateSortOrder] = useState<number>(0);
    const [savingRate, setSavingRate] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getShippingZonesAdmin();
            if (res.success && res.zones) {
                setZones(res.zones);
            } else {
                toast.error(res.error || "Failed to load shipping zones");
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to load shipping zones");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Handle Seed
    const handleSeedDefaults = async () => {
        if (!confirm("Seed default shipping zones (Domestic India, GCC / Middle East, North America, Europe & UK, Rest of World)? Existing matching zones will be preserved.")) {
            return;
        }
        setSeeding(true);
        try {
            const res = await seedDefaultShippingZones();
            if (res.success) {
                toast.success(`Seeded statutory default shipping zones (${res.count} zones processed)`);
                await loadData();
            } else {
                toast.error(res.error || "Failed to seed defaults");
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to seed defaults");
        } finally {
            setSeeding(false);
        }
    };

    // Open Zone Form
    const handleOpenZoneForm = (zone?: SerializedShippingZone) => {
        if (zone) {
            setEditingZoneId(zone.id);
            setZoneName(zone.name);
            setZoneCountriesText(zone.countries.join(", "));
            setZoneIsActive(zone.isActive);
        } else {
            setEditingZoneId(null);
            setZoneName("");
            setZoneCountriesText("");
            setZoneIsActive(true);
        }
        setZoneFormOpen(true);
    };

    // Save Zone
    const handleSaveZone = async (e: React.FormEvent) => {
        e.preventDefault();
        const countries = zoneCountriesText
            .split(/[,;\s]+/)
            .map((c) => c.trim().toUpperCase())
            .filter((c) => c.length === 2);

        if (!zoneName.trim()) {
            toast.error("Zone name is required");
            return;
        }
        if (countries.length === 0) {
            toast.error("Please enter at least one valid 2-letter ISO country code (e.g. IN, US, GB, AE)");
            return;
        }

        setSavingZone(true);
        try {
            if (editingZoneId) {
                const res = await updateShippingZone(editingZoneId, {
                    name: zoneName.trim(),
                    countries,
                    isActive: zoneIsActive,
                });
                if (res.success) {
                    toast.success("Zone updated successfully");
                    setZoneFormOpen(false);
                    await loadData();
                } else {
                    toast.error(res.error || "Failed to update zone");
                }
            } else {
                const res = await createShippingZone({
                    name: zoneName.trim(),
                    countries,
                    isActive: zoneIsActive,
                });
                if (res.success) {
                    toast.success("Zone created successfully");
                    setZoneFormOpen(false);
                    await loadData();
                } else {
                    toast.error(res.error || "Failed to create zone");
                }
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to save zone");
        } finally {
            setSavingZone(false);
        }
    };

    // Delete Zone
    const handleDeleteZone = async (zoneId: string, name: string) => {
        if (!confirm(`Delete zone "${name}" and all its associated rates? This action cannot be undone.`)) {
            return;
        }
        try {
            const res = await deleteShippingZone(zoneId);
            if (res.success) {
                toast.success("Zone deleted");
                await loadData();
            } else {
                toast.error(res.error || "Failed to delete zone");
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to delete zone");
        }
    };

    // Open Rate Form
    const handleOpenRateForm = (zoneId: string, rate?: SerializedShippingRate) => {
        setActiveZoneForRate(zoneId);
        if (rate) {
            setEditingRateId(rate.id);
            setRateName(rate.name);
            setRateType(rate.type);
            setRatePrice(rate.price);
            setRateCurrency(rate.currency);
            setRateFreeOver(rate.freeOver !== null ? String(rate.freeOver) : "");
            setRateEtaMin(rate.etaMinDays !== null ? String(rate.etaMinDays) : "");
            setRateEtaMax(rate.etaMaxDays !== null ? String(rate.etaMaxDays) : "");
            setRateInsurance(rate.insuranceText || "");
            setRateDescription(rate.description || "");
            setRateRequiresQuote(rate.requiresQuote);
            setRateSortOrder(rate.sortOrder);
        } else {
            setEditingRateId(null);
            setRateName("Insured White-Glove Courier");
            setRateType("FLAT");
            setRatePrice(0);
            setRateCurrency("INR");
            setRateFreeOver("");
            setRateEtaMin("4");
            setRateEtaMax("8");
            setRateInsurance("Full transit cargo replacement guarantee");
            setRateDescription("Direct bespoke air-express dispatch from Bhadohi atelier with real-time tracking");
            setRateRequiresQuote(false);
            setRateSortOrder(0);
        }
        setRateFormOpen(true);
    };

    // Save Rate
    const handleSaveRate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeZoneForRate) return;

        if (!rateName.trim()) {
            toast.error("Rate name is required");
            return;
        }

        const freeOverNum = rateFreeOver.trim() !== "" ? parseFloat(rateFreeOver) : null;
        const etaMinNum = rateEtaMin.trim() !== "" ? parseInt(rateEtaMin, 10) : null;
        const etaMaxNum = rateEtaMax.trim() !== "" ? parseInt(rateEtaMax, 10) : null;

        setSavingRate(true);
        try {
            if (editingRateId) {
                const res = await updateShippingRate(editingRateId, {
                    name: rateName.trim(),
                    type: rateType,
                    price: ratePrice,
                    currency: rateCurrency,
                    freeOver: freeOverNum,
                    etaMinDays: etaMinNum,
                    etaMaxDays: etaMaxNum,
                    insuranceText: rateInsurance.trim() || null,
                    description: rateDescription.trim() || null,
                    requiresQuote: rateRequiresQuote,
                    sortOrder: rateSortOrder,
                });
                if (res.success) {
                    toast.success("Rate updated successfully");
                    setRateFormOpen(false);
                    await loadData();
                } else {
                    toast.error(res.error || "Failed to update rate");
                }
            } else {
                const res = await createShippingRate({
                    zoneId: activeZoneForRate,
                    name: rateName.trim(),
                    type: rateType,
                    price: ratePrice,
                    currency: rateCurrency,
                    freeOver: freeOverNum,
                    etaMinDays: etaMinNum,
                    etaMaxDays: etaMaxNum,
                    insuranceText: rateInsurance.trim() || null,
                    description: rateDescription.trim() || null,
                    requiresQuote: rateRequiresQuote,
                    sortOrder: rateSortOrder,
                });
                if (res.success) {
                    toast.success("Rate created successfully");
                    setRateFormOpen(false);
                    await loadData();
                } else {
                    toast.error(res.error || "Failed to create rate");
                }
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to save rate");
        } finally {
            setSavingRate(false);
        }
    };

    // Delete Rate
    const handleDeleteRate = async (rateId: string, name: string) => {
        if (!confirm(`Delete shipping rate "${name}"?`)) return;
        try {
            const res = await deleteShippingRate(rateId);
            if (res.success) {
                toast.success("Rate deleted");
                await loadData();
            } else {
                toast.error(res.error || "Failed to delete rate");
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to delete rate");
        }
    };

    return (
        <div className="space-y-6 pb-16">
            <PageHeader
                title="Shipping & Fulfillment Zones"
                description="Manage global destination zones, tiered delivery rates, ETAs, cargo insurance policies, and custom rug freight requirements."
            >
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        onClick={handleSeedDefaults}
                        disabled={seeding || loading}
                        className="gap-2"
                    >
                        {seeding ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                            <Sparkles className="h-4 w-4 text-amber-500" />
                        )}
                        Seed Statutory Default Zones
                    </Button>
                    <Button
                        onClick={() => handleOpenZoneForm()}
                        className="gap-2 bg-[var(--primary)] text-white hover:bg-[var(--primary)]/90"
                    >
                        <Plus className="h-4 w-4" />
                        Create Shipping Zone
                    </Button>
                </div>
            </PageHeader>

            {/* Atelier Dispatch Origin & Policy Callout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-border bg-card">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                                <Truck className="h-4 w-4 text-emerald-500" />
                                Origin Atelier Dispatch
                            </CardTitle>
                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
                                Bhadohi (UP)
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground space-y-1">
                        <p>All authentic hand-knotted & hand-tufted rugs dispatch directly from our master weaving facility in Bhadohi, Uttar Pradesh, India (PIN 221401).</p>
                        <p className="font-mono text-[11px] text-foreground/80 pt-1">Air Express Partner: DHL / FedEx International</p>
                    </CardContent>
                </Card>

                <Card className="border-border bg-card">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                                <ShieldCheck className="h-4 w-4 text-blue-500" />
                                Data-Driven Insurance
                            </CardTitle>
                            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">
                                100% Covered
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground space-y-1">
                        <p>The checkout insurance claim is no longer hard-coded. Every rate carries a dedicated policy description displayed on the customer&apos;s delivery selection.</p>
                        <p className="font-mono text-[11px] text-foreground/80 pt-1">Full replacement coverage against transit damage</p>
                    </CardContent>
                </Card>

                <Card className="border-border bg-card">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                                <Globe2 className="h-4 w-4 text-purple-500" />
                                Incoterms Compliance
                            </CardTitle>
                            <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-xs">
                                DAP Export
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground space-y-1">
                        <p>International air shipments operate strictly on <strong>DAP (Delivered at Place)</strong> terms. Destination tariffs/VAT are handled transparently without false promises.</p>
                        <p className="font-mono text-[11px] text-foreground/80 pt-1">Never quotes uncomputable destination duties</p>
                    </CardContent>
                </Card>
            </div>

            {/* Zones & Rates List */}
            {loading ? (
                <div className="flex items-center justify-center p-12">
                    <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
            ) : zones.length === 0 ? (
                <Card className="border-border bg-card p-8 text-center">
                    <Truck className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <h3 className="text-base font-medium text-foreground">No Shipping Zones Defined</h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                        Create your first zone or seed statutory defaults to manage domestic India courier rates, GCC, North America, and Europe dispatch tiers.
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-3">
                        <Button onClick={handleSeedDefaults} variant="outline" className="gap-2">
                            <Sparkles className="h-4 w-4 text-amber-500" />
                            Seed Statutory Defaults
                        </Button>
                        <Button onClick={() => handleOpenZoneForm()} className="gap-2">
                            <Plus className="h-4 w-4" />
                            Create Custom Zone
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="space-y-6">
                    {zones.map((zone) => (
                        <Card key={zone.id} className="border-border bg-card overflow-hidden">
                            <CardHeader className="bg-muted/30 border-b border-border/50 py-3 px-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                                            {zone.countries[0] || "GL"}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-sm font-semibold text-foreground">{zone.name}</h3>
                                                {zone.isActive ? (
                                                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="bg-zinc-500/10 text-zinc-400 border-zinc-500/20 text-[10px]">
                                                        Inactive
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                                                <span className="text-[11px] text-muted-foreground">Countries ({zone.countries.length}):</span>
                                                <div className="flex items-center gap-1 flex-wrap">
                                                    {zone.countries.slice(0, 10).map((c) => (
                                                        <span key={c} className="font-mono text-[10px] bg-secondary px-1.5 py-0.2 rounded text-secondary-foreground">
                                                            {c}
                                                        </span>
                                                    ))}
                                                    {zone.countries.length > 10 && (
                                                        <span className="text-[10px] text-muted-foreground">
                                                            +{zone.countries.length - 10} more
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleOpenRateForm(zone.id)}
                                            className="h-8 text-xs gap-1.5"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            Add Rate
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => handleOpenZoneForm(zone)}
                                            className="h-8 w-8 p-0"
                                            title="Edit Zone"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => handleDeleteZone(zone.id, zone.name)}
                                            className="h-8 w-8 p-0 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                                            title="Delete Zone"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="p-0">
                                {zone.rates.length === 0 ? (
                                    <div className="p-6 text-center text-xs text-muted-foreground">
                                        No shipping rates attached to this zone yet. Customers from these countries will be prompted for freight quotation.
                                        <div className="mt-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleOpenRateForm(zone.id)}
                                                className="h-7 text-xs"
                                            >
                                                Add First Rate
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-border/50">
                                        {zone.rates.map((rate) => (
                                            <div
                                                key={rate.id}
                                                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted/10 transition-colors"
                                            >
                                                <div className="space-y-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-sm font-medium text-foreground">{rate.name}</span>
                                                        {rate.requiresQuote ? (
                                                            <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px]">
                                                                Quote Required
                                                            </Badge>
                                                        ) : rate.price === 0 ? (
                                                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                                                                Complimentary
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="bg-secondary text-secondary-foreground text-[10px]">
                                                                ₹{rate.price.toLocaleString("en-IN")}
                                                            </Badge>
                                                        )}

                                                        {rate.freeOver !== null && (
                                                            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[10px]">
                                                                Free over ₹{rate.freeOver.toLocaleString("en-IN")}
                                                            </Badge>
                                                        )}

                                                        {(rate.etaMinDays || rate.etaMaxDays) && (
                                                            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                ETA: {rate.etaMinDays || 1}-{rate.etaMaxDays || 7} business days
                                                            </span>
                                                        )}
                                                    </div>

                                                    {rate.description && (
                                                        <p className="text-xs text-muted-foreground line-clamp-1">{rate.description}</p>
                                                    )}

                                                    {rate.insuranceText && (
                                                        <p className="text-[11px] text-emerald-400/90 flex items-center gap-1 font-mono">
                                                            <ShieldCheck className="h-3 w-3" />
                                                            {rate.insuranceText}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2 shrink-0">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleOpenRateForm(zone.id, rate)}
                                                        className="h-8 text-xs gap-1"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleDeleteRate(rate.id, rate.name)}
                                                        className="h-8 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Zone Modal Dialog */}
            {zoneFormOpen && (
                <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
                    <Card className="w-full max-w-lg border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-150">
                        <form onSubmit={handleSaveZone}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold">
                                    {editingZoneId ? "Edit Shipping Zone" : "Create Shipping Zone"}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Group countries by geographic logistics region and tax/customs profile.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs">Zone Name</Label>
                                    <Input
                                        value={zoneName}
                                        onChange={(e) => setZoneName(e.target.value)}
                                        placeholder="e.g. GCC & Middle East, North America, Domestic India"
                                        required
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs">Country Codes (2-Letter ISO-3166)</Label>
                                    <Textarea
                                        value={zoneCountriesText}
                                        onChange={(e) => setZoneCountriesText(e.target.value)}
                                        placeholder="Comma or space separated ISO-2 codes: US, CA, MX or AE, SA, QA, KW"
                                        rows={3}
                                        required
                                    />
                                    <p className="text-[11px] text-muted-foreground">
                                        Example: <span className="font-mono text-foreground/80">IN</span> for India, or{" "}
                                        <span className="font-mono text-foreground/80">US, CA</span> for North America.
                                    </p>
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <Label className="text-xs">Active Zone</Label>
                                    <Switch
                                        checked={zoneIsActive}
                                        onCheckedChange={setZoneIsActive}
                                    />
                                </div>
                            </CardContent>
                            <div className="border-t border-border p-4 flex items-center justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setZoneFormOpen(false)}
                                    disabled={savingZone}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={savingZone}
                                    className="gap-2"
                                >
                                    {savingZone && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                                    {editingZoneId ? "Update Zone" : "Create Zone"}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* Rate Modal Dialog */}
            {rateFormOpen && (
                <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
                    <Card className="w-full max-w-xl border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-150 my-8">
                        <form onSubmit={handleSaveRate}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold">
                                    {editingRateId ? "Edit Shipping Rate" : "Add Shipping Rate"}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Configure delivery speed, cost, complimentary threshold, and cargo insurance guarantees.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5 md:col-span-2">
                                        <Label className="text-xs">Rate Title</Label>
                                        <Input
                                            value={rateName}
                                            onChange={(e) => setRateName(e.target.value)}
                                            placeholder="e.g. Complimentary Insured Air Express, Bespoke White Glove Courier"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">Base Rate Price (INR)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={ratePrice}
                                            onChange={(e) => setRatePrice(parseFloat(e.target.value) || 0)}
                                            disabled={rateRequiresQuote}
                                            placeholder="0 for complimentary"
                                        />
                                        <p className="text-[10px] text-muted-foreground">Enter 0 to offer free shipping as default.</p>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">Free-Over Threshold (INR Subtotal)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            step="100"
                                            value={rateFreeOver}
                                            onChange={(e) => setRateFreeOver(e.target.value)}
                                            placeholder="e.g. 50000 (leave empty if none)"
                                        />
                                        <p className="text-[10px] text-muted-foreground">Order subtotal above which shipping becomes ₹0.</p>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">ETA Min Days</Label>
                                        <Input
                                            type="number"
                                            min="1"
                                            value={rateEtaMin}
                                            onChange={(e) => setRateEtaMin(e.target.value)}
                                            placeholder="e.g. 3"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">ETA Max Days</Label>
                                        <Input
                                            type="number"
                                            min="1"
                                            value={rateEtaMax}
                                            onChange={(e) => setRateEtaMax(e.target.value)}
                                            placeholder="e.g. 7"
                                        />
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2">
                                        <Label className="text-xs">Transit Cargo Insurance Coverage Guarantee</Label>
                                        <Input
                                            value={rateInsurance}
                                            onChange={(e) => setRateInsurance(e.target.value)}
                                            placeholder="e.g. 100% full replacement value cargo insurance included"
                                        />
                                        <p className="text-[10px] text-muted-foreground">
                                            This dynamic text is displayed to buyers at checkout to guarantee museum-grade protection.
                                        </p>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2">
                                        <Label className="text-xs">Customer-Facing Service Description</Label>
                                        <Textarea
                                            value={rateDescription}
                                            onChange={(e) => setRateDescription(e.target.value)}
                                            placeholder="e.g. Tracked door-to-door express air delivery directly from our Bhadohi atelier."
                                            rows={2}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-3 rounded-md bg-secondary/50 md:col-span-2">
                                        <div>
                                            <Label className="text-xs font-semibold">Quote Required (Oversized / Palace Rugs)</Label>
                                            <p className="text-[10px] text-muted-foreground">
                                                For oversized carpets requiring wooden crating or sea container logistics.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={rateRequiresQuote}
                                            onCheckedChange={setRateRequiresQuote}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                            <div className="border-t border-border p-4 flex items-center justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setRateFormOpen(false)}
                                    disabled={savingRate}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={savingRate}
                                    className="gap-2"
                                >
                                    {savingRate && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                                    {editingRateId ? "Update Rate" : "Add Rate"}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
