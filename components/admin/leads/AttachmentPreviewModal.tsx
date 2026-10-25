"use client";

import React from "react";
import { LeadAttachment } from "@/types/leads";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ExternalLink, Download, FileText, ImageIcon } from "lucide-react";
import Image from "next/image";

interface AttachmentPreviewModalProps {
    attachment: LeadAttachment | null;
    isOpen: boolean;
    onClose: () => void;
}

export const AttachmentPreviewModal: React.FC<AttachmentPreviewModalProps> = ({
    attachment,
    isOpen,
    onClose,
}) => {
    if (!attachment) return null;

    const isPdf = attachment.type === "pdf" || attachment.url.toLowerCase().endsWith(".pdf");
    const isImage = attachment.type === "image" || /\.(png|jpe?g|webp|gif|svg)$/i.test(attachment.url);

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-4 sm:p-6">
                <DialogHeader className="pb-3 border-b border-stone-200">
                    <div className="flex items-center justify-between pr-6">
                        <DialogTitle className="flex items-center gap-2 text-base font-medium text-stone-900 truncate">
                            {isPdf ? (
                                <FileText className="w-4 h-4 text-rose-600" />
                            ) : (
                                <ImageIcon className="w-4 h-4 text-amber-600" />
                            )}
                            <span className="truncate">{attachment.name}</span>
                        </DialogTitle>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="h-8 text-xs gap-1.5"
                            >
                                <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>Open Full Window</span>
                                </a>
                            </Button>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 min-h-[350px] max-h-[65vh] overflow-auto flex items-center justify-center p-2 bg-stone-100 rounded-lg my-2">
                    {isPdf ? (
                        <iframe
                            src={attachment.url}
                            className="w-full h-full min-h-[500px] rounded border border-stone-300"
                            title={attachment.name}
                        />
                    ) : isImage ? (
                        <div className="relative w-full h-[500px] max-h-[60vh] flex items-center justify-center">
                            <Image
                                src={attachment.url}
                                alt={attachment.name}
                                fill
                                sizes="(max-width: 768px) 100vw, 800px"
                                className="object-contain rounded-md shadow-sm"
                                unoptimized
                            />
                        </div>
                    ) : (
                        <div className="text-center p-8">
                            <FileText className="w-12 h-12 text-stone-400 mx-auto mb-3" />
                            <p className="text-sm font-medium text-stone-800">{attachment.name}</p>
                            <p className="text-xs text-stone-500 mt-1 mb-4">External document link</p>
                            <Button size="sm" asChild>
                                <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                                    <Download className="w-4 h-4 mr-2" />
                                    Download / View Document
                                </a>
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
