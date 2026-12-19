"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  LANGUAGE_EVENT_NAME,
  LANGUAGE_STORAGE_KEY,
  formatNumber,
  getDeptLabel,
  getTimeSlotLabel,
  type Language,
} from "@/lib/i18n";

interface LanguageContextValue {
  lang: Language;
  isBn: boolean;
  isEn: boolean;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  t: <T>(bn: T, en: T) => T;
  formatNum: (value: number | string) => string;
  deptLabel: (dept: string) => string;
  timeSlotLabel: (slot: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): Language {
  if (typeof window === "undefined") return "bn";
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return stored === "en" ? "en" : "bn";
  } catch {
    return "bn";
  }
}

function subscribeLanguage(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LANGUAGE_STORAGE_KEY) {
      callback();
    }
  };
  const onCustomChange = () => callback();

  window.addEventListener("storage", onStorage);
  window.addEventListener(LANGUAGE_EVENT_NAME, onCustomChange);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LANGUAGE_EVENT_NAME, onCustomChange);
  };
}

function getServerLanguage(): Language {
  return "bn";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(
    subscribeLanguage,
    readStoredLanguage,
    getServerLanguage
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota or privacy mode errors
    }
    window.dispatchEvent(new Event(LANGUAGE_EVENT_NAME));
  }, []);

  const toggleLang = useCallback(() => {
    const current = readStoredLanguage();
    setLang(current === "bn" ? "en" : "bn");
  }, [setLang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isBn: lang === "bn",
      isEn: lang === "en",
      setLang,
      toggleLang,
      t: <T,>(bn: T, en: T) => (lang === "bn" ? bn : en),
      formatNum: (input: number | string) => formatNumber(input, lang),
      deptLabel: (dept: string) => getDeptLabel(dept, lang),
      timeSlotLabel: (slot: string) => getTimeSlotLabel(slot, lang),
    }),
    [lang, setLang, toggleLang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
