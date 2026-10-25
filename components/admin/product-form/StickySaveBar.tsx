"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Save, Undo2, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface StickySaveBarProps {
  isDirty: boolean;
  isLoading: boolean;
  onDiscard: () => void;
  actionLabel?: string;
  submitButtonId?: string;
  className?: string;
}

export function StickySaveBar({
  isDirty,
  isLoading,
  onDiscard,
  actionLabel = "Save Changes",
  submitButtonId = "product-form-submit-btn",
  className,
}: StickySaveBarProps) {
  // Global Ctrl+S / Cmd+S shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        const submitBtn = document.getElementById(submitButtonId) as HTMLButtonElement | null;
        if (submitBtn && !submitBtn.disabled) {
          submitBtn.click();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [submitButtonId]);

  return (
    <div
      className={cn(
        "sticky bottom-4 z-40 w-full transition-all duration-200",
        className
      )}
    >
      <div className="mx-auto max-w-5xl rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md shadow-xl px-4 py-3 sm:px-6 sm:py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Status Indicator */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2">
            {isDirty ? (
              <>
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                </span>
                <span className="text-sm font-medium text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Unsaved changes
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                <span className="text-sm font-medium text-stone-600 dark:text-stone-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  All changes saved
                </span>
              </>
            )}
          </div>
          <span className="hidden md:inline-flex text-xs text-stone-400 font-mono">
            Press <kbd className="px-1.5 py-0.5 rounded border border-stone-300 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 mx-1">Ctrl+S</kbd> to save
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDiscard}
            disabled={!isDirty || isLoading}
            className="border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
          >
            <Undo2 className="w-4 h-4 mr-1.5" />
            Discard
          </Button>

          <Button
            id={submitButtonId}
            type="submit"
            size="sm"
            disabled={isLoading || !isDirty}
            className="bg-stone-900 text-white hover:bg-stone-800 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-100 shadow-sm min-w-[130px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-1.5" />
                {actionLabel}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
