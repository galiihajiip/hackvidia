import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import en from './en.json';
import id from './id.json';

/** Dictionaries recovered from the native app's enDictionary / idDictionary. */
const dictionaries = { en, id } as const;
export type Language = keyof typeof dictionaries;

type I18nState = { language: Language; setLanguage: (l: Language) => void; t: (key: string, fallback?: string) => string };
const I18nContext = createContext<I18nState | null>(null);
const KEY = 'aksa.language';

function detect(): Language {
  const saved = localStorage.getItem(KEY);
  if (saved === 'en' || saved === 'id') return saved;
  return navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLang] = useState<Language>(detect);

  const t = useCallback(
    (key: string, fallback?: string) => {
      const pick = (dict: unknown) =>
        key.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), dict);
      const v = pick(dictionaries[language]) ?? pick(dictionaries.en);
      return typeof v === 'string' ? v : (fallback ?? key);
    },
    [language],
  );

  const setLanguage = (l: Language) => {
    localStorage.setItem(KEY, l);
    document.documentElement.lang = l;
    setLang(l);
  };

  return <I18nContext.Provider value={{ language, setLanguage, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
