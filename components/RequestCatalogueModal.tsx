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
            <DialogContent className="sm:max-w-md bg-stone-50 border-stone-200">
                {isSuccess ? (
                    <div className="py-8 text-center">
                        <CheckCircle2 className="h-16 w-16 mx-auto text-green-600 mb-4" />
                        <h3 className="text-xl font-serif text-stone-900 mb-2">Request Submitted!</h3>
                        <p className="text-stone-600">
                            Thank you! Our team will send the catalogue to your email shortly.
                        </p>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle className="text-stone-900 font-serif text-2xl">
                                Request Catalogue
                            </DialogTitle>
                            <DialogDescription className="text-stone-500">
                                {catalogueTitle}
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-stone-700">
                                    Full Name <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    placeholder="John Doe"
                                    required
                                    className="border-stone-200 focus:border-stone-400 bg-white"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-stone-700">
                                    Email Address <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="john@example.com"
                                    required
                                    className="border-stone-200 focus:border-stone-400 bg-white"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phone" className="text-stone-700">
                                    Phone Number <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    placeholder="+1 (555) 000-0000"
                                    required
                                    className="border-stone-200 focus:border-stone-400 bg-white"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <Button
                                    type="submit"
                                    disabled={isPending}
                                    className="flex-1 bg-stone-900 hover:bg-stone-800 text-white"
                                >
                                    {isPending ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        "Request Catalogue"
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onClose}
                                    className="border-stone-300"
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
