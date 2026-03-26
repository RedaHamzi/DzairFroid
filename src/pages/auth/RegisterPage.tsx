import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, Phone, UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import toast from 'react-hot-toast'

export function RegisterPage() {
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', password: '', confirmPass: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.full_name.trim()) e.full_name = 'الاسم الكامل مطلوب'
    if (!form.phone.trim()) e.phone = 'رقم الهاتف مطلوب'
    if (!form.email) e.email = 'البريد الإلكتروني مطلوب'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'البريد الإلكتروني غير صحيح'
    if (!form.password) e.password = 'كلمة المرور مطلوبة'
    else if (form.password.length < 6) e.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'
    if (form.password !== form.confirmPass) e.confirmPass = 'كلمتا المرور غير متطابقتين'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const { error } = await signUp(form.email, form.password, form.full_name, form.phone)
    if (error) {
      if (error.message?.includes('already registered')) {
        toast.error('البريد الإلكتروني مستخدم بالفعل', { style: { direction: 'rtl' } })
      } else {
        toast.error('حدث خطأ، حاول مرة أخرى', { style: { direction: 'rtl' } })
      }
    } else {
      toast.success('تم إنشاء حسابك بنجاح! 🎉', { style: { direction: 'rtl' } })
      navigate('/')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl p-8 animate-popup">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-2xl">DZ</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800">إنشاء حساب جديد</h1>
            <p className="text-gray-500 mt-1 text-sm">انضم إلى آلاف المشترين السعداء</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="الاسم الكامل"
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              error={errors.full_name}
              icon={<User size={16} />}
              placeholder="محمد أحمد"
              required
            />
            <Input
              label="رقم الهاتف"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              error={errors.phone}
              icon={<Phone size={16} />}
              placeholder="0555 00 00 00"
              type="tel"
              required
            />
            <Input
              label="البريد الإلكتروني"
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
                label="كلمة المرور"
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
                className="absolute left-3 bottom-2.5 text-gray-400 md:hover:text-gray-600"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <Input
              label="تأكيد كلمة المرور"
              type="password"
              value={form.confirmPass}
              onChange={e => setForm(f => ({ ...f, confirmPass: e.target.value }))}
              error={errors.confirmPass}
              icon={<Lock size={16} />}
              placeholder="••••••••"
              required
            />

            <Button type="submit" loading={loading} size="lg" className="w-full mt-2">
              <UserPlus size={18} /> إنشاء الحساب
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              لديك حساب بالفعل؟{' '}
              <Link to="/login" className="text-blue-600 font-semibold md:hover:underline">
                تسجيل الدخول
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
