"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Save,
  ShieldCheck,
  Mail,
  Sliders,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { updateNewsletterSettingsAdmin } from "@/actions/admin-newsletter";

interface SettingsData {
  provider: string;
  defaultSenderName: string;
  defaultSenderEmail: string;
  sendingDomain?: string;
  bounceThreshold: number;
  autoPauseOnSpike: boolean;
  welcomeSeriesEnabled: boolean;
  weeklyDigestEnabled: boolean;
  doubleOptInRequired: boolean;
}

interface Props {
  initialSettings: SettingsData;
}

export default function NewsletterSettingsClient({ initialSettings }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [provider, setProvider] = useState(initialSettings.provider);
  const [senderName, setSenderName] = useState(initialSettings.defaultSenderName);
  const [senderEmail, setSenderEmail] = useState(initialSettings.defaultSenderEmail);
  const [sendingDomain, setSendingDomain] = useState(initialSettings.sendingDomain || "knotiqrugs.com");
  const [bounceThreshold, setBounceThreshold] = useState(initialSettings.bounceThreshold);
  const [autoPauseOnSpike, setAutoPauseOnSpike] = useState(initialSettings.autoPauseOnSpike);
  const [welcomeSeriesEnabled, setWelcomeSeriesEnabled] = useState(initialSettings.welcomeSeriesEnabled);
  const [doubleOptInRequired, setDoubleOptInRequired] = useState(initialSettings.doubleOptInRequired);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateNewsletterSettingsAdmin({
        provider,
        defaultSenderName: senderName,
        defaultSenderEmail: senderEmail,
        sendingDomain,
        bounceThreshold,
        autoPauseOnSpike,
        welcomeSeriesEnabled,
        doubleOptInRequired,
      });

      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Newsletter Governance & Settings"
        description="Configure deliverability providers, default sender identity, and safety thresholds"
      />

      <form onSubmit={handleSave} className="space-y-6 max-w-2xl text-[#1F1B16]">
        {/* Sender Identity */}
        <div className="bg-white p-6 rounded-xl border border-[#E2D9CB] shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2D9CB]">
            <Mail className="w-5 h-5 text-[#A88A4E]" />
            <h3 className="font-serif text-lg font-medium text-[#1F1B16]">
              Sender Identity & Branding
            </h3>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
              Default Sender Name
            </label>
            <input
              type="text"
              required
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
              Default Sender Email (Must match verified DKIM/SPF domain)
            </label>
            <input
              type="email"
              required
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
              Sending Domain (Custom Brand Domain)
            </label>
            <input
              type="text"
              required
              value={sendingDomain}
              onChange={(e) => setSendingDomain(e.target.value)}
              placeholder="knotiqrugs.com"
              className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
              Active Sending Provider
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md bg-white focus:outline-none"
            >
              <option value="SMTP">Hostinger Professional SMTP (info@knotiqrugs.com) [Connected]</option>
              <option value="RESEND">Resend API (knotiqrugs.com)</option>
              <option value="MOCK_CONSOLE">Mock Console Transport (Local Dev / Staging)</option>
            </select>
          </div>
        </div>

        {/* Deliverability & Protection */}
        <div className="bg-white p-6 rounded-xl border border-[#E2D9CB] shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2D9CB]">
            <ShieldCheck className="w-5 h-5 text-[#2C6E49]" />
            <h3 className="font-serif text-lg font-medium text-[#1F1B16]">
              Safety Thresholds & Verification
            </h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E2D9CB] bg-[#FAF7F2] cursor-pointer">
              <input
                type="checkbox"
                checked={doubleOptInRequired}
                onChange={(e) => setDoubleOptInRequired(e.target.checked)}
                className="mt-0.5 accent-[#1B2A41]"
              />
              <div className="text-xs">
                <span className="font-semibold text-[#1F1B16] block">
                  Enforce Double Opt-In (7-Day Expiring Token)
                </span>
                <span className="text-[#5F574D]">
                  Guarantees that only verified inboxes join your lists, safeguarding your sender reputation from invalid addresses or malicious signups.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E2D9CB] bg-[#FAF7F2] cursor-pointer">
              <input
                type="checkbox"
                checked={autoPauseOnSpike}
                onChange={(e) => setAutoPauseOnSpike(e.target.checked)}
                className="mt-0.5 accent-[#1B2A41]"
              />
              <div className="text-xs">
                <span className="font-semibold text-[#1F1B16] block">
                  Auto-Pause Campaigns on Bounce Spike
                </span>
                <span className="text-[#5F574D]">
                  Automatically halts campaign queues if bounce rate exceeds the threshold below, preventing ISP blacklisting.
                </span>
              </div>
            </label>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Bounce Auto-Pause Threshold (%)
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={bounceThreshold}
                onChange={(e) => setBounceThreshold(parseInt(e.target.value, 10))}
                className="w-32 text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E2D9CB] bg-[#FAF7F2] cursor-pointer">
              <input
                type="checkbox"
                checked={welcomeSeriesEnabled}
                onChange={(e) => setWelcomeSeriesEnabled(e.target.checked)}
                className="mt-0.5 accent-[#1B2A41]"
              />
              <div className="text-xs">
                <span className="font-semibold text-[#1F1B16] block">
                  Enable Welcome Automation Drip
                </span>
                <span className="text-[#5F574D]">
                  Automatically enlists newly confirmed subscribers into the 7-day heritage introduction sequence.
                </span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isPending}
            className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs font-medium"
          >
            {isPending ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}

