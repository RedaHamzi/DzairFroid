import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguageStore } from '../../store/useLanguageStore'
import { useAuthStore } from '../../store/useAuthStore'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import toast from 'react-hot-toast'

type PageState = 'loading' | 'ready' | 'success' | 'invalid'

export function ResetPasswordPage() {
  const { t } = useTranslation()
  const { dir } = useLanguageStore()
  const navigate = useNavigate()

  const [pageState, setPageState] = useState<PageState>('loading')
  const [password, setPassword] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<{ password?: string; confirmPass?: string }>({})

  // ── Detect recovery session from the auth store ──────────────────────────
  // Instead of creating a SECOND onAuthStateChange listener (which causes
  // navigator.locks contention: "Lock was released because another request
  // stole it"), we subscribe to the Zustand store's session/user fields.
  // The global listener in useAuthStore.init() has already processed the
  // recovery token from the URL hash.
  const session = useAuthStore(s => s.session)
  const user = useAuthStore(s => s.user)
  const authLoading = useAuthStore(s => s.loading)
  const readyRef = useRef(false)

  useEffect(() => {
    // If already determined, skip
    if (readyRef.current) return

    // Still loading the auth state from Supabase – wait
    if (authLoading) return

    // Auth finished loading. If we have a valid session, the recovery
    // token in the URL hash was exchanged successfully.
    if (session && user) {
      readyRef.current = true
      setPageState('ready')
      return
    }

    // No session after auth finished – check if the URL hash contains
    // a recovery token that hasn't been consumed yet (edge case: auth
    // init might have already consumed it). Give a short grace period.
    const timer = setTimeout(() => {
      if (!readyRef.current) {
        // Check once more
        const { session: s } = useAuthStore.getState()
        if (s) {
          readyRef.current = true
          setPageState('ready')
        } else {
          setPageState('invalid')
        }
      }
    }, 3000)

    return () => clearTimeout(timer)
  }, [session, user, authLoading])

  const validate = () => {
    const e: { password?: string; confirmPass?: string } = {}
    if (!password) e.password = t('auth.passwordRequired')
    else if (password.length < 6) e.password = t('auth.passwordMin')
    if (password !== confirmPass) e.confirmPass = t('auth.passwordMatch')
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        toast.error(error.message || t('common.error'))
      } else {
        setPageState('success')
        // Sign out so the user must log in with the new password
        await supabase.auth.signOut()
        setTimeout(() => navigate('/login', { replace: true }), 3000)
      }
    } catch (err: any) {
      toast.error(err?.message || t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  if (pageState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (pageState === 'invalid') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir={dir}>
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 text-center animate-popup">
          <AlertCircle size={64} className="mx-auto text-red-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            {dir === 'rtl' ? 'رابط غير صالح أو منتهي الصلاحية' : 'Lien invalide ou expiré'}
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            {dir === 'rtl'
              ? 'يرجى طلب رابط جديد لإعادة تعيين كلمة المرور.'
              : 'Veuillez demander un nouveau lien de réinitialisation.'}
          </p>
          <Link
            to="/forgot-password"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold md:hover:bg-blue-700 transition-colors active:scale-95"
          >
            {dir === 'rtl' ? 'طلب رابط جديد' : 'Demander un nouveau lien'}
          </Link>
        </div>
      </div>
    )
  }

  if (pageState === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir={dir}>
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 text-center animate-popup">
          <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            {dir === 'rtl' ? 'تم تغيير كلمة المرور!' : 'Mot de passe modifié!'}
          </h2>
          <p className="text-gray-500 text-sm">
            {dir === 'rtl'
              ? 'سيتم تحويلك لصفحة تسجيل الدخول...'
              : 'Redirection vers la connexion en cours...'}
          </p>
        </div>
      </div>
    )
  }

  // pageState === 'ready'
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir={dir}>
      <div className="w-full max-w-md">
        <div className="flex justify-end mb-4">
          <LanguageSwitcher />
        </div>
        <div className="bg-white rounded-3xl shadow-xl p-8 animate-popup">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock size={28} className="text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">
              {dir === 'rtl' ? 'تعيين كلمة مرور جديدة' : 'Nouveau mot de passe'}
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              {dir === 'rtl' ? 'أدخل كلمة مرور جديدة قوية' : 'Choisissez un mot de passe sécurisé'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <Input
                label={dir === 'rtl' ? 'كلمة المرور الجديدة' : 'Nouveau mot de passe'}
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                error={errors.password}
                icon={<Lock size={16} />}
                placeholder="••••••••"
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute end-3 top-[28px] bottom-0 flex items-center justify-center text-gray-400 md:hover:text-gray-600 transition-colors"
                tabIndex={-1}
              >
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <div className="relative">
              <Input
                label={t('auth.confirmPassword')}
                type={showConfirm ? 'text' : 'password'}
                value={confirmPass}
                onChange={e => setConfirmPass(e.target.value)}
                error={errors.confirmPass}
                icon={<Lock size={16} />}
                placeholder="••••••••"
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute end-3 top-[28px] bottom-0 flex items-center justify-center text-gray-400 md:hover:text-gray-600 transition-colors"
                tabIndex={-1}
              >
                {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <Button type="submit" loading={saving} size="lg" className="w-full">
              <Lock size={18} />
              {dir === 'rtl' ? 'تغيير كلمة المرور' : 'Changer le mot de passe'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/login" className="text-sm text-blue-600 md:hover:underline">
              {dir === 'rtl' ? '← العودة لتسجيل الدخول' : '← Retour à la connexion'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
