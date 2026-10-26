"use client";

import { useState, useEffect, useCallback } from "react";
import {
    CreditCard,
    ShieldCheck,
    Webhook,
    Globe2,
    SlidersHorizontal,
    FileCheck2,
    Loader2,
    Lock,
    RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
    getPaymentHubSettings,
    updatePaymentProviderSettings,
    testPaymentConnection,
    updateCheckoutRules,
    updateCurrencySettings,
    type MaskedProviderData,
    type PaymentProvider,
} from "@/actions/payment-settings";

interface WebhookInfo {
    url: string;
    hasSecret: boolean;
    totalEvents: number;
    lastReceivedAt: Date | null;
    lastEventType: string | null;
}

interface WebhooksState {
    stripe: WebhookInfo;
    razorpay: WebhookInfo;
}

type PaymentHubData = NonNullable<Awaited<ReturnType<typeof getPaymentHubSettings>>["data"]>;

const AVAILABLE_CURRENCIES = [
    { code: "INR", label: "Indian Rupee (₹)", symbol: "₹", decimals: 2 },
    { code: "USD", label: "US Dollar ($)", symbol: "$", decimals: 2 },
    { code: "EUR", label: "Euro (€)", symbol: "€", decimals: 2 },
    { code: "GBP", label: "British Pound (£)", symbol: "£", decimals: 2 },
    { code: "AED", label: "UAE Dirham (AED)", symbol: "AED", decimals: 2 },
    { code: "CAD", label: "Canadian Dollar (C$)", symbol: "C$", decimals: 2 },
    { code: "AUD", label: "Australian Dollar (A$)", symbol: "A$", decimals: 2 },
];

