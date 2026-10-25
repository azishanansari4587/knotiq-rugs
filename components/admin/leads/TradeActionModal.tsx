"use client";

import React, { useState } from "react";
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
import { CheckCircle2, XCircle, HelpCircle, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { executeTradeAction } from "@/actions/leads";

interface TradeActionModalProps {
    applicationId: string;
    companyName: string;
    contactName: string;
    action: "APPROVE" | "REJECT" | "REQUEST_INFO" | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export const TradeActionModal: React.FC<TradeActionModalProps> = ({
    applicationId,
    companyName,
    contactName,
    action,
    isOpen,
    onClose,
    onSuccess,
}) => {
    const [isLoading, setIsLoading] = useState(false);

    // Form states
    const [discountPercent, setDiscountPercent] = useState<number>(25);
    const [priceMultiplier, setPriceMultiplier] = useState<number>(0.75);
    const [notes, setNotes] = useState<string>("");

    // Required fields
    const [rejectReason, setRejectReason] = useState<string>("");
    const [infoQuestions, setInfoQuestions] = useState<string>("");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    if (!action) return null;

    const handleDiscountChange = (val: number) => {
        setDiscountPercent(val);
        setPriceMultiplier((100 - val) / 100);
    };

    const handleSubmit = async () => {
        setErrorMsg(null);

        if (action === "REJECT" && !rejectReason.trim()) {
            setErrorMsg("A rejection reason is strictly required before rejecting this application.");
            return;
        }

        if (action === "REQUEST_INFO" && !infoQuestions.trim()) {
            setErrorMsg("Please provide the questions or required documents for the applicant.");
            return;
        }

        setIsLoading(true);
        try {
            const res = await executeTradeAction(applicationId, action, {
                reason: rejectReason.trim(),
                infoQuestions: infoQuestions.trim(),
                discountPercent,
                priceMultiplier,
                notes: notes.trim(),
            });

            if (res.success) {
                toast.success(res.message);
                onSuccess?.();
                onClose();
            } else {
                toast.error(res.message || "Failed to execute trade action.");
                setErrorMsg(res.message || null);
            }
        } catch {
            toast.error("An error occurred executing this trade action.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    {action === "APPROVE" && (
                        <div className="flex items-center gap-2 text-emerald-700">
                            <CheckCircle2 className="w-5 h-5" />
                            <DialogTitle className="text-stone-900 font-serif">Approve Trade Application</DialogTitle>
                        </div>
                    )}
                    {action === "REJECT" && (
                        <div className="flex items-center gap-2 text-rose-700">
                            <XCircle className="w-5 h-5" />
                            <DialogTitle className="text-stone-900 font-serif">Reject Trade Application</DialogTitle>
                        </div>
                    )}
                    {action === "REQUEST_INFO" && (
                        <div className="flex items-center gap-2 text-amber-700">
                            <HelpCircle className="w-5 h-5" />
                            <DialogTitle className="text-stone-900 font-serif">Request More Information</DialogTitle>
                        </div>
                    )}

                    <DialogDescription className="text-stone-500 text-xs">
                        Company: <strong className="text-stone-800">{companyName}</strong> | Applicant: <strong className="text-stone-800">{contactName}</strong>
                    </DialogDescription>
                </DialogHeader>

                {errorMsg && (
                    <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-md text-xs">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                    </div>
                )}

                <div className="space-y-4 py-2 text-xs">
                    {/* APPROVE ACTION FIELDS */}
                    {action === "APPROVE" && (
                        <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="discountPercent" className="text-xs text-stone-700">
                                        Trade Discount (%) <span className="text-amber-600">*</span>
                                    </Label>
                                    <Input
                                        id="discountPercent"
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={discountPercent}
                                        onChange={(e) => handleDiscountChange(parseFloat(e.target.value) || 0)}
                                        className="h-8 text-xs"
                                    />
                                    <span className="text-[10px] text-stone-500">Negotiated tier (0–100%)</span>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="priceMultiplier" className="text-xs text-stone-700">
                                        Price Multiplier
                                    </Label>
                                    <Input
                                        id="priceMultiplier"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="1"
                                        value={priceMultiplier}
                                        onChange={(e) => setPriceMultiplier(parseFloat(e.target.value) || 1)}
                                        className="h-8 text-xs"
                                    />
                                    <span className="text-[10px] text-stone-500">Auto-calculated multiplier</span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="approveNotes" className="text-xs text-stone-700">
                                    Internal Approval Notes (Optional)
                                </Label>
                                <Textarea
                                    id="approveNotes"
                                    rows={3}
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Add any internal account instructions or approved terms..."
                                    className="text-xs"
                                />
                            </div>

                            <p className="text-[11px] text-stone-500 bg-emerald-50/60 p-2.5 rounded border border-emerald-200">
                                Approving will create an active B2B TradeAccount, update trade status to APPROVED, log an audit entry, and dispatch an official welcome email.
                            </p>
                        </div>
                    )}

                    {/* REJECT ACTION FIELDS (REASON REQUIRED) */}
                    {action === "REJECT" && (
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="rejectReason" className="text-xs font-semibold text-rose-800 flex items-center justify-between">
                                    <span>Rejection Reason <span className="text-rose-600">* (REQUIRED)</span></span>
                                </Label>
                                <Textarea
                                    id="rejectReason"
                                    rows={4}
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    placeholder="Please state why this application is not being approved (e.g. Unverified tax ID, outside service territory, volume threshold not met)..."
                                    className="text-xs border-rose-300 focus:border-rose-500"
                                />
                                <span className="text-[11px] text-stone-500">
                                    This reason is recorded in the permanent audit trail and included in the applicant notification email.
                                </span>
                            </div>
                        </div>
                    )}

                    {/* REQUEST INFO FIELDS (QUESTIONS REQUIRED) */}
                    {action === "REQUEST_INFO" && (
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="infoQuestions" className="text-xs font-semibold text-amber-800 flex items-center justify-between">
                                    <span>Questions / Missing Documents <span className="text-amber-600">* (REQUIRED)</span></span>
                                </Label>
                                <Textarea
                                    id="infoQuestions"
                                    rows={4}
                                    value={infoQuestions}
                                    onChange={(e) => setInfoQuestions(e.target.value)}
                                    placeholder="List the specific documentation, project portfolios, or resale certificates required..."
                                    className="text-xs border-amber-300 focus:border-amber-500"
                                />
                                <span className="text-[11px] text-stone-500">
                                    An email request will be automatically dispatched to {contactName} and the stage will move to Contacted.
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="gap-2 pt-2 border-t border-stone-200">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        disabled={isLoading}
                        className="text-xs text-stone-600"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        disabled={isLoading}
                        onClick={handleSubmit}
                        className={`text-xs gap-1.5 ${
                            action === "APPROVE"
                                ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                                : action === "REJECT"
                                ? "bg-rose-700 hover:bg-rose-800 text-white"
                                : "bg-amber-600 hover:bg-amber-700 text-white"
                        }`}
                    >
                        {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>
                            {action === "APPROVE" && "Confirm Trade Approval"}
                            {action === "REJECT" && "Confirm Rejection (Log Reason)"}
                            {action === "REQUEST_INFO" && "Send Information Request"}
                        </span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
