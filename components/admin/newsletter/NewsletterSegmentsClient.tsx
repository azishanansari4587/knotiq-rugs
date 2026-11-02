"use client";

import Link from "next/link";
import {
  Layers,
  Users,
  Compass,
  Building2,
  Globe,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";

interface SegmentInfo {
  id: string;
  name: string;
  description: string;
  count: number;
  iconName: string;
  filterQuery: string;
  badgeText: string;
}

interface Props {
  segments: SegmentInfo[];
}

export default function NewsletterSegmentsClient({ segments }: Props) {
  const getIcon = (name: string) => {
    switch (name) {
      case "trade":
        return <Building2 className="w-5 h-5 text-[#A88A4E]" />;
      case "arabic":
        return <Globe className="w-5 h-5 text-[#1B2A41]" />;
      case "engaged":
        return <Sparkles className="w-5 h-5 text-[#2C6E49]" />;
      case "at_risk":
        return <AlertTriangle className="w-5 h-5 text-[#B5573A]" />;
      default:
        return <Users className="w-5 h-5 text-[#5F574D]" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Audience Segments"
          description="Pre-computed smart lists based on language, buyer persona, and engagement levels"
        />
        <Link href="/admin/newsletter/campaigns/new">
          <Button className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs font-medium">
            Broadcast to a Segment
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {segments.map((seg) => (
          <div
            key={seg.id}
            className="bg-white rounded-xl border border-[#E2D9CB] p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-[#1B2A41]/40 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-lg bg-[#FAF7F2] border border-[#E2D9CB] flex items-center justify-center">
                  {getIcon(seg.iconName)}
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#E2D9CB] text-[#5F574D]">
                  {seg.badgeText}
                </span>
              </div>

              <div>
                <h3 className="font-serif text-lg font-medium text-[#1F1B16]">{seg.name}</h3>
                <p className="text-xs text-[#5F574D] mt-1 leading-relaxed">
                  {seg.description}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2D9CB] flex items-center justify-between">
              <div>
                <span className="text-[11px] text-[#5F574D] block uppercase tracking-wider">
                  Audience Size
                </span>
                <span className="font-serif text-xl font-medium text-[#1F1B16]">
                  {seg.count}
                </span>
              </div>

              <Link href={`/admin/newsletter/subscribers?${seg.filterQuery}`}>
                <Button variant="ghost" size="sm" className="text-xs text-[#1B2A41] h-8">
                  View Subscribers <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

