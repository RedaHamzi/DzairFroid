/**
 * AuthContext – backward-compatibility shim
 *
 * All state is now owned by useAuthStore (Zustand).
 * This file re-exports the hook so that any legacy code still importing
 * from '../context/AuthContext' continues to work without changes.
 *
 * New code should import directly from '../store/useAuthStore'.
 */

export { useAuthStore as useAuth } from '../store/useAuthStore'

// Re-export a no-op AuthProvider so App.tsx doesn't need to change
// if it still wraps children in <AuthProvider>.  Since the store is
// module-level there's nothing to "provide" – we just render children.
import React from 'react'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
