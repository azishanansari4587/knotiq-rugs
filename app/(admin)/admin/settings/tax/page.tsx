"use client";

import { useState, useEffect, useCallback } from "react";
import {
    Receipt,
    Plus,
    Trash2,
    Edit3,
    CheckCircle2,
    AlertCircle,
    Info,
    RefreshCw,
    ShieldAlert,
    Building2,
    FileText,
    Sparkles,
    Scale,
    HelpCircle,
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
import {
    getTaxSettingsAdmin,
    createTaxRule,
    updateTaxRule,
    deleteTaxRule,
    updateStoreTaxProfile,
    seedDefaultTaxRules,
    type SerializedTaxRule,
    type StoreTaxProfile,
} from "@/actions/tax-settings";

export default function TaxSettingsPage() {
    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);
    const [rules, setRules] = useState<SerializedTaxRule[]>([]);
    const [profile, setProfile] = useState<StoreTaxProfile | null>(null);

    // Profile Form State
    const [savingProfile, setSavingProfile] = useState(false);
    const [legalEntityName, setLegalEntityName] = useState("");
    const [gstin, setGstin] = useState("");
    const [iec, setIec] = useState("");
    const [lutNumber, setLutNumber] = useState("");
    const [invoicePrefix, setInvoicePrefix] = useState("KR-");

    // Rule Modal / Form State
    const [ruleModalOpen, setRuleModalOpen] = useState(false);
    const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
    const [ruleRegion, setRuleRegion] = useState("");
    const [ruleName, setRuleName] = useState("");
    const [ruleRatePercent, setRuleRatePercent] = useState<number>(18);
    const [ruleAppliesTo, setRuleAppliesTo] = useState<"ALL" | "PRODUCTS" | "SHIPPING">("ALL");
    const [ruleInclusive, setRuleInclusive] = useState(false);
    const [ruleIsActive, setRuleIsActive] = useState(true);
    const [savingRule, setSavingRule] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getTaxSettingsAdmin();
            if (res.success) {
                setRules(res.rules);
                setProfile(res.taxProfile);
                setLegalEntityName(res.taxProfile.legalEntityName || "");
                setGstin(res.taxProfile.gstin || "");
                setIec(res.taxProfile.iec || "");
                setLutNumber(res.taxProfile.lutNumber || "");
                setInvoicePrefix(res.taxProfile.invoicePrefix || "KR-");
            } else {
                toast.error(res.error || "Failed to load tax settings");
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to load tax settings");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            const res = await updateStoreTaxProfile({
                legalEntityName: legalEntityName.trim() || null,
                gstin: gstin.trim().toUpperCase() || null,
                iec: iec.trim().toUpperCase() || null,
                lutNumber: lutNumber.trim().toUpperCase() || null,
                invoicePrefix: invoicePrefix.trim().toUpperCase() || "KR-",
            });
            if (res.success) {
                toast.success("Statutory tax profile saved");
                await loadData();
            } else {
                toast.error(res.error || "Failed to save profile");
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to save tax profile");
        } finally {
            setSavingProfile(false);
        }
    };

    const handleSeedDefaults = async () => {
        if (!confirm("Seed default statutory tax rules (Domestic GST 18%, UP Intra-State Split 9%+9%, Export Zero-Rated LUT)? Existing rules will be retained.")) {
            return;
        }
        setSeeding(true);
        try {
            const res = await seedDefaultTaxRules();
            if (res.success) {
                toast.success(`Seeded default statutory tax rules (${res.count} rules processed)`);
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

    const handleOpenRuleModal = (rule?: SerializedTaxRule) => {
        if (rule) {
            setEditingRuleId(rule.id);
            setRuleRegion(rule.region);
            setRuleName(rule.name);
            setRuleRatePercent(rule.ratePercent);
            setRuleAppliesTo(rule.appliesTo as any);
            setRuleInclusive(rule.inclusive);
            setRuleIsActive(rule.isActive);
        } else {
            setEditingRuleId(null);
            setRuleRegion("IN");
            setRuleName("Goods & Services Tax (GST)");
            setRuleRatePercent(18);
            setRuleAppliesTo("ALL");
            setRuleInclusive(false);
            setRuleIsActive(true);
        }
        setRuleModalOpen(true);
    };

    const handleSaveRule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ruleRegion.trim() || !ruleName.trim()) {
            toast.error("Region code and tax name are required");
            return;
        }

        setSavingRule(true);
        try {
            if (editingRuleId) {
                const res = await updateTaxRule(editingRuleId, {
                    region: ruleRegion.trim().toUpperCase(),
                    name: ruleName.trim(),
                    ratePercent: ruleRatePercent,
                    appliesTo: ruleAppliesTo,
                    inclusive: ruleInclusive,
                    isActive: ruleIsActive,
                });
                if (res.success) {
                    toast.success("Tax rule updated");
                    setRuleModalOpen(false);
                    await loadData();
                } else {
                    toast.error(res.error || "Failed to update rule");
                }
            } else {
                const res = await createTaxRule({
                    region: ruleRegion.trim().toUpperCase(),
                    name: ruleName.trim(),
                    ratePercent: ruleRatePercent,
                    appliesTo: ruleAppliesTo,
                    inclusive: ruleInclusive,
                    isActive: ruleIsActive,
                });
                if (res.success) {
                    toast.success("Tax rule created");
                    setRuleModalOpen(false);
                    await loadData();
                } else {
                    toast.error(res.error || "Failed to create rule");
                }
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to save rule");
        } finally {
            setSavingRule(false);
        }
    };

    const handleDeleteRule = async (ruleId: string, name: string) => {
        if (!confirm(`Delete tax rule "${name}"?`)) return;
        try {
            const res = await deleteTaxRule(ruleId);
            if (res.success) {
                toast.success("Tax rule deleted");
                await loadData();
            } else {
                toast.error(res.error || "Failed to delete rule");
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to delete rule");
        }
    };

    return (
        <div className="space-y-6 pb-16">
            <PageHeader
                title="Tax Rules & Statutory GST"
                description="Manage tax calculation rules, domestic Indian GST treatment (HSN 5701/5702), and Export Letter of Undertaking (LUT) zero-rating under Sec 16 of the IGST Act."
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
                        Seed Statutory Default Rules
                    </Button>
                    <Button
                        onClick={() => handleOpenRuleModal()}
                        className="gap-2 bg-[var(--primary)] text-white hover:bg-[var(--primary)]/90"
                    >
                        <Plus className="h-4 w-4" />
                        Add Tax Rule
                    </Button>
                </div>
            </PageHeader>

            {/* Statutory CA Advisory Notice */}
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-amber-300 flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                    <div className="text-sm font-semibold tracking-wide flex items-center gap-2">
                        <span>Chartered Accountant Compliance Mandatory</span>
                        <Badge variant="outline" className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-[10px]">
                            Statutory Requirement
                        </Badge>
                    </div>
                    <p className="text-xs text-amber-200/90 leading-relaxed">
                        Tax rules dictate legal invoices and compliance filings under the Central Goods and Services Tax Act, 2017.
                        Zero-rated export treatment out of India requires a valid, active <strong>Letter of Undertaking (LUT)</strong> filed on the GST portal for the current financial year. All tax rates and treatment codes entered below must be verified with your CA before live order generation.
                    </p>
                </div>
            </div>

            {/* Profile & Statutory Identifiers */}
            <Card className="border-border bg-card">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-primary" />
                                Legal Entity & Statutory Identifiers
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Printed on official tax invoices, shipping declarations, and courier commercial invoices.
                            </CardDescription>
                        </div>
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">
                            Invoice Prefix: {invoicePrefix}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                <Label className="text-xs">Legal Registered Entity Name</Label>
                                <Input
                                    value={legalEntityName}
                                    onChange={(e) => setLegalEntityName(e.target.value)}
                                    placeholder="e.g. Knotiq Rugs Private Limited"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">GSTIN (India 15-Digit GST Number)</Label>
                                <Input
                                    value={gstin}
                                    onChange={(e) => setGstin(e.target.value)}
                                    placeholder="e.g. 09AAACK1234F1Z5 (09 = Uttar Pradesh)"
                                    maxLength={15}
                                    className="font-mono uppercase"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">Import Export Code (IEC Number)</Label>
                                <Input
                                    value={iec}
                                    onChange={(e) => setIec(e.target.value)}
                                    placeholder="e.g. 0512345678 (DGFT India)"
                                    maxLength={10}
                                    className="font-mono uppercase"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">LUT ARN / Number (Letter of Undertaking)</Label>
                                <Input
                                    value={lutNumber}
                                    onChange={(e) => setLutNumber(e.target.value)}
                                    placeholder="e.g. AD0903250123456 (Sec 16 IGST Act)"
                                    className="font-mono uppercase"
                                />
                                <p className="text-[10px] text-muted-foreground">Required for 0% zero-rated international exports.</p>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">Tax Invoice Number Prefix</Label>
                                <Input
                                    value={invoicePrefix}
                                    onChange={(e) => setInvoicePrefix(e.target.value)}
                                    placeholder="e.g. KR-"
                                    className="font-mono uppercase"
                                />
                                <p className="text-[10px] text-muted-foreground">Sequential invoice numbering (e.g. KR-1001).</p>
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button type="submit" size="sm" disabled={savingProfile} className="gap-2">
                                {savingProfile && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                                Save Tax Identifiers
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Rules Table */}
            <Card className="border-border bg-card overflow-hidden">
                <CardHeader className="bg-muted/30 border-b border-border/50 py-3 px-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <Receipt className="h-4 w-4 text-primary" />
                                Active Tax Rules Engine
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Evaluated dynamically by the pricing engine during cart calculation and checkout order placement.
                            </CardDescription>
                        </div>
                        <Button
                            size="sm"
                            onClick={() => handleOpenRuleModal()}
                            className="h-8 text-xs gap-1.5"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Add Rule
                        </Button>
                    </div>
                </CardHeader>

                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-12 flex justify-center">
                            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : rules.length === 0 ? (
                        <div className="p-8 text-center text-xs text-muted-foreground">
                            No tax rules defined yet. Click &quot;Seed Statutory Default Rules&quot; to auto-configure India GST and Export LUT rates.
                            <div className="mt-3">
                                <Button onClick={handleSeedDefaults} variant="outline" size="sm" className="gap-2">
                                    <Sparkles className="h-4 w-4 text-amber-500" />
                                    Seed Defaults
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="divide-y divide-border/50">
                            {rules.map((rule) => {
                                const isExportRule = rule.region === "EXPORT" || rule.region === "ALL";
                                const isIndiaRule = rule.region.startsWith("IN");
                                return (
                                    <div
                                        key={rule.id}
                                        className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted/10 transition-colors"
                                    >
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <Badge
                                                    variant="outline"
                                                    className={`font-mono text-xs ${
                                                        isIndiaRule
                                                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                            : isExportRule
                                                            ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                                                            : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                                    }`}
                                                >
                                                    {rule.region}
                                                </Badge>
                                                <span className="text-sm font-semibold text-foreground">{rule.name}</span>
                                                <Badge variant="outline" className="bg-secondary text-secondary-foreground text-[10px]">
                                                    {rule.ratePercent}%
                                                </Badge>

                                                {rule.inclusive ? (
                                                    <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px]">
                                                        Price Inclusive
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="bg-zinc-500/10 text-zinc-400 border-zinc-500/20 text-[10px]">
                                                        Added at Checkout
                                                    </Badge>
                                                )}

                                                <Badge variant="outline" className="bg-muted text-muted-foreground text-[10px]">
                                                    Applies: {rule.appliesTo}
                                                </Badge>

                                                {rule.isActive ? (
                                                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="bg-zinc-500/10 text-zinc-400 border-zinc-500/20 text-[10px]">
                                                        Disabled
                                                    </Badge>
                                                )}
                                            </div>

                                            <div className="text-[11px] text-muted-foreground flex items-center gap-3">
                                                {isIndiaRule && rule.region === "IN-UP" && (
                                                    <span>Intra-State UP: CGST 9% + SGST 9% split applied automatically</span>
                                                )}
                                                {isIndiaRule && rule.region === "IN" && (
                                                    <span>Inter-State: Integrated GST (IGST 18%) applied to non-UP states</span>
                                                )}
                                                {isExportRule && (
                                                    <span className="text-purple-300 flex items-center gap-1">
                                                        <CheckCircle2 className="h-3 w-3" /> Zero-Rated Export under LUT (Sec 16 IGST Act)
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleOpenRuleModal(rule)}
                                                className="h-8 text-xs gap-1"
                                            >
                                                <Edit3 className="h-3.5 w-3.5" />
                                                Edit
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleDeleteRule(rule.id, rule.name)}
                                                className="h-8 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Rule Modal Dialog */}
            {ruleModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
                    <Card className="w-full max-w-lg border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-150">
                        <form onSubmit={handleSaveRule}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold">
                                    {editingRuleId ? "Edit Statutory Tax Rule" : "Create Statutory Tax Rule"}
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Define geographic destination triggers and tax rate percentages.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs">Destination Region Code</Label>
                                    <Input
                                        value={ruleRegion}
                                        onChange={(e) => setRuleRegion(e.target.value)}
                                        placeholder="e.g. IN (All India), IN-UP (Uttar Pradesh Intra-State), EXPORT, or ALL"
                                        required
                                        className="font-mono uppercase"
                                    />
                                    <p className="text-[10px] text-muted-foreground">
                                        Use <span className="font-mono text-foreground/80">IN</span> for domestic,{" "}
                                        <span className="font-mono text-foreground/80">IN-UP</span> for intra-state UP, or{" "}
                                        <span className="font-mono text-foreground/80">EXPORT</span> for 0% international dispatch under LUT.
                                    </p>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs">Tax Rule Display Name</Label>
                                    <Input
                                        value={ruleName}
                                        onChange={(e) => setRuleName(e.target.value)}
                                        placeholder="e.g. Integrated Goods & Services Tax (IGST 18%)"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs">Tax Rate Percentage (%)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            value={ruleRatePercent}
                                            onChange={(e) => setRuleRatePercent(parseFloat(e.target.value) || 0)}
                                            required
                                        />
                                        <p className="text-[10px] text-muted-foreground">e.g. 18 for 18% standard GST rate.</p>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">Applies To</Label>
                                        <select
                                            value={ruleAppliesTo}
                                            onChange={(e) => setRuleAppliesTo(e.target.value as any)}
                                            className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        >
                                            <option value="ALL">All Items & Shipping</option>
                                            <option value="PRODUCTS">Products Only</option>
                                            <option value="SHIPPING">Shipping Only</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="text-xs">Price Inclusive</Label>
                                            <p className="text-[10px] text-muted-foreground">
                                                If checked, listed product catalog price already includes this tax amount.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={ruleInclusive}
                                            onCheckedChange={setRuleInclusive}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="text-xs">Active Rule</Label>
                                            <p className="text-[10px] text-muted-foreground">
                                                Enable or disable rule evaluation across storefront checkout.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={ruleIsActive}
                                            onCheckedChange={setRuleIsActive}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                            <div className="border-t border-border p-4 flex items-center justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setRuleModalOpen(false)}
                                    disabled={savingRule}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={savingRule}
                                    className="gap-2"
                                >
                                    {savingRule && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                                    {editingRuleId ? "Update Rule" : "Create Rule"}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
