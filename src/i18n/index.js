import { createI18n } from 'vue-i18n'

export const SUPPORT_LOCALES = ['en', 'fr', 'ar']

export function getBrowserLocale() {
  if (typeof window !== 'undefined') {
    const savedLocale = localStorage.getItem('locale')
    if (savedLocale && SUPPORT_LOCALES.includes(savedLocale)) {
      return savedLocale
    }
  }

  const navLangs = typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language || navigator.userLanguage]) : ['en']
  for (const lang of navLangs) {
    if (!lang) continue
    const langCode = lang.split('-')[0].toLowerCase()
    if (SUPPORT_LOCALES.includes(langCode)) {
      return langCode
    }
  }
  return 'en'
}

export const i18n = createI18n({
  legacy: false,
  locale: 'en', // Will be set before mount
  fallbackLocale: 'en',
  messages: {} // Populated dynamically via lazy loading
})

export async function setI18nLanguage(i18nInstance, locale) {
  if (!SUPPORT_LOCALES.includes(locale)) {
    locale = 'en'
  }

  if (i18nInstance.mode === 'legacy') {
    i18nInstance.global.locale = locale
  } else {
    i18nInstance.global.locale.value = locale
  }
  
  if (typeof document !== 'undefined') {
    // Set HTML dir attribute for RTL
    document.documentElement.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr')
    document.documentElement.setAttribute('lang', locale)
  }

  if (typeof window !== 'undefined') {
    // Save to localStorage
    localStorage.setItem('locale', locale)
  }

  // Fetch JSON if not loaded
  if (!i18nInstance.global.availableLocales.includes(locale)) {
    try {
      // Lazy load JSON file
      const messages = await import(`../locales/${locale}.json`)
      i18nInstance.global.setLocaleMessage(locale, messages.default || messages)
    } catch (e) {
      console.error(`Failed to load locale: ${locale}`, e)
    }
  }
}
