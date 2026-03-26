import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowRight, CheckCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import toast from 'react-hot-toast'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const { resetPassword } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    const { error } = await resetPassword(email)
    if (error) {
      toast.error('حدث خطأ، تحقق من بريدك الإلكتروني', { style: { direction: 'rtl' } })
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl p-8 animate-popup">
          {!sent ? (
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Mail size={28} className="text-blue-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800">نسيت كلمة المرور؟</h1>
                <p className="text-gray-500 mt-2 text-sm">أدخل بريدك الإلكتروني وسنرسل لك رابط الاسترجاع</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                  label="البريد الإلكتروني"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  icon={<Mail size={16} />}
                  placeholder="example@email.com"
                  required
                />
                <Button type="submit" loading={loading} size="lg" className="w-full">
                  إرسال رابط الاسترجاع
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center animate-popup">
              <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-2">تم الإرسال!</h2>
              <p className="text-gray-500 text-sm mb-6">
                تحقق من بريدك الإلكتروني <strong>{email}</strong> للحصول على رابط إعادة التعيين.
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link to="/login" className="inline-flex items-center gap-1 text-blue-600 text-sm md:hover:underline">
              <ArrowRight size={14} className="rotate-180" /> العودة لتسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
