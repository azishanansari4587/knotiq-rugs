/* eslint-disable @typescript-eslint/no-explicit-any */
import { getSettings } from "@/actions/settings";
import { SettingsClient } from "@/components/admin/SettingsClient";

const SettingsPage = async () => {
    const result = await getSettings();

    if (!result.success || !result.data) {
        return (
            <div className="flex-col">
                <div className="flex-1 space-y-4 p-8 pt-6">
                    <div className="text-center py-12">
                        <p className="text-stone-500">Failed to load settings. Please try again.</p>
                    </div>
                </div>
            </div>
        );
    }

    const settings = result.data;

    // Format data for client component
    const settingsData = {
        storeName: settings.storeName,
        supportEmail: settings.supportEmail,
        supportPhone: settings.supportPhone,
        isPriceVisible: settings.isPriceVisible,
        socialLinks: settings.socialLinks as any || null,
        shippingCost: Number(settings.shippingCost),
        taxRate: Number(settings.taxRate),
        freeShippingThreshold: Number(settings.freeShippingThreshold),
        announcementText: settings.announcementText,
        announcementEnabled: settings.announcementEnabled,
        heroImageUrl: settings.heroImageUrl,
        heroTitle: settings.heroTitle,
        heroDescription: settings.heroDescription,
        heroButtonText: settings.heroButtonText,
        heroButtonUrl: settings.heroButtonUrl,
        heroButtonEnabled: settings.heroButtonEnabled,
        heroImages: Array.isArray(settings.heroImages) ? settings.heroImages : [],
    };

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <SettingsClient initialData={settingsData} />
            </div>
        </div>
    );
};

export default SettingsPage;
