import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types'

interface AuthContextType {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, full_name: string, phone: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: any }>
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: any }>
  isAdmin: boolean
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  // Guard against state updates after unmount
  const mountedRef = useRef(true)
  // Prevent concurrent profile fetches
  const fetchingRef = useRef(false)
  // Track the user id whose profile is currently loaded / being loaded
  const profileUserIdRef = useRef<string | null>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  /**
   * Fetch the profile for `userId` exactly once.
   * - Does NOT retry endlessly on permission / RLS errors.
   * - Retries once (with a short delay) only for the PGRST116 "row not found"
   *   case, which occurs when the DB trigger hasn't fired yet right after signup.
   * - Always calls setLoading(false) when finished, so the UI never hangs.
   */
  const fetchProfile = useCallback(async (userId: string) => {
    // Avoid concurrent fetches for the same user
    if (fetchingRef.current && profileUserIdRef.current === userId) return
    fetchingRef.current = true
    profileUserIdRef.current = userId

    try {
      // Attempt 1
      let { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      // PGRST116 = "no rows" – new user, trigger may not have fired yet
      if (error?.code === 'PGRST116') {
        await new Promise(r => setTimeout(r, 600))
        // Attempt 2 (single retry)
        const retry = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()
        data = retry.data
        error = retry.error
      }

      if (!mountedRef.current) return

      if (error) {
        // Permission denied (is_admin RLS recursion), network error, etc.
        // Log and move on — do NOT loop.
        console.warn('Profile fetch error:', error.message)
        setProfile(null)
        return
      }

      if (data) {
        setProfile(data as Profile)
      } else {
        setProfile(null)
      }
    } catch (err) {
      if (!mountedRef.current) return
      console.error('fetchProfile unexpected error:', err)
      setProfile(null)
    } finally {
      fetchingRef.current = false
      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!user) return
    fetchingRef.current = false   // allow a fresh fetch even if one already ran
    await fetchProfile(user.id)
  }, [user, fetchProfile])

  useEffect(() => {
    let initialised = false

    /**
     * Step 1 – resolve the persisted session synchronously-ish.
     * getSession() reads from localStorage; it should not block the network.
     * If the session is present but expired Supabase will try to refresh it
     * automatically (handled by onAuthStateChange below via TOKEN_REFRESHED).
     */
    supabase.auth.getSession().then(({ data: { session: s }, error }) => {
      if (!mountedRef.current) return
      initialised = true

      if (error) {
        // Corrupted / unreadable token — clear it and start fresh
        console.warn('getSession error (clearing):', error.message)
        supabase.auth.signOut()        // fire-and-forget: clears localStorage
        setSession(null)
        setUser(null)
        setProfile(null)
        setLoading(false)
        return
      }

      setSession(s)
      setUser(s?.user ?? null)

      if (s?.user) {
        // fetchProfile will call setLoading(false) in its finally block
        fetchProfile(s.user.id)
      } else {
        setLoading(false)
      }
    })

    /**
     * Step 2 – subscribe to auth state changes.
     * This fires for: SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, PASSWORD_RECOVERY, etc.
     */
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, s) => {
        if (!mountedRef.current) return

        // While the initial getSession() hasn't resolved yet we skip this
        // to avoid a double-fetch race. The getSession() callback above
        // handles the initial state.
        if (!initialised && event === 'INITIAL_SESSION') return

        setSession(s)
        setUser(s?.user ?? null)

        switch (event) {
          case 'SIGNED_OUT': {
            setProfile(null)
            profileUserIdRef.current = null
            fetchingRef.current = false
            setLoading(false)
            break
          }

          case 'SIGNED_IN':
          case 'TOKEN_REFRESHED':
          case 'USER_UPDATED': {
            if (s?.user) {
              setLoading(true)
              // Reset guard so a new fetch is allowed after sign-in
              fetchingRef.current = false
              await fetchProfile(s.user.id)
            } else {
              setProfile(null)
              setLoading(false)
            }
            break
          }

          case 'PASSWORD_RECOVERY': {
            // The user arrived via a recovery link.
            // We set their session but don't need to show loading for profile —
            // ResetPasswordPage handles the UI.
            setLoading(false)
            break
          }

          default: {
            // TOKEN_REFRESHED fired before initialised, etc.
            if (s?.user && !profile && !fetchingRef.current) {
              setLoading(true)
              fetchingRef.current = false
              await fetchProfile(s.user.id)
            } else if (!s) {
              setLoading(false)
            }
          }
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
    // fetchProfile is stable (useCallback with no deps that change)
  }, [fetchProfile]) // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Auth actions ────────────────────────────────────────────────────────────

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      return { error }
    } catch (err) {
      return { error: err }
    }
  }

  const signUp = async (
    email: string,
    password: string,
    full_name: string,
    phone: string
  ) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name, phone } }
      })

      if (!error && data.user) {
        // Give the DB trigger a head-start, then upsert as a fallback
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
  }

  const signOut = async () => {
    localStorage.removeItem('dzairfroid_cart')
    setProfile(null)
    setUser(null)
    setSession(null)
    profileUserIdRef.current = null
    fetchingRef.current = false
    await supabase.auth.signOut()
  }

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })
    return { error }
  }

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return { error: new Error('Not logged in') }
    const { error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', user.id)

    if (!error) {
      setProfile(prev => prev ? { ...prev, ...updates } : null)
    }
    return { error }
  }

  const isAdmin = profile?.role === 'admin'

  return (
    <AuthContext.Provider value={{
      user, session, profile, loading,
      signIn, signUp, signOut, resetPassword, updateProfile, isAdmin, refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
