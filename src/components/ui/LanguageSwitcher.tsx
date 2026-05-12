import React, { useState } from 'react'
import { useLanguageStore } from '../../store/useLanguageStore'
import { Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function LanguageSwitcher() {
  const { t } = useTranslation()
  const { language, setLanguage } = useLanguageStore()
  const [open, setOpen] = useState(false)

  const langs = [
    { code: 'ar' as const, label: 'العربية', flag: '🇩🇿', short: 'AR' },
    { code: 'fr' as const, label: 'Français', flag: '🇫🇷', short: 'FR' },
  ]

  const current = langs.find(l => l.code === language) || langs[0]

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-gray-200 text-sm text-gray-600 md:hover:border-blue-300 md:hover:text-blue-600 transition-colors active:scale-95"
        title={t('common.changeLanguage', 'تغيير اللغة')}
      >
        <Globe size={15} />
        <span className="font-medium">{current.short}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute top-full mt-2 w-36 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-popup-sm z-50"
            style={{ [language === 'ar' ? 'right' : 'left']: 0 }}
          >
            {langs.map(lang => (
              <button
                key={lang.code}
                onClick={() => { setLanguage(lang.code); setOpen(false) }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors ${
                  language === lang.code
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-gray-700 active:bg-gray-50'
                }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <span>{lang.label}</span>
                {language === lang.code && <span className="ms-auto text-blue-500">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
