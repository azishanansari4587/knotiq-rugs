"use client";

import React, { useMemo } from "react";
import { Check, X } from "lucide-react";

interface StrengthMeterProps {
  password: string;
  showRules?: boolean;
}

export function evaluatePassword(pwd: string) {
  const hasMinLength = pwd.length >= 8;
  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasNumberOrSpecial = /[0-9!@#$%^&*(),.?":{}|<>]/.test(pwd);

  const passedCount = [hasMinLength, hasLower, hasUpper, hasNumberOrSpecial].filter(Boolean).length;

  let label = "Very Weak";
  let colorClass = "bg-stone-200";

  if (passedCount === 1) {
    label = "Weak";
    colorClass = "bg-red-500";
  } else if (passedCount === 2) {
    label = "Fair";
    colorClass = "bg-amber-500";
  } else if (passedCount === 3) {
    label = "Good";
    colorClass = "bg-emerald-500";
  } else if (passedCount === 4) {
    label = "Strong";
    colorClass = "bg-emerald-600";
  }

  return {
    score: passedCount,
    label,
    colorClass,
    rules: [
      { label: "At least 8 characters", met: hasMinLength },
      { label: "One lowercase letter (a-z)", met: hasLower },
      { label: "One uppercase letter (A-Z)", met: hasUpper },
      { label: "One number or symbol (0-9, !@#$)", met: hasNumberOrSpecial },
    ],
  };
}

export default function StrengthMeter({ password, showRules = true }: StrengthMeterProps) {
  const { score, label, colorClass, rules } = useMemo(
    () => evaluatePassword(password),
    [password]
  );

  if (!password) return null;

  return (
    <div className="space-y-2.5 pt-1 text-left">
      {/* Bars & Label */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] font-medium text-stone-600">
          <span>Password strength</span>
          <span className="font-semibold text-stone-800">{label}</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5 h-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`rounded-full transition-colors duration-300 ${
                score >= step ? colorClass : "bg-stone-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Rules checklist */}
      {showRules && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px] text-stone-600">
          {rules.map((rule, idx) => (
            <li key={idx} className="flex items-center gap-1.5">
              {rule.met ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <X className="w-3.5 h-3.5 text-stone-300 shrink-0" />
              )}
              <span className={rule.met ? "text-stone-800" : "text-stone-500"}>
                {rule.label}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
