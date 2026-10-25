"use client";

import React, { useState } from "react";
import { LeadNoteItem, LeadType } from "@/types/leads";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { addLeadNote } from "@/actions/leads";

interface InternalNotesThreadProps {
    leadId: string;
    leadType: LeadType;
    notes: LeadNoteItem[];
    onNoteAdded?: () => void;
}

export const InternalNotesThread: React.FC<InternalNotesThreadProps> = ({
    leadId,
    leadType,
    notes,
    onNoteAdded,
}) => {
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAddNote = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim() || isSubmitting) return;

        setIsSubmitting(true);
        try {
            const res = await addLeadNote(leadId, leadType, content.trim());
            if (res.success) {
                toast.success(res.message);
                setContent("");
                onNoteAdded?.();
            } else {
                toast.error(res.message || "Failed to add note.");
            }
        } catch {
            toast.error("An error occurred while adding note.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Note Composer */}
            <form onSubmit={handleAddNote} className="space-y-2">
                <Textarea
                    rows={3}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Add an internal note or atelier update (visible only to team)..."
                    className="text-xs resize-none border-stone-200 focus:border-stone-400"
                />
                <div className="flex justify-end">
                    <Button
                        type="submit"
                        size="sm"
                        disabled={isSubmitting || !content.trim()}
                        className="h-8 text-xs gap-1.5 bg-stone-900 hover:bg-stone-800 text-white"
                    >
                        {isSubmitting ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                            <Plus className="w-3.5 h-3.5" />
                        )}
                        <span>Save Note</span>
                    </Button>
                </div>
            </form>

            {/* Notes List */}
            {notes.length === 0 ? (
                <div className="text-center py-6 text-stone-400 text-xs bg-stone-50 rounded-lg border border-stone-200/60">
                    No internal notes yet. Use the composer above to log customer discussions or weave notes.
                </div>
            ) : (
                <div className="space-y-3">
                    {notes.map((n) => {
                        const dateStr = format(new Date(n.createdAt), "dd MMM yyyy, h:mm a");
                        return (
                            <div
                                key={n.id}
                                className="p-3 bg-amber-50/40 border border-amber-200/60 rounded-lg text-xs space-y-1.5 shadow-2xs"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 font-semibold text-stone-800">
                                        <MessageSquare className="w-3.5 h-3.5 text-amber-700" />
                                        <span>{n.author}</span>
                                    </div>
                                    <span className="text-[10px] text-stone-400">{dateStr}</span>
                                </div>
                                <p className="text-stone-700 whitespace-pre-wrap leading-relaxed">
                                    {n.content}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
