"use client";

import { useState } from "react";
import {
  Sparkles,
  Clock,
  CheckCircle2,
  Play,
  Pause,
  ArrowRight,
  ShieldCheck,
  Mail,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface AutomationFlow {
  id: string;
  name: string;
  triggerType: string;
  description: string;
  isActive: boolean;
  stepsCount: number;
  activeRunsCount: number;
  completedRunsCount: number;
  steps: Array<{
    stepOrder: number;
    delayHours: number;
    subject: string;
  }>;
}

interface Props {
  automations: AutomationFlow[];
}

export default function NewsletterAutomationsClient({ automations }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Automations & Drip Sequences"
          description="Multi-step behavioral flows triggered by subscription confirmation, trade signups, or orders"
        />
      </div>

      <div className="space-y-5">
        {automations.map((auto) => (
          <div
            key={auto.id}
            className="bg-white rounded-xl border border-[#E2D9CB] p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-xl font-medium text-[#1F1B16]">
                    {auto.name}
                  </h3>
                  {auto.isActive ? (
                    <Badge className="bg-[#EBF4EE] text-[#2C6E49] border-[#C5E0D0]">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Active Automated
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-stone-400">
                      Paused
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-[#5F574D] max-w-xl">
                  {auto.description}
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono text-[#5F574D]">
                <div>
                  <span className="text-[#1F1B16] font-semibold">{auto.activeRunsCount}</span> active
                </div>
                <div>
                  <span className="text-[#1F1B16] font-semibold">{auto.completedRunsCount}</span> completed
                </div>
              </div>
            </div>

            {/* Sequence Steps Timeline */}
            <div className="pt-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5F574D] block mb-3">
                Sequence Workflow ({auto.steps.length} Steps)
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {auto.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg border border-[#E2D9CB] bg-[#FAF7F2] text-xs space-y-1.5 relative"
                  >
                    <div className="flex items-center justify-between text-[#A88A4E] font-medium text-[11px]">
                      <span>Step {step.stepOrder}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {step.delayHours === 0
                          ? "Immediately"
                          : `+${step.delayHours} Hours`}
                      </span>
                    </div>
                    <div className="font-semibold text-[#1F1B16] truncate">
                      {step.subject}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

