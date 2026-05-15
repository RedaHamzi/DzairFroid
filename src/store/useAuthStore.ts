/**
 * useAuthStore – Zustand replacement for AuthContext
 *
 * Responsibilities
 * ─────────────────
 * • Hold Supabase session / user / profile state
 * • Expose auth actions: signIn, signUp, signOut, resetPassword,
 *   updateProfile, refreshProfile
 * • Derive `isAdmin` from profile.role
 * • Keep loading flag honest (always clears in finally blocks)
 * • Guard against concurrent profile fetches and unmount races
 *
 * Usage
 * ─────
 * import { useAuthStore } from '../store/useAuthStore'
 * const { user, profile, isAdmin, loading, signIn } = useAuthStore()
 */

import { create } from 'zustand'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types'
import { useCartStore } from './useCartStore'

// ─── Shape ───────────────────────────────────────────────────────────────────

interface AuthState {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  isAdmin: boolean

  // Internal mutation helpers (not exposed in the public hook slice)
  _setUser: (u: User | null) => void
  _setSession: (s: Session | null) => void
  _setProfile: (p: Profile | null) => void
  _setLoading: (v: boolean) => void

  // Public auth actions
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (
    email: string,
    password: string,
    full_name: string,
    phone: string
  ) => Promise<{ error: any }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: any }>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: any }>
  refreshProfile: () => Promise<void>

  // Initialise the listener (called once from App)
  init: () => () => void
}

// ─── Fetch-guard refs (module-level, not in the store to avoid serialisation) ─
let fetchingRef = false
let profileUserIdRef: string | null = null

