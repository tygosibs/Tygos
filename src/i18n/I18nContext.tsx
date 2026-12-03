/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from './translations.ts';
import { formatCurrency, formatNumber, formatPercent } from './formatters.ts';

export type LanguageCode = 'ar' | 'en' | 'fr' | 'nl' | 'tr';

export interface I18nContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  defaultCurrency: string;
  setDefaultCurrency: (curr: string) => void;
  t: (key: string, fallback?: string) => string;
  formatCurrency: (amount: number, currency?: string) => string;
  formatNumber: (value: number, decimals?: number) => string;
  formatPercent: (value: number) => string;
}

const SUPPORTED_LANGUAGES: LanguageCode[] = ['ar', 'en', 'fr', 'nl', 'tr'];

const LANG_STORAGE_KEY = 'tygos_lang_pref_v3';

/**
 * Priority order for language resolution:
 * 1. Explicitly selected user preference in localStorage
 * 2. Arabic fallback (Official primary language of Tygos, RTL)
 */
function resolveInitialLanguage(): LanguageCode {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
      return saved;
    }
  }
  return 'ar';
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(resolveInitialLanguage);
  const [defaultCurrency, setDefaultCurrency] = useState<string>('USD');

  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr';
  const isRtl = dir === 'rtl';

  useEffect(() => {
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', language);
    localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language, dir]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
  };

  const t = (key: string, fallback?: string): string => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en?.[key] || fallback || key;
  };

  const boundFormatCurrency = (amount: number, currency?: string): string => {
    return formatCurrency(amount, currency || defaultCurrency, language);
  };

  const boundFormatNumber = (value: number, decimals: number = 0): string => {
    return formatNumber(value, language, decimals);
  };

  const boundFormatPercent = (value: number): string => {
    return formatPercent(value, language);
  };

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        dir,
        isRtl,
        defaultCurrency,
        setDefaultCurrency,
        t,
        formatCurrency: boundFormatCurrency,
        formatNumber: boundFormatNumber,
        formatPercent: boundFormatPercent,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
