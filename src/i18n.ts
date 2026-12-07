/**
 * Configuration i18next pour Matik
 * Supporte : Français (fr) | Anglais (en)
 * Détection automatique depuis le navigateur puis localStorage
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import fr from './locales/fr.json';
import en from './locales/en.json';

// Espaces de traduction par zone du site (fr = source, en = traduction).
import landingFr from './locales/landing.fr.json';
import landingEn from './locales/landing.en.json';
import catalogFr from './locales/catalog.fr.json';
import catalogEn from './locales/catalog.en.json';
import authFr from './locales/auth.fr.json';
import authEn from './locales/auth.en.json';
import bookingFr from './locales/booking.fr.json';
import bookingEn from './locales/booking.en.json';
import dashboardFr from './locales/dashboard.fr.json';
import dashboardEn from './locales/dashboard.en.json';
import editorFr from './locales/editor.fr.json';
import editorEn from './locales/editor.en.json';
import legalFr from './locales/legal.fr.json';
import legalEn from './locales/legal.en.json';
import videoFr from './locales/video.fr.json';
import videoEn from './locales/video.en.json';

export const SUPPORTED_LANGUAGES = ['fr', 'en'] as const;
export type SupportedLang = (typeof SUPPORTED_LANGUAGES)[number];

export const SUPPORTED_CURRENCIES = ['EUR', 'USD'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const CURRENCY_SYMBOLS: Record<SupportedCurrency, string> = {
  EUR: '€',
  USD: '$',
};

/** Taux de conversion approximatifs (EUR comme base) — à remplacer par une API live si nécessaire */
export const EXCHANGE_RATES: Record<SupportedCurrency, number> = {
  EUR: 1,
  USD: 1.09,
};

/**
 * Formate un montant dans la devise sélectionnée
 */
export function formatPrice(amountEur: number, currency: SupportedCurrency, lang: SupportedLang): string {
  const amount = amountEur * EXCHANGE_RATES[currency];
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fr: {
        translation: fr,
        landing: landingFr,
        catalog: catalogFr,
        auth: authFr,
        booking: bookingFr,
        dashboard: dashboardFr,
        editor: editorFr,
        legal: legalFr,
        video: videoFr,
      },
      en: {
        translation: en,
        landing: landingEn,
        catalog: catalogEn,
        auth: authEn,
        booking: bookingEn,
        dashboard: dashboardEn,
        editor: editorEn,
        legal: legalEn,
        video: videoEn,
      },
    },
    fallbackLng: 'fr',
    supportedLngs: ['fr', 'en'],
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'matik_lang',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
    defaultNS: 'translation',
  });

export default i18n;
