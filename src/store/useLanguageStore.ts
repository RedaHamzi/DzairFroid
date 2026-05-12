/**
 * useLanguageStore – Zustand replacement for LanguageContext
 *
 * Responsibilities
 * ─────────────────
 * • Persist selected language in localStorage under 'rylfroid_language'
 *   (also reads legacy keys 'redafroid_language' and 'dzairfroid_language' on first load for migration)
 * • Sync i18n instance + document dir/lang attributes on change
 * • Expose language, setLanguage, isRTL, dir
 *
 * Usage
 * ─────
 * import { useLanguageStore } from '../store/useLanguageStore'
 * const { language, setLanguage, isRTL, dir } = useLanguageStore()
 */

import { create } from 'zustand'
import i18n from '../lib/i18n'

// ─── Types ────────────────────────────────────────────────────────────────────

export type Language = 'ar' | 'fr'

interface LanguageState {
  language: Language
  isRTL: boolean
  dir: 'rtl' | 'ltr'
  setLanguage: (lang: Language) => void
  /** Call once at app startup to hydrate from localStorage and sync the DOM */
  init: () => void
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STORAGE_KEY  = 'rylfroid_language'
const LEGACY_KEY   = 'redafroid_language'
const LEGACY_KEY2  = 'dzairfroid_language'

function applyLanguageToDom(lang: Language) {
  document.documentElement.dir  = lang === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = lang
}

function readStoredLanguage(): Language {
  // Try new key first, fall back to legacy key, then default to 'ar'
  const stored =
    localStorage.getItem(STORAGE_KEY) ||
    localStorage.getItem(LEGACY_KEY)  ||
    localStorage.getItem(LEGACY_KEY2) ||
    'ar'
  return stored === 'fr' ? 'fr' : 'ar'
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useLanguageStore = create<LanguageState>((set) => ({
  language: 'ar',   // will be overwritten by init()
  isRTL: true,
  dir: 'rtl',

  init: () => {
    const lang = readStoredLanguage()
    applyLanguageToDom(lang)
    if (i18n.language !== lang) {
      i18n.changeLanguage(lang)
    }
    set({
      language: lang,
      isRTL: lang === 'ar',
      dir: lang === 'ar' ? 'rtl' : 'ltr',
    })
  },

  setLanguage: (lang) => {
    localStorage.setItem(STORAGE_KEY, lang)
    applyLanguageToDom(lang)
    i18n.changeLanguage(lang)
    set({
      language: lang,
      isRTL: lang === 'ar',
      dir: lang === 'ar' ? 'rtl' : 'ltr',
    })
  },
}))
