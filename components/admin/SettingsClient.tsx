"use client";

import { useState, useTransition, useEffect, useMemo } from "react";
import { Settings as SettingsIcon, Store, Truck, Megaphone, Shield, Loader2, DollarSign, Share2, X, Globe, Linkedin } from "lucide-react";
import { Facebook, Instagram, Twitter, Youtube, MessageCircle } from "lucide-react";
import {
    IconBrandWhatsapp as WhatsApp,
    IconBrandTiktok as Tiktok,
    IconBrandSnapchat as Snapchat,
    IconBrandEtsy as Etsy,
    IconBrandPinterest as Pinterest,
} from "@/components/ui/brand-icons";
import { toast } from "sonner";
import { normalizeSocialLinksForAdmin, SocialItemConfig } from "@/lib/social-helpers";

import {
    updateGeneralSettings,
    updateShippingSettings,
    updateStorefrontSettings,
} from "@/actions/settings";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import ImageUpload from "@/components/ui/image-upload";

interface SettingsData {
    storeName: string;
    supportEmail: string;
    supportPhone: string;
    isPriceVisible: boolean;
    socialLinks: Record<string, SocialItemConfig | string | any> | null;
    shippingCost: number;
    taxRate: number;
    freeShippingThreshold: number;
    announcementText: string | null;
    announcementEnabled: boolean;
    heroImageUrl: string | null;
    heroImages: string[];
    heroTitle: string | null;
    heroDescription: string | null;
    heroButtonText: string | null;
    heroButtonUrl: string | null;
    heroButtonEnabled: boolean;
}

interface SettingsClientProps {
    initialData: SettingsData;
}

