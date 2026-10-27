"use client";

import React, { createContext, useContext, useMemo } from "react";
import { type Locale, DEFAULT_LOCALE, getLocaleDirection } from "./config";
import { type Messages, type Namespace, createTranslator } from "./dictionary";

interface I18nContextValue {
  locale: Locale;
  direction: "ltr" | "rtl";
  messages: Messages;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export interface I18nProviderProps {
  locale: Locale;
  messages: Messages;
  children: React.ReactNode;
}

/**
 * Root Client Provider for multi-language context across customer-facing layouts.
 */
export function I18nProvider({
  locale = DEFAULT_LOCALE,
  messages = {},
  children,
}: I18nProviderProps) {
  const direction = useMemo(() => getLocaleDirection(locale), [locale]);
  const defaultTranslator = useMemo(() => createTranslator(messages), [messages]);

  const value = useMemo(
    () => ({
      locale,
      direction,
      messages,
      t: defaultTranslator,
    }),
    [locale, direction, messages, defaultTranslator]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * Returns active locale ("en" | "ar" | "en-XA").
 */
export function useLocale(): Locale {
  const ctx = useContext(I18nContext);
  return ctx?.locale || DEFAULT_LOCALE;
}

/**
 * Returns active direction ("ltr" | "rtl").
 */
export function useDirection(): "ltr" | "rtl" {
  const ctx = useContext(I18nContext);
  return ctx?.direction || "ltr";
}

export interface TranslatorFunction {
  (key: string, params?: Record<string, string | number>): string;
  t: (key: string, params?: Record<string, string | number>) => string;
  locale: Locale;
  direction: "ltr" | "rtl";
}

/**
 * Returns a scoped translator function for a given namespace.
 * Supports both:
 * const t = useTranslations('nav'); t('rugs');
 * const { t, locale } = useTranslations('nav');
 */
export function useTranslations(namespace?: Namespace): TranslatorFunction {
  const ctx = useContext(I18nContext);
  const locale = ctx?.locale || DEFAULT_LOCALE;
  const direction = ctx?.direction || "ltr";

  const translator = useMemo(() => {
    const rawT = createTranslator(ctx?.messages || {}, namespace);
    const callable = ((key: string, params?: Record<string, string | number>) => {
      return rawT(key, params);
    }) as TranslatorFunction;

    callable.t = rawT;
    callable.locale = locale;
    callable.direction = direction;

    return callable;
  }, [ctx?.messages, namespace, locale, direction]);

  return translator;
}
