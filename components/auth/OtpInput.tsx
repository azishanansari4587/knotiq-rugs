"use client";

import React, { useRef, useEffect } from "react";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  length?: number;
  autoFocus?: boolean;
}

export default function OtpInput({
  value,
  onChange,
  disabled = false,
  hasError = false,
  length = 6,
  autoFocus = true,
}: OtpInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Split string into array of characters, padding with empty strings
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const setDigit = (index: number, char: string) => {
    const current = value.split("");
    current[index] = char;
    const nextValue = current.join("").slice(0, length);
    onChange(nextValue);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        setDigit(index - 1, "");
      } else {
        setDigit(index, "");
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
      e.preventDefault();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
      e.preventDefault();
    }
  };

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    // Extract only digits
    const cleanDigit = rawVal.replace(/\D/g, "");

    if (cleanDigit.length === 0) {
      setDigit(index, "");
      return;
    }

    // If multiple digits were typed (or partial paste)
    if (cleanDigit.length > 1) {
      handlePastedString(cleanDigit, index);
      return;
    }

    // Single digit entered
    setDigit(index, cleanDigit);
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePastedString = (pasted: string, startIndex = 0) => {
    const cleaned = pasted.replace(/\D/g, "");
    if (!cleaned) return;

    const current = value.split("");
    for (let i = 0; i < cleaned.length && startIndex + i < length; i++) {
      current[startIndex + i] = cleaned[i];
    }
    const nextVal = current.join("").slice(0, length);
    onChange(nextVal);

    const nextIndex = Math.min(startIndex + cleaned.length, length - 1);
    inputRefs.current[nextIndex]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    handlePastedString(pastedData, 0);
  };

  return (
    <div className="flex items-center justify-between gap-1.5 sm:gap-2.5 max-w-sm mx-auto">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1} of ${length}`}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={`w-11 sm:w-12 h-13 sm:h-14 text-center text-xl font-mono font-medium rounded-lg bg-white border transition-all focus:outline-hidden disabled:opacity-50 disabled:bg-stone-100 ${
            hasError
              ? "border-red-400 text-red-950 focus:border-red-500 focus:ring-2 focus:ring-red-200"
              : digit
              ? "border-stone-800 text-stone-900 focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
              : "border-stone-300 text-stone-800 focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
          }`}
        />
      ))}
    </div>
  );
}