const SOCIAL_PLATFORMS = [
    { key: 'instagram', label: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/knotiqrugs' },
    { key: 'facebook', label: 'Facebook', icon: Facebook, placeholder: 'https://facebook.com/knotiqrugs' },
    { key: 'whatsapp', label: 'WhatsApp', icon: WhatsApp, placeholder: 'https://wa.me/9715855703' },
    { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, placeholder: 'https://linkedin.com/company/knotiq-rugs' },
    { key: 'pinterest', label: 'Pinterest', icon: Pinterest, placeholder: 'https://pinterest.com/knotiqrugs' },
    { key: 'tiktok', label: 'TikTok', icon: Tiktok, placeholder: 'https://tiktok.com/@knotiqrugs' },
    { key: 'etsy', label: 'Etsy Shop', icon: Etsy, placeholder: 'https://etsy.com/shop/knotiqrugs' },
    { key: 'snapchat', label: 'Snapchat', icon: Snapchat, placeholder: 'https://snapchat.com/add/knotiqrugs' },
    { key: 'twitter', label: 'X (Twitter)', icon: X, placeholder: 'https://x.com/knotiqrugs' },
    { key: 'youtube', label: 'YouTube', icon: Youtube, placeholder: 'https://youtube.com/@knotiqrugs' },
    { key: 'amazon', label: 'Amazon Store', icon: Store, placeholder: 'https://amazon.com/shops/knotiqrugs' },
    { key: 'other', label: 'Other External Shop / Site', icon: Globe, placeholder: 'https://yourwebsite.com' },
] as const;

export const SettingsClient: React.FC<SettingsClientProps> = ({ initialData }) => {
    const [isPending, startTransition] = useTransition();

    // General Settings State
    const [generalData, setGeneralData] = useState({
        storeName: initialData.storeName,
        supportEmail: initialData.supportEmail,
        supportPhone: initialData.supportPhone,
        isPriceVisible: initialData.isPriceVisible,
        socialLinks: normalizeSocialLinksForAdmin(initialData.socialLinks),
    });

    // Shipping Settings State
    const [shippingData, setShippingData] = useState({
        shippingCost: initialData.shippingCost,
        taxRate: initialData.taxRate,
        freeShippingThreshold: initialData.freeShippingThreshold,
    });

    // Storefront Settings State
    const [storefrontData, setStorefrontData] = useState({
        announcementText: initialData.announcementText || "",
        announcementEnabled: initialData.announcementEnabled,
        heroImageUrl: initialData.heroImageUrl || "",
        heroImages: (initialData.heroImages && initialData.heroImages.length > 0)
            ? initialData.heroImages
            : (initialData.heroImageUrl ? [initialData.heroImageUrl] : []),
        heroTitle: initialData.heroTitle || "",
        heroDescription: initialData.heroDescription || "",
        heroButtonText: initialData.heroButtonText || "Shop Now",
        heroButtonUrl: initialData.heroButtonUrl || "/products",
        heroButtonEnabled: initialData.heroButtonEnabled,
    });

    const isDirty = useMemo(() => {
        const initialGeneral = {
            storeName: initialData.storeName,
            supportEmail: initialData.supportEmail,
            supportPhone: initialData.supportPhone,
            isPriceVisible: initialData.isPriceVisible,
            socialLinks: normalizeSocialLinksForAdmin(initialData.socialLinks),
        };
        const initialShipping = {
            shippingCost: initialData.shippingCost,
            taxRate: initialData.taxRate,
            freeShippingThreshold: initialData.freeShippingThreshold,
        };
        const initialStorefront = {
            announcementText: initialData.announcementText || "",
            announcementEnabled: initialData.announcementEnabled,
            heroImageUrl: initialData.heroImageUrl || "",
            heroImages: (initialData.heroImages && initialData.heroImages.length > 0)
                ? initialData.heroImages
                : (initialData.heroImageUrl ? [initialData.heroImageUrl] : []),
            heroTitle: initialData.heroTitle || "",
            heroDescription: initialData.heroDescription || "",
            heroButtonText: initialData.heroButtonText || "Shop Now",
            heroButtonUrl: initialData.heroButtonUrl || "/products",
            heroButtonEnabled: initialData.heroButtonEnabled,
        };
        return (
            JSON.stringify(generalData) !== JSON.stringify(initialGeneral) ||
            JSON.stringify(shippingData) !== JSON.stringify(initialShipping) ||
            JSON.stringify(storefrontData) !== JSON.stringify(initialStorefront)
        );
    }, [generalData, shippingData, storefrontData, initialData]);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = "";
            }
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDirty]);

    // Handle Social Link Toggle
    const handleSocialToggle = (platform: string, enabled: boolean) => {
        setGeneralData(prev => ({
            ...prev,
            socialLinks: {
                ...prev.socialLinks,
                [platform]: {
                    ...(prev.socialLinks[platform] || { url: '' }),
                    enabled,
                },
            },
        }));
    };

    // Handle Social Link URL Change
    const handleSocialUrlChange = (platform: string, url: string) => {
        setGeneralData(prev => {
            const currentItem = prev.socialLinks[platform] || { enabled: false, url: '' };
            return {
                ...prev,
                socialLinks: {
                    ...prev.socialLinks,
                    [platform]: {
                        ...currentItem,
                        url,
                        // Automatically enable if a valid URL is typed and it was disabled
                        enabled: url.trim().length > 0 ? (currentItem.enabled || true) : false,
                    },
                },
            };
        });
    };

    // Handle General Settings Save
    const handleGeneralSave = () => {
        startTransition(async () => {
            const result = await updateGeneralSettings(generalData);
            if (result.success) {
                toast.success(result.message);
            } else {
                toast.error(result.message);
            }
        });
    };

    // Handle Shipping Settings Save
    const handleShippingSave = () => {
        startTransition(async () => {
            const result = await updateShippingSettings(shippingData);
            if (result.success) {
                toast.success(result.message);
            } else {
                toast.error(result.message);
            }
        });
    };

    // Handle Storefront Settings Save
    const handleStorefrontSave = () => {
        startTransition(async () => {
            const result = await updateStorefrontSettings({
                announcementText: storefrontData.announcementText || null,
                announcementEnabled: storefrontData.announcementEnabled,
                heroImageUrl: storefrontData.heroImages[0] || null,
                heroImages: storefrontData.heroImages,
                heroTitle: storefrontData.heroTitle || null,
                heroDescription: storefrontData.heroDescription || null,
                heroButtonText: storefrontData.heroButtonText || null,
                heroButtonUrl: storefrontData.heroButtonUrl || null,
                heroButtonEnabled: storefrontData.heroButtonEnabled,
            });
            if (result.success) {
                toast.success(result.message);
            } else {
                toast.error(result.message);
            }
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-serif font-medium text-stone-900 flex items-center gap-3">
                    <SettingsIcon className="h-8 w-8" />
                    Store Settings
                </h2>
                <p className="text-stone-500 mt-1">Manage your store configuration and preferences.</p>
            </div>

            <Separator className="bg-stone-200" />

            {/* Tabs */}
            <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-stone-100 h-auto md:h-10 mb-8 md:mb-0 gap-1 md:gap-0 p-1">
                    <TabsTrigger value="general" className="data-[state=active]:bg-white">
                        <Store className="h-4 w-4 mr-2" />
                        General
                    </TabsTrigger>
                    <TabsTrigger value="shipping" className="data-[state=active]:bg-white">
                        <Truck className="h-4 w-4 mr-2" />
                        Shipping
                    </TabsTrigger>
                    <TabsTrigger value="storefront" className="data-[state=active]:bg-white">
                        <Megaphone className="h-4 w-4 mr-2" />
                        Storefront
                    </TabsTrigger>
                    <TabsTrigger value="security" className="data-[state=active]:bg-white">
                        <Shield className="h-4 w-4 mr-2" />
                        Security
                    </TabsTrigger>
                </TabsList>

                {/* Tab 1: General Details */}
                <TabsContent value="general" className="space-y-4 mt-6">
                    {/* Store Information Card */}
                    <Card className="border-stone-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-stone-900">General Information</CardTitle>
                            <CardDescription className="text-stone-500">
                                Update your store&apos;s basic information and contact details.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="storeName" className="text-stone-700">Store Name</Label>
                                <Input
                                    id="storeName"
                                    value={generalData.storeName}
                                    onChange={(e) => setGeneralData({ ...generalData, storeName: e.target.value })}
                                    className="border-stone-200 focus:border-stone-400"
                                    placeholder="Knotiq Rugs"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="supportEmail" className="text-stone-700">Support Email</Label>
                                <Input
                                    id="supportEmail"
                                    type="email"
                                    value={generalData.supportEmail}
                                    onChange={(e) => setGeneralData({ ...generalData, supportEmail: e.target.value })}
                                    className="border-stone-200 focus:border-stone-400"
                                    placeholder="info@knotiqrugs.com"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="supportPhone" className="text-stone-700">Support Phone</Label>
                                <Input
                                    id="supportPhone"
                                    type="tel"
                                    value={generalData.supportPhone}
                                    onChange={(e) => setGeneralData({ ...generalData, supportPhone: e.target.value })}
                                    className="border-stone-200 focus:border-stone-400"
                                    placeholder="972-585-5703"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Price Visibility Card */}
                    <Card className="border-stone-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-stone-900 flex items-center gap-2">
                                <DollarSign className="h-5 w-5" />
                                Price Visibility
                            </CardTitle>
                            <CardDescription className="text-stone-500">
                                Control whether prices are displayed across your website.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between p-4 bg-stone-50 rounded-lg border border-stone-200">
                                <div>
                                    <h4 className="font-medium text-stone-900">Show Prices</h4>
                                    <p className="text-xs text-stone-500 mt-1">
                                        When disabled, prices will be hidden site-wide
                                    </p>
                                </div>
                                <Switch
                                    checked={generalData.isPriceVisible}
                                    onCheckedChange={(checked) => setGeneralData({ ...generalData, isPriceVisible: checked })}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Social Media Card */}
                    <Card className="border-stone-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-stone-900 flex items-center gap-2">
                                <Share2 className="h-5 w-5" />
                                Social Media Links
                            </CardTitle>
                            <CardDescription className="text-stone-500">
                                Enable and configure social media platforms. Only enabled platforms with valid URLs will be displayed.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {SOCIAL_PLATFORMS.map(({ key, label, icon: Icon, placeholder }) => {
                                const socialData = generalData.socialLinks?.[key];
                                const isEnabled = socialData?.enabled || false;
                                const url = socialData?.url || '';

                                return (
                                    <div key={key} className="space-y-3 p-4 bg-stone-50 rounded-lg border border-stone-200">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Icon className="h-5 w-5 text-stone-600" />
                                                <div>
                                                    <h4 className="font-medium text-stone-900">{label}</h4>
                                                    <p className="text-xs text-stone-500">
                                                        {isEnabled ? 'Visible on website' : 'Hidden from website'}
                                                    </p>
                                                </div>
                                            </div>
                                            <Switch
                                                checked={isEnabled}
                                                onCheckedChange={(checked) => handleSocialToggle(key, checked)}
                                            />
                                        </div>

                                        {isEnabled && (
                                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                                <Label htmlFor={`${key}-url`} className="text-stone-700">
                                                    {label} URL
                                                </Label>
                                                <Input
                                                    id={`${key}-url`}
                                                    type="url"
                                                    value={url}
                                                    onChange={(e) => handleSocialUrlChange(key, e.target.value)}
                                                    className="border-stone-200 focus:border-stone-400"
                                                    placeholder={placeholder}
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>

                    {/* Save Button */}
                    <Button
                        onClick={handleGeneralSave}
                        disabled={isPending}
                        className="bg-stone-900 hover:bg-stone-800 text-white"
                    >
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save General Settings
                    </Button>
                </TabsContent>

                {/* Tab 2: Shipping & Taxes */}
                <TabsContent value="shipping" className="space-y-4 mt-6">
                    <Card className="border-stone-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-stone-900">Shipping & Tax Configuration</CardTitle>
                            <CardDescription className="text-stone-500">
                                Configure shipping costs, tax rates, and free shipping thresholds.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="shippingCost" className="text-stone-700">Shipping Cost ($)</Label>
                                <Input
                                    id="shippingCost"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={shippingData.shippingCost}
                                    onChange={(e) => setShippingData({ ...shippingData, shippingCost: parseFloat(e.target.value) || 0 })}
                                    className="border-stone-200 focus:border-stone-400"
                                    placeholder="0.00"
                                />
                                <p className="text-xs text-stone-500">Standard shipping cost per order.</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="taxRate" className="text-stone-700">Tax Rate (%)</Label>
                                <Input
                                    id="taxRate"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="100"
                                    value={shippingData.taxRate}
                                    onChange={(e) => setShippingData({ ...shippingData, taxRate: parseFloat(e.target.value) || 0 })}
                                    className="border-stone-200 focus:border-stone-400"
                                    placeholder="0.00"
                                />
                                <p className="text-xs text-stone-500">Sales tax percentage applied to orders.</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="freeShippingThreshold" className="text-stone-700">Free Shipping Threshold ($)</Label>
                                <Input
                                    id="freeShippingThreshold"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={shippingData.freeShippingThreshold}
                                    onChange={(e) => setShippingData({ ...shippingData, freeShippingThreshold: parseFloat(e.target.value) || 0 })}
                                    className="border-stone-200 focus:border-stone-400"
                                    placeholder="0.00"
                                />
                                <p className="text-xs text-stone-500">Minimum cart total for free shipping. Set to 0 to disable.</p>
                            </div>

                            <Button
                                onClick={handleShippingSave}
                                disabled={isPending}
                                className="bg-stone-900 hover:bg-stone-800 text-white"
                            >
                                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab 3: Storefront */}
                <TabsContent value="storefront" className="space-y-4 mt-6">
                    <Card className="border-stone-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-stone-900">Storefront Customization</CardTitle>
                            <CardDescription className="text-stone-500">
                                Manage announcement bar and hero section visuals.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            {/* Announcement Bar */}
                            <div className="space-y-4 p-4 bg-stone-50 rounded-lg border border-stone-200">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-medium text-stone-900">Announcement Bar</h4>
                                        <p className="text-xs text-stone-500">Display a message at the top of your store.</p>
                                    </div>
                                    <Switch
                                        checked={storefrontData.announcementEnabled}
                                        onCheckedChange={(checked) => setStorefrontData({ ...storefrontData, announcementEnabled: checked })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="announcementText" className="text-stone-700">Announcement Text</Label>
                                    <Input
                                        id="announcementText"
                                        value={storefrontData.announcementText}
                                        onChange={(e) => setStorefrontData({ ...storefrontData, announcementText: e.target.value })}
                                        className="border-stone-200 focus:border-stone-400"
                                        placeholder="Summer Sale Live - 20% Off All Rugs!"
                                        disabled={!storefrontData.announcementEnabled}
                                    />
                                </div>
                            </div>

                            <Separator className="bg-stone-200" />

                            {/* Hero Section */}
                            <div className="space-y-6">
                                <div className="space-y-1">
                                    <h4 className="font-medium text-stone-900">Hero Section</h4>
                                    <p className="text-xs text-stone-500">Customize the main banner of your homepage. Upload multiple images for a background carousel.</p>
                                </div>

                                {/* Hero Image Upload */}
                                <div className="space-y-2">
                                    <Label className="text-stone-700">Hero Images</Label>
                                    <ImageUpload
                                        value={storefrontData.heroImages}
                                        onChange={(url) => setStorefrontData((prev) => ({
                                            ...prev,
                                            heroImages: [...prev.heroImages, url]
                                        }))}
                                        onRemove={(url) => setStorefrontData((prev) => ({
                                            ...prev,
                                            heroImages: prev.heroImages.filter((image) => image !== url)
                                        }))}
                                        disabled={isPending}
                                    />
                                    <p className="text-xs text-stone-500">Add 2 or more images to enable the carousel slideshow.</p>
                                </div>

                                {/* Hero Text */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="heroTitle" className="text-stone-700">Hero Title</Label>
                                        <Input
                                            id="heroTitle"
                                            value={storefrontData.heroTitle}
                                            onChange={(e) => setStorefrontData({ ...storefrontData, heroTitle: e.target.value })}
                                            className="border-stone-200 focus:border-stone-400"
                                            placeholder="Exquisite Handmade Rugs"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="heroDescription" className="text-stone-700">Hero Description</Label>
                                        <Textarea
                                            id="heroDescription"
                                            value={storefrontData.heroDescription}
                                            onChange={(e) => setStorefrontData({ ...storefrontData, heroDescription: e.target.value })}
                                            className="border-stone-200 focus:border-stone-400 min-h-[40px]"
                                            placeholder="Discover our collection of premium hand-knotted carpets..."
                                        />
                                    </div>
                                </div>

                                {/* Hero CTA Button */}
                                <div className="space-y-4 p-4 bg-stone-50 rounded-lg border border-stone-200">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-medium text-stone-900">Call-to-Action Button</h4>
                                            <p className="text-xs text-stone-500">Show a button to link to your products or collections.</p>
                                        </div>
                                        <Switch
                                            checked={storefrontData.heroButtonEnabled}
                                            onCheckedChange={(checked) => setStorefrontData({ ...storefrontData, heroButtonEnabled: checked })}
                                        />
                                    </div>

                                    {storefrontData.heroButtonEnabled && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <div className="space-y-2">
                                                <Label htmlFor="heroButtonText" className="text-stone-700">Button Text</Label>
                                                <Input
                                                    id="heroButtonText"
                                                    value={storefrontData.heroButtonText}
                                                    onChange={(e) => setStorefrontData({ ...storefrontData, heroButtonText: e.target.value })}
                                                    className="border-stone-200 focus:border-stone-400"
                                                    placeholder="Shop Now"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="heroButtonUrl" className="text-stone-700">Button URL</Label>
                                                <Input
                                                    id="heroButtonUrl"
                                                    value={storefrontData.heroButtonUrl}
                                                    onChange={(e) => setStorefrontData({ ...storefrontData, heroButtonUrl: e.target.value })}
                                                    className="border-stone-200 focus:border-stone-400"
                                                    placeholder="/products"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Button
                                onClick={handleStorefrontSave}
                                disabled={isPending}
                                className="bg-stone-900 hover:bg-stone-800 text-white"
                            >
                                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab 4: Security */}
                <TabsContent value="security" className="space-y-4 mt-6">
                    <Card className="border-stone-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-stone-900">Security Settings</CardTitle>
                            <CardDescription className="text-stone-500">
                                Manage password and authentication settings.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-6 bg-stone-50 rounded-lg border border-stone-200 text-center">
                                <Shield className="h-12 w-12 mx-auto text-stone-400 mb-3" />
                                <h4 className="font-medium text-stone-900 mb-2">Password Management</h4>
                                <p className="text-sm text-stone-500 mb-4">
                                    Password change functionality will be implemented with authentication system.
                                </p>
                                <Button variant="outline" disabled className="border-stone-300 text-stone-500">
                                    Coming Soon
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};
