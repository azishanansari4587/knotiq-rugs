"use client";

import React, { useState, useId } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

interface PasswordFieldProps {
  label?: string;
  name?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  autoComplete?: "current-password" | "new-password";
  helperText?: string;
}

export default function PasswordField({
  label = "Password",
  name = "password",
  value,
  onChange,
  placeholder = "••••••••",
  required = true,
  disabled = false,
  error,
  autoComplete = "current-password",
  helperText,
}: PasswordFieldProps) {
  const [show, setShow] = useState(false);
  const id = useId();
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;

  return (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-stone-700 tracking-wide"
        >
          {label} {required && <span className="text-stone-400">*</span>}
        </label>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
          <Lock className="w-4 h-4" />
        </div>

        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`w-full pl-10 pr-11 py-2.5 text-base sm:text-sm bg-white border rounded-lg transition-colors placeholder:text-stone-400 focus:outline-hidden disabled:opacity-50 disabled:bg-stone-100 ${
            error
              ? "border-red-300 text-red-950 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              : "border-stone-300 text-stone-900 focus:border-stone-900 focus:ring-2 focus:ring-stone-200"
          }`}
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-700 transition-colors focus:outline-hidden focus:text-stone-900"
          tabIndex={-1}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-red-600 font-medium">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-stone-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
