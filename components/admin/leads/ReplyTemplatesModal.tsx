"use client";

import React, { useState, useMemo } from "react";
import { UnifiedLead } from "@/types/leads";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Mail, MessageCircle, ExternalLink, Send, Copy, Check, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { logLeadReply } from "@/actions/leads";

interface ReplyTemplatesModalProps {
    lead: UnifiedLead;
    isOpen: boolean;
    onClose: () => void;
    onReplySent?: () => void;
}

interface TemplateDef {
    id: string;
    name: string;
    channel: "email" | "whatsapp" | "both";
    subject?: string;
    body: string;
}

const TEMPLATES: TemplateDef[] = [
    {
        id: "first_touch",
        name: "First Touch / Concierge Greeting",
        channel: "both",
        subject: "Thank you for contacting Knotiq Rugs Atelier",
        body: `Dear {{name}},

Thank you for reaching out to Knotiq Rugs Atelier regarding your {{leadType}} inquiry.

We have received your details, and our Bhadohi master artisans and rug concierges are reviewing your requirements. We would be delighted to assist you in selecting the ideal weave, material blend (New Zealand Wool, Pure Mulberry Silk, or Handspun Jute), and sizing for your space.

Could you let us know your preferred timeline or if you have specific color palettes in mind?

Warm regards,
Atelier Concierge Team
Knotiq Rugs`,
    },
    {
        id: "custom_specs",
        name: "Custom Rug Consultation & Spec Sheet",
        channel: "both",
        subject: "Custom Rug Weave & Sizing Proposal - Knotiq Rugs",
        body: `Dear {{name}},

Thank you for your custom rug inquiry. We are excited about crafting this bespoke piece for your project.

Based on your initial dimensions and preferences, we are preparing a technical weave specification and high-resolution digital rendering. Our custom process includes:
1. CAD & Color matching approval
2. Hand-knotting / hand-tufting by generational weavers in Bhadohi
3. Premium finishing, sun-washing, and global door-to-door delivery

Are there any existing floor plans or swatches you would like us to coordinate with?

Best regards,
Knotiq Rugs Custom Atelier`,
    },
    {
        id: "quote_ready",
        name: "Quotation & Pricing Details",
        channel: "both",
        subject: "Formal Quotation & Delivery Estimates - Knotiq Rugs",
        body: `Dear {{name}},

We are pleased to provide the quotation for your {{leadType}} request.

Our estimate includes master craftsmanship, hand-finished edges, premium backing, and insured international freight.

Please review the attached details and let us know if you would like to proceed with fiber sampling or formal invoice generation.

Sincerely,
Atelier Sales Desk
Knotiq Rugs`,
    },
    {
        id: "sample_dispatch",
        name: "Material & Color Swatch Dispatch",
        channel: "both",
        subject: "Your Knotiq Rugs Material Swatches Are On Their Way",
        body: `Hi {{name}},

Great news! We have prepared physical weave and yarn swatches for your evaluation.

Our artisan team has carefully selected the wool and silk yarn tufts representing your chosen palette. You will be able to touch and evaluate the fiber density and luster directly in your space's natural light.

Tracking will be shared shortly upon dispatch.

Best regards,
Knotiq Rugs Team`,
    },
    {
        id: "trade_welcome",
        name: "Trade Program Approval & Welcome",
        channel: "both",
        subject: "Welcome to the Knotiq Rugs Trade Program - {{company}}",
        body: `Dear {{name}},

Congratulations! We are delighted to welcome {{company}} to the Knotiq Rugs Trade Partner Program.

Your trade account is now active with preferential trade pricing, dedicated atelier liaison support, custom strike-off sampling, and prioritized production scheduling.

You may access the trade catalogue and submit RFQs directly online, or coordinate bespoke project commissions with our team.

Welcome to our artisan family!

Warm regards,
Head of B2B Trade Relations
Knotiq Rugs`,
    },
    {
        id: "trade_info_req",
        name: "Trade Info / Documentation Request",
        channel: "both",
        subject: "Additional Details for Your Knotiq Rugs Trade Application",
        body: `Dear {{name}},

Thank you for applying to the Knotiq Rugs Trade Program on behalf of {{company}}.

To complete your trade tier setup and tax exemption verification, could you kindly provide:
- A copy of your interior design license, business registration, or resale certificate
- Your preferred delivery port/location for volume shipments

Once received, our trade director will finalize your account tier within 24 hours.

Warm regards,
Trade Partner Desk
Knotiq Rugs`,
    },
    {
        id: "catalogue_followup",
        name: "Catalogue Sent Follow-up",
        channel: "both",
        subject: "Exploring Knotiq Rugs Collections - Need Sizing or Swatches?",
        body: `Dear {{name}},

We hope you enjoyed exploring the Knotiq Rugs digital catalogue.

Whether you are looking for ready-to-ship heritage masterpieces or tailored runner lengths, we are here to assist with custom sizes, colorway variations, or physical material samples.

Feel free to reply to this message or WhatsApp us with any rug names that caught your eye!

Warmly,
Knotiq Rugs Concierge`,
    },
];

