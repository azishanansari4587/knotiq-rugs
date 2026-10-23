"use client";

import { useState, useTransition } from "react";
import { X, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { requestCatalogue } from "@/actions/catalogue";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface RequestModalProps {
    isOpen: boolean;
    onClose: () => void;
    catalogueId: string;
    catalogueTitle: string;
}

export default function RequestCatalogueModal({
    isOpen,
    onClose,
    catalogueId,
    catalogueTitle,
}: RequestModalProps) {
    const [isPending, startTransition] = useTransition();
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        formData.append("catalogueId", catalogueId);

        startTransition(async () => {
            const result = await requestCatalogue(formData);

            if (result.success) {
                setIsSuccess(true);
                toast.success(result.message);
                setTimeout(() => {
                    setIsSuccess(false);
                    onClose();
                }, 3000);
            } else {
                toast.error(result.message);
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md bg-bg border border-line rounded-xs p-6 sm:p-8 shadow-2xl">
                {isSuccess ? (
                    <div className="py-8 text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-accent-navy text-bg flex items-center justify-center mx-auto">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <h3 className="text-2xl font-serif text-ink tracking-tight font-medium">Request Confirmed</h3>
                        <p className="text-sm text-ink-muted leading-relaxed font-sans max-w-xs mx-auto">
                            Thank you. Our atelier concierge has received your request and will send the digital edition directly to your inbox.
                        </p>
                    </div>
                ) : (
                    <>
                        <DialogHeader className="text-left space-y-1.5 pb-2">
                            <span className="text-eyebrow text-ink-muted">Digital Lookbook</span>
                            <DialogTitle className="text-ink font-serif text-2xl font-medium tracking-tight">
                                Request Catalogue
                            </DialogTitle>
                            <DialogDescription className="text-xs text-ink-muted font-sans">
                                {catalogueTitle}
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="name" className="text-xs uppercase tracking-wider font-medium text-ink">
                                    Full Name <span className="text-accent-terracotta">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    placeholder="Eleanor Vance"
                                    required
                                    className="h-11 border-line focus:border-accent-navy focus:ring-1 focus:ring-accent-navy bg-surface-raised rounded-xs text-sm text-ink"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="email" className="text-xs uppercase tracking-wider font-medium text-ink">
                                    Email Address <span className="text-accent-terracotta">*</span>
                                </Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="eleanor@studio.com"
                                    required
                                    className="h-11 border-line focus:border-accent-navy focus:ring-1 focus:ring-accent-navy bg-surface-raised rounded-xs text-sm text-ink"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="phone" className="text-xs uppercase tracking-wider font-medium text-ink">
                                    Phone / WhatsApp <span className="text-accent-terracotta">*</span>
                                </Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    placeholder="+1 (555) 000-0000"
                                    required
                                    className="h-11 border-line focus:border-accent-navy focus:ring-1 focus:ring-accent-navy bg-surface-raised rounded-xs text-sm text-ink"
                                />
                            </div>

                            <div className="flex gap-3 pt-3">
                                <Button
                                    type="submit"
                                    disabled={isPending}
                                    className="flex-1 bg-accent-navy hover:bg-accent-navy-hover text-bg h-11 text-xs uppercase tracking-wider font-medium rounded-xs transition-colors cursor-pointer"
                                >
                                    {isPending ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Preparing Access...
                                        </>
                                    ) : (
                                        "Receive Lookbook"
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onClose}
                                    className="border-line hover:border-ink text-ink text-xs uppercase tracking-wider h-11 px-4 rounded-xs transition-colors"
                                >
                                    Cancel
                                </Button>
                            </div>
                            <p className="text-[11px] text-ink-muted text-center leading-relaxed">
                                Curated atelier editions only. We respect your privacy.
                            </p>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
