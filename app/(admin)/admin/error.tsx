"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AdminError({ error, reset }: AdminErrorProps) {
  useEffect(() => {
    // Log unexpected errors to console in development
    console.error("Admin view route error:", error);
  }, [error]);

  return (
    <div
      role="alert"
      className="flex min-h-[480px] flex-col items-center justify-center rounded-lg border border-border bg-card p-8 text-center shadow-xs"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>

      <h2 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
        Unable to load this section
      </h2>

      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {error.message ||
          "An unexpected error occurred while loading this administrative view. You can retry loading or return to the dashboard."}
      </p>

      {error.digest && (
        <p className="mt-2 text-xs font-mono text-muted-foreground/70">
          Error Digest: {error.digest}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          onClick={() => reset()}
          variant="outline"
          className="gap-2 border-border text-foreground hover:bg-muted"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try again</span>
        </Button>

        <Button asChild className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
          <Link href="/admin/dashboard">
            <LayoutDashboard className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
