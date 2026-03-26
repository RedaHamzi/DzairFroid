import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, Phone, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import toast from 'react-hot-toast'

export function RegisterPage() {
  const { t } = useTranslation()
  const { dir } = useLanguage()
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', password: '', confirmPass: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.full_name.trim()) e.full_name = t('auth.nameRequired')
    if (!form.email) e.email = t('auth.emailRequired')
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t('auth.emailInvalid')
    if (!form.password) e.password = t('auth.passwordRequired')
    else if (form.password.length < 6) e.password = t('auth.passwordMin')
    if (form.password !== form.confirmPass) e.confirmPass = t('auth.passwordMatch')
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const { error } = await signUp(form.email, form.password, form.full_name, form.phone)
    if (error) {
      if ((error as any)?.message?.includes('already registered')) {
        toast.error(dir === 'rtl' ? 'البريد الإلكتروني مستخدم بالفعل' : 'Email déjà utilisé')
      } else {
        toast.error(t('common.error'))
      }
    } else {
      toast.success(t('auth.registerSuccess'))
      navigate('/')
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

        <div className="bg-white rounded-3xl shadow-xl p-8 animate-popup">
          <div className="text-center mb-8">
            <Link to="/">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-2xl">DZ</span>
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">{t('auth.registerWith')}</h1>
            <p className="text-gray-500 mt-1 text-sm">DzairFroid</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={t('auth.fullName')}
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              error={errors.full_name}
              icon={<User size={16} />}
              placeholder={dir === 'rtl' ? 'محمد أحمد' : 'Jean Dupont'}
              required
            />
            <Input
              label={t('auth.phone')}
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              error={errors.phone}
              icon={<Phone size={16} />}
              placeholder="0555 00 00 00"
              type="tel"
            />
            <Input
              label={t('auth.email')}
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              error={errors.email}
              icon={<Mail size={16} />}
              placeholder="example@email.com"
              required
            />
            <div className="relative">
              <Input
                label={t('auth.password')}
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                error={errors.password}
                icon={<Lock size={16} />}
                placeholder="••••••••"
                required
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
            <Input
              label={t('auth.confirmPassword')}
              type="password"
              value={form.confirmPass}
              onChange={e => setForm(f => ({ ...f, confirmPass: e.target.value }))}
              error={errors.confirmPass}
              icon={<Lock size={16} />}
              placeholder="••••••••"
              required
            />

            <Button type="submit" loading={loading} size="lg" className="w-full mt-2">
              <UserPlus size={18} /> {t('auth.register')}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              {t('auth.haveAccount')}{' '}
              <Link to="/login" className="text-blue-600 font-semibold md:hover:underline">
                {t('auth.login')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
