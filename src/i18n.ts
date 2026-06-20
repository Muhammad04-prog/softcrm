import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslations from './locales/en.json';
import ruTranslations from './locales/ru.json';
import tjTranslations from './locales/tj.json';

// Initialize i18next
i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      ru: { translation: ruTranslations },
      // Map both `tg` (used in API and local store variables) and `tj` (user's preferred language code)
      tg: { translation: tjTranslations },
      tj: { translation: tjTranslations },
    },
    lng: localStorage.getItem('softcrm_lang') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export default i18n;
