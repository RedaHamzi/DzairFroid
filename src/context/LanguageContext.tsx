import React, { createContext, useContext, useState, useEffect } from 'react'
import i18n from '../lib/i18n'

type Language = 'ar' | 'fr'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  isRTL: boolean
  dir: 'rtl' | 'ltr'
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

function applyLanguageToDom(lang: Language) {
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = lang
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    // Read once at construction time — avoids the LocalStorage read inside
    // the render phase that caused a stale-closure race with i18n.
    return (localStorage.getItem('dzairfroid_language') as Language) || 'ar'
  })

  // Sync i18n + DOM on first mount (covers page reload)
  useEffect(() => {
    applyLanguageToDom(language)
    if (i18n.language !== language) {
      i18n.changeLanguage(language)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // intentionally run only once on mount

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('dzairfroid_language', lang)
    applyLanguageToDom(lang)
    // i18n.changeLanguage is async but returns a promise; we fire-and-forget
    // because the React state update already triggers a re-render with the
    // new `t()` values once the translations are loaded.
    i18n.changeLanguage(lang)
  }

  const isRTL = language === 'ar'
  const dir: 'rtl' | 'ltr' = isRTL ? 'rtl' : 'ltr'

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isRTL, dir }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
