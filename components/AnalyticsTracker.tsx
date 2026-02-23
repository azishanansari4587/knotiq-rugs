"use client";
import { useEffect, useRef } from "react";
import { trackVisitor } from "@/actions/analytics";

export default function AnalyticsTracker() {
  // useRef use karenge taaki double firing na ho (React 18 Strict Mode issue)
  const hasTracked = useRef(false);

  useEffect(() => {
    if (!hasTracked.current) {
      trackVisitor(); // Server action call kiya
      hasTracked.current = true;
    }
  }, []);

  return null; // Ye UI pe kuch nahi dikhayega
}