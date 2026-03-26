import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import toast from 'react-hot-toast'

export function LoginPage() {
  const { t } = useTranslation()
  const { dir } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from?.pathname || '/'

  const validate = () => {
    const e: { email?: string; password?: string } = {}
    if (!email) e.email = t('auth.emailRequired')
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = t('auth.emailInvalid')
    if (!password) e.password = t('auth.passwordRequired')
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const { error } = await signIn(email, password)
    if (error) {
      toast.error(t('auth.loginError'))
    } else {
      toast.success(t('auth.welcomeBack'))
      navigate(from, { replace: true })
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir={dir}>
      <div className="w-full max-w-md">
        {/* Language switcher */}
        <div className="flex justify-end mb-4">
          <LanguageSwitcher />
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 animate-popup">
          {/* Header */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-2xl">DZ</span>
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">{t('auth.loginWith')}</h1>
            <p className="text-gray-500 mt-1 text-sm">DzairFroid</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={t('auth.email')}
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              error={errors.email}
              icon={<Mail size={16} />}
              placeholder="example@email.com"
              required
              autoComplete="email"
            />

            <div className="relative">
              <Input
                label={t('auth.password')}
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                error={errors.password}
                icon={<Lock size={16} />}
                placeholder="••••••••"
                required
                autoComplete="current-password"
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

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm text-blue-600 md:hover:underline">
                {t('auth.forgotPassword')}
              </Link>
            </div>

            <Button type="submit" loading={loading} size="lg" className="w-full">
              <LogIn size={18} /> {t('auth.login')}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              {t('auth.noAccount')}{' '}
              <Link to="/register" className="text-blue-600 font-semibold md:hover:underline">
                {t('auth.createAccount')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
