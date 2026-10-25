"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import UnifiedAuthForm from "./UnifiedAuthForm";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "signin" | "register" | "forgot";
  redirectUrl?: string;
}

export default function AuthModal({
  isOpen,
  onClose,
  initialTab = "signin",
  redirectUrl,
}: AuthModalProps) {
  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-9999 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Content */}
      <div className="relative z-10 w-full max-w-md animate-in fade-in zoom-in-95 duration-200">
        <UnifiedAuthForm
          mode="modal"
          initialTab={initialTab}
          onClose={onClose}
          redirectUrl={redirectUrl}
        />
      </div>
    </div>,
    document.body
  );
}
