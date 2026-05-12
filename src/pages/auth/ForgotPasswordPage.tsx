import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/useAuthStore'
import { useLanguageStore } from '../../store/useLanguageStore'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import toast from 'react-hot-toast'

export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const { dir } = useLanguageStore()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const { resetPassword } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    const { error } = await resetPassword(email)
    if (error) {
      toast.error(t('common.error'))
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir={dir}>
      <div className="w-full max-w-md">
        <div className="flex justify-end mb-4">
          <LanguageSwitcher />
        </div>
        <div className="bg-white rounded-3xl shadow-xl p-8 animate-popup">
          {!sent ? (
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Mail size={28} className="text-blue-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800">{t('auth.forgotPassword')}</h1>
                <p className="text-gray-500 mt-2 text-sm">
                  {dir === 'rtl'
                    ? 'أدخل بريدك الإلكتروني وسنرسل لك رابط الاسترجاع'
                    : 'Entrez votre email et nous vous enverrons un lien de réinitialisation'}
                </p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                  label={t('auth.email')}
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  icon={<Mail size={16} />}
                  placeholder="example@email.com"
                  required
                />
                <Button type="submit" loading={loading} size="lg" className="w-full">
                  {dir === 'rtl' ? 'إرسال رابط الاسترجاع' : 'Envoyer le lien'}
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center animate-popup py-4">
              <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                {dir === 'rtl' ? 'تم الإرسال!' : 'Envoyé!'}
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                {dir === 'rtl'
                  ? <><span>تحقق من بريدك الإلكتروني </span><strong>{email}</strong><span> للحصول على رابط إعادة التعيين.</span></>
                  : <><span>Vérifiez votre boîte mail </span><strong>{email}</strong><span> pour le lien de réinitialisation.</span></>
                }
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link to="/login" className="inline-flex items-center gap-1 text-blue-600 text-sm md:hover:underline">
              <ArrowLeft size={14} /> {dir === 'rtl' ? 'العودة لتسجيل الدخول' : 'Retour à la connexion'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
