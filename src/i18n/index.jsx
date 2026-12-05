import React, { createContext, useContext, useState, useCallback } from 'react';
import en from './en.js';
import es from './es.js';

const LOCALES = { en, es };

const I18nContext = createContext(null);

export function I18nProvider({ children, initialLang }) {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('rissly_lang');
    if (saved && LOCALES[saved]) return saved;
    if (initialLang && LOCALES[initialLang]) return initialLang;
    return navigator.language?.startsWith('es') ? 'es' : 'en';
  });

  const setLang = useCallback((nextLang) => {
    if (!LOCALES[nextLang]) return;
    setLangState(nextLang);
    localStorage.setItem('rissly_lang', nextLang);
  }, []);

  const t = useCallback(
    (key, vars = {}) => {
      const parts = key.split('.');
      let cur = LOCALES[lang] || en;
      for (const p of parts) {
        cur = cur?.[p];
      }
      if (typeof cur !== 'string') {
        // Fallback to English
        cur = en;
        for (const p of parts) cur = cur?.[p];
      }
      if (typeof cur !== 'string') return key;
      return cur.replace(/\{(\w+)\}/g, (_, k) =>
        vars[k] !== undefined ? String(vars[k]) : `{${k}}`
      );
    },
    [lang]
  );

  const formatRelativeDate = useCallback(
    (isoDate) => {
      if (!isoDate) return '';
      const d = new Date(isoDate);
      if (Number.isNaN(d.getTime())) return '';
      const diffMs = Date.now() - d.getTime();
      const mins = Math.floor(diffMs / 60000);
      if (mins < 1) return t('dates.justNow');
      if (mins < 60) return t('dates.minutesAgo', { n: mins });
      const hours = Math.floor(mins / 60);
      if (hours < 24) return t('dates.hoursAgo', { n: hours });
      const days = Math.floor(hours / 24);
      if (days < 7) return t('dates.daysAgo', { n: days });
      return d.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
      });
    },
    [lang, t]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t, formatRelativeDate }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
