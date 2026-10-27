"use client";

import React, { useState, useEffect } from "react";
import { Loader2, RotateCw } from "lucide-react";

interface CooldownTimerProps {
  initialSeconds?: number;
  onResend: () => Promise<void>;
  disabled?: boolean;
}

export default function CooldownTimer({
  initialSeconds = 60,
  onResend,
  disabled = false,
}: CooldownTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleTrigger = async () => {
    if (secondsLeft > 0 || loading || disabled) return;
    setLoading(true);
    try {
      await onResend();
      setSecondsLeft(initialSeconds);
    } finally {
      setLoading(false);
    }
  };

  const isCounting = secondsLeft > 0;

  return (
    <div className="flex items-center justify-center gap-1.5 text-xs text-stone-600">
      <span>Didn&apos;t receive the code?</span>
      {isCounting ? (
        <span className="font-medium text-stone-500 tabular-nums">
          Resend in {secondsLeft}s
        </span>
      ) : (
        <button
          type="button"
          onClick={handleTrigger}
          disabled={loading || disabled}
          className="inline-flex items-center gap-1 text-stone-900 font-medium underline underline-offset-4 hover:text-stone-700 transition disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <RotateCw className="w-3 h-3" />
              <span>Resend code</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
