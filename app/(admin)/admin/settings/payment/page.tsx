"use client";

import { useState, useEffect } from "react";
import { CreditCard, Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import {
    getPaymentSettings,
    updatePaymentSettings,
    type PaymentProvider,
    type PaymentCredentials,
} from "@/actions/payment-settings";

interface PaymentMethodState {
    provider: PaymentProvider;
    isEnabled: boolean;
    isTestMode: boolean;
    credentials: PaymentCredentials[keyof PaymentCredentials];
}

const PAYMENT_PROVIDERS = [
    {
        id: "stripe" as PaymentProvider,
        name: "Stripe",
        description: "Accept credit cards and digital wallets globally",
        icon: "💳",
        fields: [
            { key: "publishableKey", label: "Publishable Key", type: "text" },
            { key: "secretKey", label: "Secret Key", type: "password" },
        ],
    },
    {
        id: "razorpay" as PaymentProvider,
        name: "Razorpay",
        description: "Popular payment gateway for Indian businesses",
        icon: "🇮🇳",
        fields: [
            { key: "keyId", label: "Key ID", type: "text" },
            { key: "keySecret", label: "Key Secret", type: "password" },
        ],
    },
    {
        id: "cod" as PaymentProvider,
        name: "Cash on Delivery",
        description: "Accept cash payments upon delivery",
        icon: "💵",
        fields: [],
    },
];

export default function PaymentSettingsPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethodState[]>([]);
    const [showCredentials, setShowCredentials] = useState<Record<string, boolean>>({});

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoading(true);
        const result = await getPaymentSettings();

        if (result.success && result.data) {
            // Initialize state with existing data or defaults
            const initialState = PAYMENT_PROVIDERS.map((provider) => {
                const existing = result.data?.find((p) => p.provider === provider.id);
                return {
                    provider: provider.id,
                    isEnabled: existing?.isEnabled || false,
                    isTestMode: existing?.isTestMode ?? true,
                    credentials: (existing?.credentials as any) || {},
                };
            });
            setPaymentMethods(initialState);
        } else {
            toast.error("Failed to load payment settings");
        }
        setLoading(false);
    };

    const handleToggleEnable = (provider: PaymentProvider) => {
        setPaymentMethods((prev) =>
            prev.map((method) =>
                method.provider === provider
                    ? { ...method, isEnabled: !method.isEnabled }
                    : method
            )
        );
    };

    const handleToggleTestMode = (provider: PaymentProvider) => {
        setPaymentMethods((prev) =>
            prev.map((method) =>
                method.provider === provider
                    ? { ...method, isTestMode: !method.isTestMode }
                    : method
            )
        );
    };

    const handleCredentialChange = (
        provider: PaymentProvider,
        field: string,
        value: string
    ) => {
        setPaymentMethods((prev) =>
            prev.map((method) =>
                method.provider === provider
                    ? {
                        ...method,
                        credentials: {
                            ...method.credentials,
                            [field]: value,
                        },
                    }
                    : method
            )
        );
    };

    const handleSave = async (provider: PaymentProvider) => {
        const method = paymentMethods.find((m) => m.provider === provider);
        if (!method) return;

        setSaving(provider);

        const result = await updatePaymentSettings({
            provider: method.provider,
            isEnabled: method.isEnabled,
            isTestMode: method.isTestMode,
            credentials: method.credentials,
        });

        if (result.success) {
            toast.success(result.message || "Settings saved successfully");
        } else {
            toast.error(result.error || "Failed to save settings");
        }

        setSaving(null);
    };

    const toggleCredentialVisibility = (key: string) => {
        setShowCredentials((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-stone-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-50">
            <div className="container mx-auto px-4 py-8 max-w-5xl">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <CreditCard className="w-8 h-8 text-stone-700" />
                        <h1 className="text-3xl font-serif text-stone-900">Payment Settings</h1>
                    </div>
                    <p className="text-stone-600">
                        Configure payment gateways for your e-commerce store
                    </p>
                </div>

                {/* Payment Provider Cards */}
                <div className="space-y-6">
                    {PAYMENT_PROVIDERS.map((provider) => {
                        const method = paymentMethods.find((m) => m.provider === provider.id);
                        if (!method) return null;

                        return (
                            <div
                                key={provider.id}
                                className="bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden"
                            >
                                {/* Card Header */}
                                <div className="p-6 border-b border-stone-200">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4">
                                            <div className="text-4xl">{provider.icon}</div>
                                            <div>
                                                <h3 className="text-xl font-semibold text-stone-900">
                                                    {provider.name}
                                                </h3>
                                                <p className="text-sm text-stone-600 mt-1">
                                                    {provider.description}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Enable Toggle */}
                                        <button
                                            onClick={() => handleToggleEnable(provider.id)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${method.isEnabled
                                                    ? "bg-stone-900"
                                                    : "bg-stone-300"
                                                }`}
                                        >
                                            <span
                                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${method.isEnabled ? "translate-x-6" : "translate-x-1"
                                                    }`}
                                            />
                                        </button>
                                    </div>
                                </div>

                                {/* Configuration Section (Visible when enabled) */}
                                {method.isEnabled && (
                                    <div className="p-6 bg-stone-50">
                                        {/* Test Mode Toggle (Not for COD) */}
                                        {provider.id !== "cod" && (
                                            <div className="mb-6 flex items-center justify-between p-4 bg-white rounded-lg border border-stone-200">
                                                <div>
                                                    <label className="text-sm font-medium text-stone-900">
                                                        Test Mode
                                                    </label>
                                                    <p className="text-xs text-stone-600 mt-1">
                                                        Use sandbox credentials for testing
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleToggleTestMode(provider.id)}
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${method.isTestMode
                                                            ? "bg-amber-500"
                                                            : "bg-green-600"
                                                        }`}
                                                >
                                                    <span
                                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${method.isTestMode
                                                                ? "translate-x-6"
                                                                : "translate-x-1"
                                                            }`}
                                                    />
                                                </button>
                                            </div>
                                        )}

                                        {/* Credential Fields */}
                                        {provider.fields.length > 0 && (
                                            <div className="space-y-4 mb-6">
                                                {provider.fields.map((field) => {
                                                    const credKey = `${provider.id}-${field.key}`;
                                                    const isPassword = field.type === "password";
                                                    const showPassword = showCredentials[credKey];

                                                    return (
                                                        <div key={field.key}>
                                                            <label className="block text-sm font-medium text-stone-900 mb-2">
                                                                {field.label}
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type={
                                                                        isPassword && !showPassword
                                                                            ? "password"
                                                                            : "text"
                                                                    }
                                                                    value={
                                                                        (method.credentials as any)?.[field.key] || ""
                                                                    }
                                                                    onChange={(e) =>
                                                                        handleCredentialChange(
                                                                            provider.id,
                                                                            field.key,
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                                                    className="w-full px-4 py-2 pr-10 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
                                                                />
                                                                {isPassword && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            toggleCredentialVisibility(credKey)
                                                                        }
                                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-700"
                                                                    >
                                                                        {showPassword ? (
                                                                            <EyeOff className="w-4 h-4" />
                                                                        ) : (
                                                                            <Eye className="w-4 h-4" />
                                                                        )}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* Save Button */}
                                        <button
                                            onClick={() => handleSave(provider.id)}
                                            disabled={saving === provider.id}
                                            className="w-full bg-stone-900 text-white py-3 rounded-lg font-medium hover:bg-stone-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {saving === provider.id ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    Save {provider.name} Settings
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Info Box */}
                <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                        <strong>Note:</strong> Enabling a payment gateway will make it available
                        to customers during checkout. Make sure to test your configuration in test
                        mode before switching to live mode.
                    </p>
                </div>
            </div>
        </div>
    );
}
