/**
 * useI18n - Hook para internacionalização
 * 
 * Fornece:
 * - Locale atual (pt-BR / en-US)
 * - Função de tradução t()
 * - Função para alternar idioma
 * - Persistência no localStorage
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  LOCALES, 
  DEFAULT_LOCALE, 
  translations, 
  t as translate, 
  getSystemPromptForLocale 
} from '../i18n/translations.js';

const STORAGE_KEY = 'omnisec_locale';

/**
 * Hook para internacionalização
 * @returns {Object} { locale, t, setLocale, getSystemPrompt, availableLocales }
 */
export function useI18n() {
  const [locale, setLocaleState] = useState(() => {
    // Inicializa do localStorage ou usa padrão
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && (saved === LOCALES.PT_BR || saved === LOCALES.EN_US)) {
        return saved;
      }
    } catch (e) {
      // localStorage não disponível
    }
    return DEFAULT_LOCALE;
  });

  // Persiste no localStorage quando muda
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch (e) {
      // Ignora erro de localStorage
    }
  }, [locale]);

  const setLocale = useCallback((newLocale) => {
    if (newLocale === LOCALES.PT_BR || newLocale === LOCALES.EN_US) {
      setLocaleState(newLocale);
    }
  }, []);

  const t = useCallback((key) => translate(key, locale), [locale]);

  const getSystemPrompt = useCallback(() => getSystemPromptForLocale(locale), [locale]);

  const availableLocales = [
    { code: LOCALES.PT_BR, label: translations[LOCALES.PT_BR].settingsLanguagePtBR },
    { code: LOCALES.EN_US, label: translations[LOCALES.EN_US].settingsLanguageEnUS },
  ];

  return {
    locale,
    t,
    setLocale,
    getSystemPrompt,
    availableLocales,
  };
}