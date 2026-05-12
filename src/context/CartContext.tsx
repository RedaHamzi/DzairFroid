/**
 * CartContext – backward-compatibility shim
 *
 * All state is now owned by useCartStore (Zustand + persist).
 * This file re-exports the hook so that any legacy code still importing
 * from '../context/CartContext' continues to work without changes.
 *
 * New code should import directly from '../store/useCartStore'.
 */

export { useCartStore as useCart } from '../store/useCartStore'

// Re-export a no-op CartProvider so App.tsx doesn't need to change.
import React from 'react'

export function CartProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
