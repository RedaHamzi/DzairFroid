import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qebvufgyqzdklfstzplc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFlYnZ1Zmd5cXpka2xmc3R6cGxjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1MjA2NzQsImV4cCI6MjA5MDA5NjY3NH0.W3faAZNjxyM-mmHvvcgxFwj-hvc1WQCnNMedb_ZLZdI'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Keep the session alive in localStorage across page reloads
    persistSession: true,
    // Automatically refresh the JWT before it expires
    autoRefreshToken: true,
    // Detect the recovery / magic-link token in the URL hash on page load
    detectSessionInUrl: true,
    // Use localStorage (default) – explicit for clarity
    storage: window.localStorage,
    // Explicit storage key so it never changes between builds / renames
    storageKey: 'sb-qebvufgyqzdklfstzplc-auth-token',
    // Use implicit flow (no PKCE code exchange needed)
    flowType: 'implicit',
    // ── Fix for "Lock was released because another request stole it" ──
    // Supabase JS v2 uses navigator.locks by default to synchronise
    // token refresh across browser tabs. In this single-page app the
    // lock causes contention when multiple auth operations run close
    // together (e.g. PASSWORD_RECOVERY → updateUser). Providing a
    // no-op lock function disables the navigator lock entirely while
    // keeping session persistence working. This is safe because:
    //   1. The app runs in a single tab context (not multi-tab critical)
    //   2. autoRefreshToken still works — it just won't coordinate
    //      across tabs, which is acceptable for this use case.
    lock: async (_name: string, _acquireTimeout: number, fn: () => Promise<any>) => {
      return await fn()
    },
  },
})

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          phone: string | null
          address: string | null
          wilaya: string | null
          role: 'admin' | 'customer'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          phone?: string | null
          address?: string | null
          wilaya?: string | null
          role?: 'admin' | 'customer'
          created_at?: string
          updated_at?: string
        }
        Update: {
          full_name?: string | null
          phone?: string | null
          address?: string | null
          wilaya?: string | null
          role?: 'admin' | 'customer'
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          name_ar: string | null
          name_fr: string | null
          slug: string
          description: string | null
          description_fr: string | null
          image_url: string | null
          created_at: string
        }
      }
      products: {
        Row: {
          id: string
          name: string
          name_fr: string | null
          description: string | null
          description_fr: string | null
          price: number
          original_price: number | null
          category_id: string | null
          images: string[]
          stock: number
          featured: boolean
          is_new: boolean
          is_on_sale: boolean
          sku: string | null
          brand: string | null
          tags: string[]
          created_at: string
          updated_at: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string | null
          status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          total: number
          customer_name: string
          customer_phone: string
          customer_address: string
          customer_wilaya: string
          notes: string | null
          created_at: string
          updated_at: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          quantity: number
          price: number
          product_name: string
          product_image: string | null
        }
      }
      contacts: {
        Row: {
          id: string
          name: string
          email: string
          phone: string | null
          message: string
          status: 'unread' | 'read' | 'replied'
          created_at: string
        }
      }
    }
  }
}