export const ReplyTemplatesModal: React.FC<ReplyTemplatesModalProps> = ({
    lead,
    isOpen,
    onClose,
    onReplySent,
}) => {
    const [channel, setChannel] = useState<"email" | "whatsapp">("email");
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>("first_touch");
    const [subject, setSubject] = useState<string>("");
    const [body, setBody] = useState<string>("");
    const [isSending, setIsSending] = useState(false);
    const [copied, setCopied] = useState(false);

    // Lead variables for replacement
    const leadTypeLabel = useMemo(() => {
        switch (lead.type) {
            case "inquiry": return "inquiry";
            case "custom_order": return "custom rug";
            case "wholesale": return "wholesale order";
            case "trade_application": return "trade program";
            case "catalogue_request": return "catalogue request";
            default: return "inquiry";
        }
    }, [lead.type]);

    const interpolate = (text: string) => {
        return text
            .replace(/{{name}}/g, lead.contactName || "Valued Client")
            .replace(/{{company}}/g, lead.companyName || "your company")
            .replace(/{{leadType}}/g, leadTypeLabel);
    };

    // Initialize template text on change
    React.useEffect(() => {
        const tpl = TEMPLATES.find((t) => t.id === selectedTemplateId) || TEMPLATES[0];
        setSubject(interpolate(tpl.subject || "Regarding your Knotiq Rugs inquiry"));
        setBody(interpolate(tpl.body));
    }, [selectedTemplateId, lead]);

    const handleCopy = () => {
        navigator.clipboard.writeText(body);
        setCopied(true);
        toast.success("Message copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
    };

    const handleOpenWhatsApp = () => {
        const cleanPhone = (lead.contactPhone || "").replace(/\D/g, "");
        if (!cleanPhone) {
            toast.error("This lead does not have a valid phone number.");
            return;
        }
        const encoded = encodeURIComponent(body);
        window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, "_blank");
    };

    const handleOpenMailto = () => {
        if (!lead.contactEmail) {
            toast.error("This lead does not have an email address.");
            return;
        }
        const mailto = `mailto:${lead.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(mailto, "_blank");
    };

    const handleSaveAndSend = async () => {
        if (!body.trim()) {
            toast.error("Message body cannot be empty.");
            return;
        }

        setIsSending(true);
        try {
            const res = await logLeadReply(lead.id, lead.type, {
                channel,
                recipient: channel === "email" ? lead.contactEmail : (lead.contactPhone || ""),
                subject: channel === "email" ? subject : undefined,
                body,
                templateName: TEMPLATES.find((t) => t.id === selectedTemplateId)?.name,
            });

            if (res.success) {
                toast.success(res.message);
                onReplySent?.();
                onClose();
            } else {
                toast.error(res.message || "Failed to log reply.");
            }
        } catch {
            toast.error("An error occurred while logging reply.");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-stone-900 font-serif">
                        <Sparkles className="w-5 h-5 text-amber-600" />
                        Reply to Lead: {lead.contactName}
                    </DialogTitle>
                    <DialogDescription className="text-stone-500">
                        Choose a pre-approved template or compose a custom reply. Sending updates the 24h SLA and moves stage to Contacted.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2 overflow-y-auto pr-1">
                    {/* Channel Selector */}
                    <div className="flex items-center justify-between bg-stone-50 p-2.5 rounded-lg border border-stone-200">
                        <span className="text-xs font-semibold text-stone-700 uppercase tracking-wider">
                            Communication Channel
                        </span>
                        <Tabs value={channel} onValueChange={(v) => setChannel(v as any)}>
                            <TabsList className="bg-stone-200/60 h-8">
                                <TabsTrigger value="email" className="text-xs h-7 gap-1.5 data-[state=active]:bg-white">
                                    <Mail className="w-3.5 h-3.5" />
                                    Email ({lead.contactEmail || "N/A"})
                                </TabsTrigger>
                                <TabsTrigger value="whatsapp" className="text-xs h-7 gap-1.5 data-[state=active]:bg-white">
                                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                                    WhatsApp ({lead.contactPhone || "N/A"})
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>

                    {/* Template Picker */}
                    <div className="space-y-1.5">
                        <Label htmlFor="templateSelect" className="text-xs font-medium text-stone-700">
                            Reply Template
                        </Label>
                        <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                            <SelectTrigger id="templateSelect" className="h-9 text-xs">
                                <SelectValue placeholder="Select a template" />
                            </SelectTrigger>
                            <SelectContent>
                                {TEMPLATES.map((tpl) => (
                                    <SelectItem key={tpl.id} value={tpl.id} className="text-xs">
                                        {tpl.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Email Subject Line (Email Only) */}
                    {channel === "email" && (
                        <div className="space-y-1.5 animate-in fade-in duration-150">
                            <Label htmlFor="emailSubject" className="text-xs font-medium text-stone-700">
                                Email Subject Line
                            </Label>
                            <Input
                                id="emailSubject"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="h-9 text-xs"
                                placeholder="Enter email subject"
                            />
                        </div>
                    )}

                    {/* Message Body */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="messageBody" className="text-xs font-medium text-stone-700">
                                Message Content
                            </Label>
                            <button
                                type="button"
                                onClick={handleCopy}
                                className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-stone-800 transition-colors"
                            >
                                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                <span>{copied ? "Copied" : "Copy text"}</span>
                            </button>
                        </div>
                        <Textarea
                            id="messageBody"
                            rows={8}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            className="font-mono text-xs leading-relaxed"
                            placeholder="Type your message..."
                        />
                    </div>
                </div>

                <DialogFooter className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-3 border-t border-stone-200 mt-2">
                    <div className="flex items-center gap-2">
                        {channel === "whatsapp" && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleOpenWhatsApp}
                                className="text-xs gap-1.5 border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                            >
                                <ExternalLink className="w-3.5 h-3.5" />
                                Launch WhatsApp Web
                            </Button>
                        )}
                        {channel === "email" && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleOpenMailto}
                                className="text-xs gap-1.5 text-stone-700"
                            >
                                <ExternalLink className="w-3.5 h-3.5" />
                                Open Mail Client
                            </Button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onClose}
                            className="text-xs text-stone-600"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={isSending}
                            onClick={handleSaveAndSend}
                            className="text-xs gap-1.5 bg-stone-900 hover:bg-stone-800 text-white"
                        >
                            {isSending ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <Send className="w-3.5 h-3.5" />
                            )}
                            <span>{channel === "email" ? "Send & Record SLA Reply" : "Record WhatsApp SLA Reply"}</span>
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
