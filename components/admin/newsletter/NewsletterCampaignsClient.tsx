"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail,
  Send,
  Calendar,
  Clock,
  Plus,
  CheckCircle2,
  AlertCircle,
  Eye,
  XCircle,
  BarChart3,
  RotateCw,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  cancelCampaignAdmin,
  sendTestCampaignEmailAdmin,
} from "@/actions/admin-newsletter";

export interface CampaignSummary {
  id: string;
  name: string;
  subject: string;
  status: "DRAFT" | "SCHEDULED" | "SENDING" | "SENT" | "PAUSED" | "CANCELLED" | "FAILED";
  scheduledAt: string | null;
  sentAt: string | null;
  createdAt: string;
  recipientCount: number;
  templateName?: string | null;
}

interface Props {
  campaigns: CampaignSummary[];
}

export default function NewsletterCampaignsClient({ campaigns }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [testModalTarget, setTestModalTarget] = useState<CampaignSummary | null>(null);
  const [testEmail, setTestEmail] = useState("");

  const handleSendTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testModalTarget || !testEmail) return;

    startTransition(async () => {
      const res = await sendTestCampaignEmailAdmin(testModalTarget.id, testEmail);
      if (res.success) {
        toast.success(res.message);
        setTestModalTarget(null);
        setTestEmail("");
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleCancel = (campaign: CampaignSummary) => {
    if (!confirm(`Are you sure you want to cancel dispatch for "${campaign.name}"?`)) return;

    startTransition(async () => {
      const res = await cancelCampaignAdmin(campaign.id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  const renderStatus = (status: CampaignSummary["status"]) => {
    switch (status) {
      case "SENT":
        return (
          <Badge className="bg-[#EBF4EE] text-[#2C6E49] border-[#C5E0D0]">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Sent
          </Badge>
        );
      case "SCHEDULED":
        return (
          <Badge className="bg-[#FFF8E6] text-[#A88A4E] border-[#E8D8B0]">
            <Clock className="w-3 h-3 mr-1" /> Scheduled
          </Badge>
        );
      case "SENDING":
        return (
          <Badge className="bg-sky-100 text-sky-800 border-sky-200">
            <RotateCw className="w-3 h-3 mr-1 animate-spin" /> Sending...
          </Badge>
        );
      case "DRAFT":
        return (
          <Badge variant="outline" className="text-stone-600 border-stone-300">
            Draft
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge variant="outline" className="text-rose-600 border-rose-200">
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Campaigns"
          description="Design, preview, and dispatch curated newsletters and seasonal lookbooks"
        />
        <Link href="/admin/newsletter/campaigns/new">
          <Button className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs font-medium">
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Create Campaign
          </Button>
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-[#E2D9CB] p-8 space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#FAF7F2] text-[#A88A4E] flex items-center justify-center mx-auto border border-[#E2D9CB]">
            <Mail className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-medium text-[#1F1B16]">No Campaigns Created Yet</h3>
            <p className="text-xs text-[#5F574D] max-w-sm mx-auto">
              Draft your first newsletter to engage verified subscribers with hand-knotted rug lookbooks and craft stories.
            </p>
          </div>
          <Link href="/admin/newsletter/campaigns/new">
            <Button className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs font-medium">
              Create Your First Campaign
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E2D9CB] overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F2] border-b border-[#E2D9CB] text-[#5F574D] uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Campaign Name</th>
                <th className="py-3 px-4">Subject Line</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Recipients</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D9CB]">
              {campaigns.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF7F2]/50 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-[#1F1B16]">
                    <Link
                      href={`/admin/newsletter/campaigns/${c.id}`}
                      className="hover:underline flex items-center gap-2"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#5F574D]" />
                      <span>{c.name}</span>
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 text-[#5F574D] max-w-xs truncate">
                    {c.subject}
                  </td>
                  <td className="py-3.5 px-4">{renderStatus(c.status)}</td>
                  <td className="py-3.5 px-4 text-[#5F574D] font-mono">
                    {c.recipientCount} sent
                  </td>
                  <td className="py-3.5 px-4 text-[#5F574D] whitespace-nowrap">
                    {c.sentAt || c.scheduledAt || c.createdAt}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setTestModalTarget(c);
                        setTestEmail("");
                      }}
                      className="text-xs h-7 text-[#1B2A41]"
                    >
                      Test
                    </Button>

                    <Link href={`/admin/newsletter/campaigns/${c.id}`}>
                      <Button variant="outline" size="sm" className="text-xs h-7 border-[#E2D9CB]">
                        View
                      </Button>
                    </Link>

                    {c.status === "SCHEDULED" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCancel(c)}
                        className="text-xs h-7 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                      >
                        Cancel
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Test Email Modal */}
      {testModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSendTest}
            className="bg-white rounded-xl border border-[#E2D9CB] p-6 max-w-md w-full space-y-4 shadow-xl text-[#1F1B16]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-medium">Send Test Dispatch</h3>
              <button
                type="button"
                onClick={() => setTestModalTarget(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#5F574D]">
              Deliver a live test rendering of <strong>{testModalTarget.name}</strong> with sample unsubscribe tokens and headers.
            </p>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Recipient Email Address *
              </label>
              <input
                type="email"
                required
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="your.email@atelier.com"
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setTestModalTarget(null)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending || !testEmail}
                className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs"
              >
                {isPending ? "Sending..." : "Dispatch Test"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