export default function PaymentSettingsHubPage() {
    const [loading, setLoading] = useState(true);
    const [savingProvider, setSavingProvider] = useState<string | null>(null);
    const [testingProvider, setTestingProvider] = useState<string | null>(null);
    const [savingRules, setSavingRules] = useState(false);
    const [savingCurrencies, setSavingCurrencies] = useState(false);

    // Hub State
    const [providers, setProviders] = useState<MaskedProviderData[]>([]);
    const [webhooks, setWebhooks] = useState<WebhooksState | null>(null);
    const [currencies, setCurrencies] = useState({
        defaultCurrency: "INR",
        enabledCurrencies: ["INR", "USD", "EUR", "GBP", "AED"],
    });
    const [checkoutRules, setCheckoutRules] = useState({
        guestCheckoutEnabled: false,
        depositPercentCustom: 50,
        invoicePrefix: "KR-",
        legalEntityName: "",
        iec: "",
        gstin: "",
        lutNumber: "",
    });

    // Secret edit state per field: { "stripe.secretKey": true }
    const [editingSecret, setEditingSecret] = useState<Record<string, boolean>>({});
    const [credentialInputs, setCredentialInputs] = useState<Record<string, Record<string, string>>>({});

    const populateData = useCallback((data: PaymentHubData) => {
        setProviders(data.providers);
        setWebhooks(data.webhooks as unknown as WebhooksState);
        setCurrencies(data.currencies);
        setCheckoutRules(data.checkoutRules);

        const initialInputs: Record<string, Record<string, string>> = {};
        data.providers.forEach((p) => {
            initialInputs[p.provider] = { ...p.maskedCredentials };
        });
        setCredentialInputs(initialInputs);
    }, []);

    const loadData = useCallback(async () => {
        const res = await getPaymentHubSettings();
        if (res.success && res.data) {
            populateData(res.data);
        } else {
            toast.error(res.error || "Failed to load payment settings.");
        }
        setLoading(false);
    }, [populateData]);

    useEffect(() => {
        let mounted = true;
        getPaymentHubSettings().then((res) => {
            if (!mounted) return;
            if (res.success && res.data) {
                populateData(res.data);
            } else {
                toast.error(res.error || "Failed to load payment settings.");
            }
            setLoading(false);
        }).catch(() => {
            if (mounted) setLoading(false);
        });

        return () => {
            mounted = false;
        };
    }, [populateData]);

    const handleProviderToggle = (provider: PaymentProvider, field: "isEnabled" | "isTestMode") => {
        setProviders((prev) =>
            prev.map((p) => (p.provider === provider ? { ...p, [field]: !p[field] } : p))
        );
    };

    const handleProviderConfigChange = (provider: PaymentProvider, key: string, value: unknown) => {
        setProviders((prev) =>
            prev.map((p) =>
                p.provider === provider
                    ? { ...p, config: { ...p.config, [key]: value } }
                    : p
            )
        );
    };

    const handleCredentialChange = (provider: string, field: string, value: string) => {
        setCredentialInputs((prev) => ({
            ...prev,
            [provider]: {
                ...(prev[provider] || {}),
                [field]: value,
            },
        }));
    };

    const handleSaveProvider = async (provider: PaymentProvider) => {
        const p = providers.find((item) => item.provider === provider);
        if (!p) return;

        setSavingProvider(provider);
        const credsToSubmit: Record<string, string> = {};
        const inputs = credentialInputs[provider] || {};

        for (const [key, val] of Object.entries(inputs)) {
            // Only send new unmasked values or modified text
            if (val && !val.includes("••••")) {
                credsToSubmit[key] = val;
            } else if (p.provider === "wire" || key === "publishableKey" || key === "keyId") {
                credsToSubmit[key] = val;
            }
        }

        const res = await updatePaymentProviderSettings({
            provider,
            isEnabled: p.isEnabled,
            isTestMode: p.isTestMode,
            credentials: credsToSubmit,
            config: p.config,
        });

        if (res.success) {
            toast.success(res.message || `${provider} settings saved.`);
            // Reset edit toggles for this provider
            setEditingSecret((prev) => {
                const next = { ...prev };
                Object.keys(next).forEach((k) => {
                    if (k.startsWith(`${provider}.`)) delete next[k];
                });
                return next;
            });
            await loadData();
        } else {
            toast.error(res.error || "Failed to update provider.");
        }
        setSavingProvider(null);
    };

    const handleTestConnection = async (provider: "stripe" | "razorpay") => {
        setTestingProvider(provider);
        const res = await testPaymentConnection(provider);
        if (res.success) {
            toast.success(res.message);
        } else {
            toast.error(res.error || "Connection test failed.");
        }
        setTestingProvider(null);
    };

    const handleSaveCheckoutRules = async () => {
        setSavingRules(true);
        const res = await updateCheckoutRules(checkoutRules);
        if (res.success) {
            toast.success(res.message);
        } else {
            toast.error(res.error);
        }
        setSavingRules(false);
    };

    const handleSaveCurrencies = async () => {
        setSavingCurrencies(true);
        const res = await updateCurrencySettings(currencies);
        if (res.success) {
            toast.success(res.message);
        } else {
            toast.error(res.error);
        }
        setSavingCurrencies(false);
    };

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-stone-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-12">
            <PageHeader
                title="Payment & Checkout Hub"
                description="Manage payment gateways, encrypted API keys, currency rules, and international export compliance."
            />

            <Tabs defaultValue="providers" className="w-full space-y-6">
                <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 bg-stone-100 p-1 rounded-xl">
                    <TabsTrigger value="providers" className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        <span>Providers</span>
                    </TabsTrigger>
                    <TabsTrigger value="webhooks" className="flex items-center gap-2">
                        <Webhook className="w-4 h-4" />
                        <span>Webhooks</span>
                    </TabsTrigger>
                    <TabsTrigger value="currencies" className="flex items-center gap-2">
                        <Globe2 className="w-4 h-4" />
                        <span>Currencies & FX</span>
                    </TabsTrigger>
                    <TabsTrigger value="rules" className="flex items-center gap-2">
                        <SlidersHorizontal className="w-4 h-4" />
                        <span>Checkout Rules</span>
                    </TabsTrigger>
                    <TabsTrigger value="compliance" className="flex items-center gap-2">
                        <FileCheck2 className="w-4 h-4" />
                        <span>Export Compliance</span>
                    </TabsTrigger>
                </TabsList>

                {/* ========================================================= */}
                {/* TAB 1: PROVIDERS                                          */}
                {/* ========================================================= */}
                <TabsContent value="providers" className="space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                        {providers.map((p) => {
                            const isStripe = p.provider === "stripe";
                            const isRazorpay = p.provider === "razorpay";
                            const isWire = p.provider === "wire";
                            const isCod = p.provider === "cod";
                            const isPaypal = p.provider === "paypal";

                            const creds = credentialInputs[p.provider] || {};

                            return (
                                <Card key={p.provider} className="border-stone-200 shadow-sm bg-white">
                                    <CardHeader className="flex flex-row items-start justify-between pb-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-3">
                                                <CardTitle className="text-xl font-serif capitalize">
                                                    {p.provider === "cod"
                                                        ? "Cash on Delivery (COD)"
                                                        : p.provider === "wire"
                                                        ? "Bank Transfer / Wire"
                                                        : p.provider}
                                                </CardTitle>
                                                {p.isEnabled ? (
                                                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-stone-500">
                                                        Disabled
                                                    </Badge>
                                                )}
                                                {p.provider !== "cod" && p.provider !== "wire" && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        {p.isTestMode ? "Test Mode" : "Live Mode"}
                                                    </Badge>
                                                )}
                                            </div>
                                            <CardDescription>
                                                {isStripe &&
                                                    "Global credit cards, Apple Pay, Google Pay with 3D-Secure authentication."}
                                                {isRazorpay &&
                                                    "India domestic UPI, Netbanking, cards, and international payment link support."}
                                                {isWire &&
                                                    "High-value bespoke orders with proforma invoices and manual wire verification."}
                                                {isCod &&
                                                    "Pay on delivery with optional order limit and postal code restriction."}
                                                {isPaypal &&
                                                    "Optional PayPal integration. (Requires business account export confirmation)."}
                                            </CardDescription>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Label htmlFor={`enable-${p.provider}`} className="text-sm cursor-pointer">
                                                Enabled
                                            </Label>
                                            <Switch
                                                id={`enable-${p.provider}`}
                                                checked={p.isEnabled}
                                                onCheckedChange={() => handleProviderToggle(p.provider, "isEnabled")}
                                            />
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-6 pt-2">
                                        {/* Mode & Basic Controls */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-stone-50 rounded-lg border border-stone-200">
                                            {!isCod && !isWire && (
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <Label className="text-sm font-medium">Test Mode</Label>
                                                        <p className="text-xs text-stone-500">Use test sandbox keys</p>
                                                    </div>
                                                    <Switch
                                                        checked={p.isTestMode}
                                                        onCheckedChange={() =>
                                                            handleProviderToggle(p.provider, "isTestMode")
                                                        }
                                                    />
                                                </div>
                                            )}

                                            <div>
                                                <Label className="text-xs text-stone-600">Display Label</Label>
                                                <Input
                                                    placeholder={p.provider.toUpperCase()}
                                                    value={p.config?.displayName || ""}
                                                    onChange={(e) =>
                                                        handleProviderConfigChange(
                                                            p.provider,
                                                            "displayName",
                                                            e.target.value
                                                        )
                                                    }
                                                    className="mt-1 bg-white h-9 text-sm"
                                                />
                                            </div>

                                            <div>
                                                <Label className="text-xs text-stone-600">Sort Order</Label>
                                                <Input
                                                    type="number"
                                                    value={p.config?.sortOrder ?? 0}
                                                    onChange={(e) =>
                                                        handleProviderConfigChange(
                                                            p.provider,
                                                            "sortOrder",
                                                            parseInt(e.target.value, 10) || 0
                                                        )
                                                    }
                                                    className="mt-1 bg-white h-9 text-sm"
                                                />
                                            </div>
                                        </div>

                                        {/* Credentials & Secrets */}
                                        {isStripe && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <Label className="text-xs text-stone-600">Publishable Key</Label>
                                                    <Input
                                                        placeholder="pk_test_..."
                                                        value={creds.publishableKey || ""}
                                                        onChange={(e) =>
                                                            handleCredentialChange(
                                                                "stripe",
                                                                "publishableKey",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="mt-1 font-mono text-xs"
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-xs text-stone-600 flex items-center gap-1">
                                                            <Lock className="w-3 h-3 text-stone-500" />
                                                            Secret Key (Encrypted at rest)
                                                        </Label>
                                                        {p.hasSecretKey && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setEditingSecret((prev) => ({
                                                                        ...prev,
                                                                        "stripe.secretKey": !prev["stripe.secretKey"],
                                                                    }));
                                                                    if (!editingSecret["stripe.secretKey"]) {
                                                                        handleCredentialChange("stripe", "secretKey", "");
                                                                    }
                                                                }}
                                                                className="text-xs text-stone-600 hover:text-stone-900 underline"
                                                            >
                                                                {editingSecret["stripe.secretKey"]
                                                                    ? "Cancel edit"
                                                                    : "Replace key"}
                                                            </button>
                                                        )}
                                                    </div>
                                                    <Input
                                                        type="password"
                                                        placeholder={
                                                            p.hasSecretKey && !editingSecret["stripe.secretKey"]
                                                                ? "••••••••••••••••••••••••••••••••"
                                                                : "sk_test_..."
                                                        }
                                                        disabled={p.hasSecretKey && !editingSecret["stripe.secretKey"]}
                                                        value={creds.secretKey || ""}
                                                        onChange={(e) =>
                                                            handleCredentialChange("stripe", "secretKey", e.target.value)
                                                        }
                                                        className="mt-1 font-mono text-xs"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {isRazorpay && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <Label className="text-xs text-stone-600">Key ID</Label>
                                                    <Input
                                                        placeholder="rzp_test_..."
                                                        value={creds.keyId || ""}
                                                        onChange={(e) =>
                                                            handleCredentialChange("razorpay", "keyId", e.target.value)
                                                        }
                                                        className="mt-1 font-mono text-xs"
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-xs text-stone-600 flex items-center gap-1">
                                                            <Lock className="w-3 h-3 text-stone-500" />
                                                            Key Secret (Encrypted at rest)
                                                        </Label>
                                                        {p.hasSecretKey && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setEditingSecret((prev) => ({
                                                                        ...prev,
                                                                        "razorpay.keySecret": !prev["razorpay.keySecret"],
                                                                    }));
                                                                    if (!editingSecret["razorpay.keySecret"]) {
                                                                        handleCredentialChange("razorpay", "keySecret", "");
                                                                    }
                                                                }}
                                                                className="text-xs text-stone-600 hover:text-stone-900 underline"
                                                            >
                                                                {editingSecret["razorpay.keySecret"]
                                                                    ? "Cancel edit"
                                                                    : "Replace secret"}
                                                            </button>
                                                        )}
                                                    </div>
                                                    <Input
                                                        type="password"
                                                        placeholder={
                                                            p.hasSecretKey && !editingSecret["razorpay.keySecret"]
                                                                ? "••••••••••••••••••••••••••••••••"
                                                                : "Enter new Razorpay Key Secret"
                                                        }
                                                        disabled={p.hasSecretKey && !editingSecret["razorpay.keySecret"]}
                                                        value={creds.keySecret || ""}
                                                        onChange={(e) =>
                                                            handleCredentialChange(
                                                                "razorpay",
                                                                "keySecret",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="mt-1 font-mono text-xs"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {isWire && (
                                            <div className="space-y-4">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <div>
                                                        <Label className="text-xs text-stone-600">Bank Name</Label>
                                                        <Input
                                                            placeholder="e.g. HDFC Bank Ltd."
                                                            value={creds.bankName || ""}
                                                            onChange={(e) =>
                                                                handleCredentialChange("wire", "bankName", e.target.value)
                                                            }
                                                            className="mt-1"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-xs text-stone-600">Account Number</Label>
                                                        <Input
                                                            placeholder="Account or IBAN"
                                                            value={creds.accountNumber || ""}
                                                            onChange={(e) =>
                                                                handleCredentialChange(
                                                                    "wire",
                                                                    "accountNumber",
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="mt-1 font-mono text-xs"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label className="text-xs text-stone-600">SWIFT / IFSC Code</Label>
                                                        <Input
                                                            placeholder="SWIFT BIC / IFSC"
                                                            value={creds.routingOrSwift || ""}
                                                            onChange={(e) =>
                                                                handleCredentialChange(
                                                                    "wire",
                                                                    "routingOrSwift",
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="mt-1 font-mono text-xs"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <Label className="text-xs text-stone-600">Payment Instructions</Label>
                                                    <Textarea
                                                        rows={2}
                                                        placeholder="Provide instructions shown to buyer on proforma invoice..."
                                                        value={p.config?.instructions || ""}
                                                        onChange={(e) =>
                                                            handleProviderConfigChange(
                                                                "wire",
                                                                "instructions",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="mt-1 text-sm"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {isCod && (
                                            <div>
                                                <Label className="text-xs text-stone-600">
                                                    COD Limitations / Allowed Pincodes
                                                </Label>
                                                <Textarea
                                                    rows={2}
                                                    placeholder="Comma-separated allowed domestic pincodes or restrictions (leave blank for all supported domestic deliveries)..."
                                                    value={p.config?.instructions || ""}
                                                    onChange={(e) =>
                                                        handleProviderConfigChange("cod", "instructions", e.target.value)
                                                    }
                                                    className="mt-1 text-sm"
                                                />
                                            </div>
                                        )}

                                        {isPaypal && (
                                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
                                                <strong>Notice:</strong> PayPal in India requires a confirmed Indian exporter account and specific GST/LUT documentation. Please verify account eligibility before enabling.
                                            </div>
                                        )}

                                        {/* Action Bar */}
                                        <div className="flex items-center justify-between pt-2">
                                            <div>
                                                {(isStripe || isRazorpay) && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        disabled={testingProvider === p.provider}
                                                        onClick={() =>
                                                            handleTestConnection(p.provider as "stripe" | "razorpay")
                                                        }
                                                        className="text-xs"
                                                    >
                                                        {testingProvider === p.provider ? (
                                                            <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                                                        ) : (
                                                            <RefreshCw className="w-3.5 h-3.5 mr-1" />
                                                        )}
                                                        Test Connection
                                                    </Button>
                                                )}
                                            </div>

                                            <Button
                                                size="sm"
                                                disabled={savingProvider === p.provider}
                                                onClick={() => handleSaveProvider(p.provider)}
                                                className="bg-stone-900 hover:bg-stone-800 text-white text-xs px-4"
                                            >
                                                {savingProvider === p.provider ? (
                                                    <>
                                                        <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                                                        Saving...
                                                    </>
                                                ) : (
                                                    "Save Changes"
                                                )}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </TabsContent>

                {/* ========================================================= */}
                {/* TAB 2: WEBHOOKS                                           */}
                {/* ========================================================= */}
                <TabsContent value="webhooks" className="space-y-6">
                    <Card className="border-stone-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-xl font-serif">Webhook Endpoints & Health</CardTitle>
                            <CardDescription>
                                Webhooks allow Stripe and Razorpay to notify your server immediately when payment succeeds or fails, even if the buyer closes their browser tab.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {webhooks && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Stripe Webhook */}
                                    <div className="p-5 border border-stone-200 rounded-xl bg-stone-50 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-semibold text-stone-900 flex items-center gap-2">
                                                Stripe Webhook
                                            </h3>
                                            {webhooks.stripe.hasSecret ? (
                                                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                                    Signing Secret Active
                                                </Badge>
                                            ) : (
                                                <Badge variant="destructive">Secret Not Set in ENV</Badge>
                                            )}
                                        </div>

                                        <div>
                                            <Label className="text-xs text-stone-500">Endpoint URL (POST)</Label>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Input
                                                    readOnly
                                                    value={webhooks.stripe.url}
                                                    className="font-mono text-xs bg-white select-all"
                                                />
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(webhooks.stripe.url);
                                                        toast.success("Webhook URL copied to clipboard!");
                                                    }}
                                                >
                                                    Copy
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="text-xs text-stone-600 space-y-1">
                                            <p><strong>Events to listen for:</strong></p>
                                            <code className="text-[11px] block bg-white p-2 rounded border border-stone-200">
                                                payment_intent.succeeded, payment_intent.payment_failed, charge.refunded
                                            </code>
                                            <p className="mt-2 text-stone-500">
                                                Total events processed: {webhooks.stripe.totalEvents}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Razorpay Webhook */}
                                    <div className="p-5 border border-stone-200 rounded-xl bg-stone-50 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-semibold text-stone-900 flex items-center gap-2">
                                                Razorpay Webhook
                                            </h3>
                                            {webhooks.razorpay.hasSecret ? (
                                                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                                    Signing Secret Active
                                                </Badge>
                                            ) : (
                                                <Badge variant="destructive">Secret Not Set in ENV</Badge>
                                            )}
                                        </div>

                                        <div>
                                            <Label className="text-xs text-stone-500">Endpoint URL (POST)</Label>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Input
                                                    readOnly
                                                    value={webhooks.razorpay.url}
                                                    className="font-mono text-xs bg-white select-all"
                                                />
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(webhooks.razorpay.url);
                                                        toast.success("Webhook URL copied to clipboard!");
                                                    }}
                                                >
                                                    Copy
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="text-xs text-stone-600 space-y-1">
                                            <p><strong>Events to listen for:</strong></p>
                                            <code className="text-[11px] block bg-white p-2 rounded border border-stone-200">
                                                order.paid, payment.authorized, payment.captured, payment.failed
                                            </code>
                                            <p className="mt-2 text-stone-500">
                                                Total events processed: {webhooks.razorpay.totalEvents}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="p-4 bg-stone-100 rounded-lg text-xs text-stone-700 space-y-2">
                                <p className="font-semibold">Webhook Idempotency & Security:</p>
                                <p>
                                    All incoming webhook payloads are strictly validated against their HMAC signatures on the raw request body. Events are tracked in the <code>WebhookEvent</code> table to prevent replay attacks and duplicate order fulfillments.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ========================================================= */}
                {/* TAB 3: CURRENCIES & FX                                    */}
                {/* ========================================================= */}
                <TabsContent value="currencies" className="space-y-6">
                    <Card className="border-stone-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-xl font-serif">Currencies & FX Pricing</CardTitle>
                            <CardDescription>
                                Configure buyer presentment currencies. Prices are dynamically converted from your base catalog currency using cached central rates.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label className="text-sm font-semibold">Store Base Currency</Label>
                                    <p className="text-xs text-stone-500 mb-2">
                                        All inventory base prices and variant records in the database are priced in this currency.
                                    </p>
                                    <select
                                        value={currencies.defaultCurrency}
                                        onChange={(e) =>
                                            setCurrencies((prev) => ({
                                                ...prev,
                                                defaultCurrency: e.target.value,
                                            }))
                                        }
                                        className="w-full h-10 px-3 bg-white border border-stone-200 rounded-md text-sm"
                                    >
                                        {AVAILABLE_CURRENCIES.map((c) => (
                                            <option key={c.code} value={c.code}>
                                                {c.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <Label className="text-sm font-semibold">Enabled Presentment Currencies</Label>
                                    <p className="text-xs text-stone-500 mb-2">
                                        Select which currencies international buyers can browse and pay in.
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-3 bg-stone-50 border border-stone-200 rounded-lg">
                                        {AVAILABLE_CURRENCIES.map((c) => {
                                            const isChecked = currencies.enabledCurrencies.includes(c.code);
                                            return (
                                                <label
                                                    key={c.code}
                                                    className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        disabled={c.code === currencies.defaultCurrency}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setCurrencies((prev) => ({
                                                                    ...prev,
                                                                    enabledCurrencies: [...prev.enabledCurrencies, c.code],
                                                                }));
                                                            } else {
                                                                setCurrencies((prev) => ({
                                                                    ...prev,
                                                                    enabledCurrencies: prev.enabledCurrencies.filter(
                                                                        (code) => code !== c.code
                                                                    ),
                                                                }));
                                                            }
                                                        }}
                                                        className="rounded border-stone-300"
                                                    />
                                                    <span>{c.label}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            <div className="p-4 bg-stone-50 border border-stone-200 rounded-lg space-y-2">
                                <h4 className="text-sm font-semibold text-stone-900">Exchange Rate Feed & Rounding</h4>
                                <p className="text-xs text-stone-600">
                                    Rates are synced via your endpoint <code>/api/currency/rates</code> (base INR: USD, EUR, GBP, AED, CAD, AUD).
                                </p>
                                <p className="text-xs text-stone-500">
                                    • Standard ISO-4217 currencies are charged in minor units (cents/paise).<br />
                                    • Zero-decimal currencies (like JPY) are automatically charged in single integer units per Stripe and card network regulations.
                                </p>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    disabled={savingCurrencies}
                                    onClick={handleSaveCurrencies}
                                    className="bg-stone-900 text-white hover:bg-stone-800"
                                >
                                    {savingCurrencies ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Currency Settings"
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ========================================================= */}
                {/* TAB 4: CHECKOUT RULES                                     */}
                {/* ========================================================= */}
                <TabsContent value="rules" className="space-y-6">
                    <Card className="border-stone-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-xl font-serif">Storefront Checkout Rules</CardTitle>
                            <CardDescription>
                                Configure checkout barriers, guest purchase permissions, and custom rug deposit terms.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-4 border border-stone-200 rounded-xl bg-stone-50 flex items-center justify-between">
                                    <div>
                                        <Label className="text-sm font-semibold">Guest Checkout</Label>
                                        <p className="text-xs text-stone-500">
                                            Allow buyers to complete purchase without creating an account first.
                                        </p>
                                    </div>
                                    <Switch
                                        checked={checkoutRules.guestCheckoutEnabled}
                                        onCheckedChange={(val) =>
                                            setCheckoutRules((prev) => ({
                                                ...prev,
                                                guestCheckoutEnabled: val,
                                            }))
                                        }
                                    />
                                </div>

                                <div className="p-4 border border-stone-200 rounded-xl bg-stone-50 space-y-2">
                                    <Label className="text-sm font-semibold">Custom Rug Deposit Percentage (%)</Label>
                                    <p className="text-xs text-stone-500">
                                        Initial deposit charged upon placing custom/made-to-order rug requests.
                                    </p>
                                    <Input
                                        type="number"
                                        min={10}
                                        max={100}
                                        value={checkoutRules.depositPercentCustom}
                                        onChange={(e) =>
                                            setCheckoutRules((prev) => ({
                                                ...prev,
                                                depositPercentCustom: parseInt(e.target.value, 10) || 50,
                                            }))
                                        }
                                        className="bg-white h-9"
                                    />
                                </div>

                                <div className="p-4 border border-stone-200 rounded-xl bg-stone-50 space-y-2">
                                    <Label className="text-sm font-semibold">Invoice Numbering Prefix</Label>
                                    <p className="text-xs text-stone-500">
                                        Prefix applied to generated customer receipts and commercial invoices.
                                    </p>
                                    <Input
                                        value={checkoutRules.invoicePrefix}
                                        onChange={(e) =>
                                            setCheckoutRules((prev) => ({
                                                ...prev,
                                                invoicePrefix: e.target.value,
                                            }))
                                        }
                                        placeholder="KR-"
                                        className="bg-white h-9 font-mono uppercase"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    disabled={savingRules}
                                    onClick={handleSaveCheckoutRules}
                                    className="bg-stone-900 text-white hover:bg-stone-800"
                                >
                                    {savingRules ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Checkout Rules"
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ========================================================= */}
                {/* TAB 5: EXPORT COMPLIANCE                                  */}
                {/* ========================================================= */}
                <TabsContent value="compliance" className="space-y-6">
                    <Card className="border-stone-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-xl font-serif">
                                India Export Compliance (Stripe & Customs)
                            </CardTitle>
                            <CardDescription>
                                Mandatory tax & trade documentation required to accept cross-border card payments and export physical rugs legally from India.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label className="text-xs text-stone-600">
                                        Registered Legal Entity Name <span className="text-amber-700">(TODO_CONFIRM)</span>
                                    </Label>
                                    <Input
                                        placeholder="e.g. Knotiq Rugs Private Limited"
                                        value={checkoutRules.legalEntityName || ""}
                                        onChange={(e) =>
                                            setCheckoutRules((prev) => ({
                                                ...prev,
                                                legalEntityName: e.target.value,
                                            }))
                                        }
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label className="text-xs text-stone-600">
                                        Import Export Code (IEC) <span className="text-amber-700">(TODO_CONFIRM)</span>
                                    </Label>
                                    <Input
                                        placeholder="10-digit DGFT IEC"
                                        value={checkoutRules.iec || ""}
                                        onChange={(e) =>
                                            setCheckoutRules((prev) => ({
                                                ...prev,
                                                iec: e.target.value,
                                            }))
                                        }
                                        className="mt-1 font-mono uppercase"
                                    />
                                    <p className="text-[11px] text-stone-500 mt-1">
                                        Stripe India requires a valid IEC on file with card networks for physical goods exports.
                                    </p>
                                </div>

                                <div>
                                    <Label className="text-xs text-stone-600">
                                        GSTIN <span className="text-amber-700">(TODO_CONFIRM)</span>
                                    </Label>
                                    <Input
                                        placeholder="15-digit GSTIN"
                                        value={checkoutRules.gstin || ""}
                                        onChange={(e) =>
                                            setCheckoutRules((prev) => ({
                                                ...prev,
                                                gstin: e.target.value,
                                            }))
                                        }
                                        className="mt-1 font-mono uppercase"
                                    />
                                </div>

                                <div>
                                    <Label className="text-xs text-stone-600">
                                        LUT (Letter of Undertaking) Number <span className="text-amber-700">(TODO_CONFIRM)</span>
                                    </Label>
                                    <Input
                                        placeholder="ARN / LUT for zero-rated GST export"
                                        value={checkoutRules.lutNumber || ""}
                                        onChange={(e) =>
                                            setCheckoutRules((prev) => ({
                                                ...prev,
                                                lutNumber: e.target.value,
                                            }))
                                        }
                                        className="mt-1 font-mono uppercase"
                                    />
                                </div>
                            </div>

                            <Separator />

                            {/* Checklist Block */}
                            <div className="p-5 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
                                <h4 className="font-semibold text-stone-900 text-sm flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                    Stripe India Export Checklist
                                </h4>
                                <ul className="text-xs text-stone-700 space-y-2 list-disc list-inside">
                                    <li>
                                        <strong>Customer Name & Description:</strong> All PaymentIntents include item descriptions and buyer name.
                                    </li>
                                    <li>
                                        <strong>ISO-2 Country Codes:</strong> Shipping and billing addresses enforce valid 2-letter ISO country codes.
                                    </li>
                                    <li>
                                        <strong>Registered Business Account:</strong> Stripe India exports require a registered company (Sole Proprietorship, LLP, or Pvt Ltd).
                                    </li>
                                    <li>
                                        <strong>Incoterms & Customs:</strong> Cross-border deliveries ship under DAP (Delivered at Place) or DDP terms.
                                    </li>
                                </ul>
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    disabled={savingRules}
                                    onClick={handleSaveCheckoutRules}
                                    className="bg-stone-900 text-white hover:bg-stone-800"
                                >
                                    {savingRules ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Compliance Details"
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
