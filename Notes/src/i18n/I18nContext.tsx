import React, { createContext, useContext, useEffect, useMemo } from 'react';
import type { LanguageCode, MeasurementSystem, TimeFormat } from '../types/account';
import {
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  type LanguageOption,
  type TranslationDict,
} from './translations';
import {
  translatePhrase,
  translateDynamicText,
  type PhraseKey,
} from './phraseBook';

interface I18nContextValue {
  language: LanguageCode;
  languageMeta: LanguageOption;
  t: TranslationDict;
  tr: (key: PhraseKey, vars?: Record<string, string | number>) => string;
  trDynamic: (text?: string) => string;
  measurementSystem: MeasurementSystem;
  timeFormat: TimeFormat;
  setLanguage: (lang: LanguageCode) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

interface I18nProviderProps {
  language: LanguageCode;
  measurementSystem: MeasurementSystem;
  timeFormat: TimeFormat;
  onChangeLanguage: (lang: LanguageCode) => void;
  children: React.ReactNode;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({
  language,
  measurementSystem,
  timeFormat,
  onChangeLanguage,
  children,
}) => {
  const languageMeta = useMemo(
    () =>
      SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0],
    [language]
  );

  // Keep document <html lang="..."> accurately synced for screen readers & typography
  useEffect(() => {
    document.documentElement.lang = languageMeta.htmlLang;
  }, [languageMeta.htmlLang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      languageMeta,
      t: TRANSLATIONS[language] || TRANSLATIONS.en,
      tr: (key, vars) => translatePhrase(language, key, vars),
      trDynamic: (text) => translateDynamicText(language, text),
      measurementSystem,
      timeFormat,
      setLanguage: onChangeLanguage,
    }),
    [language, languageMeta, measurementSystem, timeFormat, onChangeLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nContextValue => {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
};
