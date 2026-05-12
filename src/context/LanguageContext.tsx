/**
 * LanguageContext – backward-compatibility shim
 *
 * All state is now owned by useLanguageStore (Zustand).
 * This file re-exports the hook so that any legacy code still importing
 * from '../context/LanguageContext' continues to work without changes.
 *
 * New code should import directly from '../store/useLanguageStore'.
 */

export { useLanguageStore as useLanguage } from '../store/useLanguageStore'
export type { Language } from '../store/useLanguageStore'

// Re-export a no-op LanguageProvider so App.tsx doesn't need to change.
import React from 'react'

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