// ─── Store ───────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  loading: true,
  isAdmin: false,

  // ── Private setters ────────────────────────────────────────────────────────
  _setUser: (u) => set({ user: u }),
  _setSession: (s) => set({ session: s }),
  _setProfile: (p) =>
    set({ profile: p, isAdmin: p?.role === 'admin' }),
  _setLoading: (v) => set({ loading: v }),

  // ── Profile fetch (internal) ───────────────────────────────────────────────
  // Exposed via refreshProfile; also called from init()

  // ── Public: refreshProfile ─────────────────────────────────────────────────
  refreshProfile: async () => {
    const { user } = get()
    if (!user) return
    // Reset guard so a manual refresh always fires
    fetchingRef = false
    await _fetchProfile(user.id, set)
  },

  // ── signIn ─────────────────────────────────────────────────────────────────
  signIn: async (email, password) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      return { error }
    } catch (err) {
      return { error: err }
    }
  },

  // ── signUp ─────────────────────────────────────────────────────────────────
  signUp: async (email, password, full_name, phone) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name, phone } }
      })

      if (!error && data.user) {
        await new Promise(r => setTimeout(r, 400))
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert(
            { id: data.user.id, email, full_name, phone, role: 'customer' },
            { onConflict: 'id', ignoreDuplicates: true }
          )
        if (profileError) {
          console.warn('Profile upsert warning:', profileError.message)
        }
      }

      return { error }
    } catch (err) {
      return { error: err }
    }
  },

  // ── signOut ────────────────────────────────────────────────────────────────
  signOut: async () => {
    // Wipe persisted cart via Zustand persist (current key)
    useCartStore.persist.clearStorage()
    // Belt-and-suspenders: also remove all known cart key variants
    localStorage.removeItem('rylfroid_cart')
    localStorage.removeItem('redafroid_cart')
    localStorage.removeItem('dzairfroid_cart')
    // Remove all known language key variants
    localStorage.removeItem('rylfroid_language')
    localStorage.removeItem('redafroid_language')
    localStorage.removeItem('dzairfroid_language')

    // Update UI instantly — before the async Supabase call
    set({
      profile: null,
      user: null,
      session: null,
      isAdmin: false,
      loading: false
    })
    profileUserIdRef = null
    fetchingRef = false

    // Sign out from Supabase (clears its own localStorage tokens)
    await supabase.auth.signOut()
  },

  // ── resetPassword ──────────────────────────────────────────────────────────
  /**
   * Sends a password-reset email via Supabase.
   *
   * The `redirectTo` is built from `VITE_SITE_URL` (set in Netlify env vars)
   * so the email always links to the live site, even when the function is
   * called from a preview / branch deploy.  Falls back to
   * `window.location.origin` for local development.
   *
   * ⚠️  The URL must also be whitelisted in:
   *   Supabase Dashboard → Authentication → URL Configuration → Redirect URLs
   *   e.g. https://algfroid.netlify.app/reset-password
   */
  resetPassword: async (email) => {
    const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl.replace(/\/+$/, '')}/reset-password`
    })
    return { error }
  },

  // ── updateProfile ──────────────────────────────────────────────────────────
  updateProfile: async (updates) => {
    const { user } = get()
    if (!user) return { error: new Error('Not logged in') }

    const { error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', user.id)

    if (!error) {
      set(s => ({
        profile: s.profile ? { ...s.profile, ...updates } : null,
        isAdmin: s.profile
          ? ({ ...s.profile, ...updates } as Profile).role === 'admin'
          : false
      }))
    }
    return { error }
  },

  // ── init ───────────────────────────────────────────────────────────────────
  /**
   * Call once in App (or a top-level component) to bootstrap auth.
   * Returns a cleanup function that unsubscribes the listener.
   *
   * How it works:
   * Supabase fires INITIAL_SESSION synchronously on subscribe, delivering
   * the cached session from localStorage with zero extra network round-trips.
   *
   * After INITIAL_SESSION, a SIGNED_IN event may follow immediately when the
   * token is still valid.  We track `initialised` so we don't re-fetch the
   * profile for that duplicate event — avoiding lock-contention errors
   * ("Lock was released because another request stole it") and double fetches.
   */
  init: () => {
    // Guard: after INITIAL_SESSION has fetched the profile, ignore the
    // redundant SIGNED_IN that Supabase fires right after.
    let initialised = false

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, s) => {
        set({ session: s, user: s?.user ?? null })

        switch (event) {
          // Fired once on subscribe with the session already in localStorage.
          case 'INITIAL_SESSION': {
            if (s?.user) {
              await _fetchProfile(s.user.id, set)
            } else {
              set({ loading: false })
            }
            initialised = true
            break
          }

          case 'SIGNED_IN': {
            // Skip if we already handled this session via INITIAL_SESSION
            if (initialised && s?.user && profileUserIdRef === s.user.id) {
              // Profile already fetched — just ensure loading is off
              const { profile: currentProfile } = get()
              if (currentProfile) {
                set({ loading: false })
                break
              }
            }
            if (s?.user) {
              set({ loading: true })
              fetchingRef = false
              await _fetchProfile(s.user.id, set)
            } else {
              set({ profile: null, isAdmin: false, loading: false })
            }
            initialised = true
            break
          }

          case 'TOKEN_REFRESHED': {
            // Token refreshed — session/user already updated above.
            // Don't re-fetch profile; it hasn't changed.
            set({ loading: false })
            break
          }

          case 'USER_UPDATED': {
            if (s?.user) {
              set({ loading: true })
              fetchingRef = false
              await _fetchProfile(s.user.id, set)
            } else {
              set({ profile: null, isAdmin: false, loading: false })
            }
            break
          }

          case 'SIGNED_OUT': {
            set({ profile: null, isAdmin: false, loading: false })
            profileUserIdRef = null
            fetchingRef = false
            initialised = false
            break
          }

          case 'PASSWORD_RECOVERY': {
            // ResetPasswordPage handles the UI; just clear the spinner
            set({ loading: false })
            break
          }

          default: {
            const { profile: currentProfile } = get()
            if (s?.user && !currentProfile && !fetchingRef) {
              set({ loading: true })
              await _fetchProfile(s.user.id, set)
            } else if (!s) {
              set({ loading: false })
            }
          }
        }
      }
    )

    return () => subscription.unsubscribe()
  }
}))

// ─── Internal helper (outside the store to keep the store definition clean) ──

type SetFn = Parameters<typeof useAuthStore.setState>[0] extends (s: AuthState) => AuthState
  ? never
  : (partial: Partial<AuthState> | ((s: AuthState) => Partial<AuthState>)) => void

async function _fetchProfile(
  userId: string,
  set: (partial: Partial<AuthState> | ((s: AuthState) => Partial<AuthState>)) => void
) {
  if (fetchingRef && profileUserIdRef === userId) return
  fetchingRef = true
  profileUserIdRef = userId

  try {
    // Helper: race the Supabase query against a timeout so a stalled
    // request never keeps loading=true forever.
    const fetchWithTimeout = () =>
      Promise.race([
        supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()
          .then(res => res),
        new Promise<{ data: null; error: { message: string; code: string } }>(
          resolve =>
            setTimeout(
              () => resolve({ data: null, error: { message: 'Profile fetch timed out', code: 'TIMEOUT' } }),
              8000
            )
        ),
      ])

    let { data, error } = await fetchWithTimeout()

    // PGRST116 = "no rows" – new user, DB trigger may not have fired yet
    if (error?.code === 'PGRST116') {
      await new Promise(r => setTimeout(r, 600))
      const retry = await fetchWithTimeout()
      data = retry.data
      error = retry.error
    }

    if (error) {
      console.warn('Profile fetch error:', error.message)
      set({ profile: null, isAdmin: false })
      return
    }

    const p = data as Profile | null
    set({ profile: p, isAdmin: p?.role === 'admin' })
  } catch (err) {
    console.error('fetchProfile unexpected error:', err)
    set({ profile: null, isAdmin: false })
  } finally {
    fetchingRef = false
    set({ loading: false })
  }
}
