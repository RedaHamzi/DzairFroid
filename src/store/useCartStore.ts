/**
 * useCartStore – Zustand replacement for CartContext
 *
 * Key changes vs old context:
 * • localStorage key is now 'rylfroid_cart' (renamed from 'redafroid_cart' / 'dzairfroid_cart')
 * • Uses zustand/middleware `persist` so hydration + persistence is automatic
 * • clearStorage() helper exposed for signOut to wipe the persisted slice
 *
 * Usage
 * ─────
 * import { useCartStore } from '../store/useCartStore'
 * const { items, addToCart, total, itemCount } = useCartStore()
 *
 * // Wipe cart on logout (call from useAuthStore.signOut or wherever needed)
 * useCartStore.persist.clearStorage()
 */

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem, Product } from '../types'

// ─── Shape ───────────────────────────────────────────────────────────────────

interface CartState {
  items: CartItem[]

  // Actions
  addToCart: (product: Product, quantity?: number) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void

  // Derived (computed inline)
  total: number
  itemCount: number
  isInCart: (productId: string) => boolean
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      // ── addToCart ───────────────────────────────────────────────────────────
      addToCart: (product, quantity = 1) => {
        set(state => {
          const existing = state.items.find(i => i.product.id === product.id)
          if (existing) {
            return {
              items: state.items.map(i =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              )
            }
          }
          return { items: [...state.items, { product, quantity }] }
        })
      },

      // ── removeFromCart ──────────────────────────────────────────────────────
      removeFromCart: (productId) => {
        set(state => ({
          items: state.items.filter(i => i.product.id !== productId)
        }))
      },

      // ── updateQuantity ──────────────────────────────────────────────────────
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId)
          return
        }
        set(state => ({
          items: state.items.map(i =>
            i.product.id === productId ? { ...i, quantity } : i
          )
        }))
      },

      // ── clearCart ───────────────────────────────────────────────────────────
      clearCart: () => set({ items: [] }),

      // ── Derived ─────────────────────────────────────────────────────────────
      get total() {
        return get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
      },
      get itemCount() {
        return get().items.reduce((sum, i) => sum + i.quantity, 0)
      },
      isInCart: (productId) =>
        get().items.some(i => i.product.id === productId),
    }),
    {
      name: 'rylfroid_cart',           // ← current localStorage key
      storage: createJSONStorage(() => localStorage),
      // Only persist the items array; derived values are re-computed on load
      partialize: (state) => ({ items: state.items }),
    }
  )
)
