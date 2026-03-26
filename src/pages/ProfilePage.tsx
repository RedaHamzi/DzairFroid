import React, { useState } from 'react'
import { User, Phone, MapPin, Mail, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Input'
import { ALGERIA_WILAYAS } from '../types'
import toast from 'react-hot-toast'

export function ProfilePage() {
  const { user, profile, updateProfile } = useAuth()
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    wilaya: profile?.wilaya || ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await updateProfile(form)
    if (error) toast.error('حدث خطأ أثناء التحديث', { style: { direction: 'rtl' } })
    else toast.success('تم تحديث الملف الشخصي ✅', { style: { direction: 'rtl' } })
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">الملف الشخصي</h1>
        <div className="bg-white rounded-2xl shadow-sm p-6 animate-popup-sm">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {profile?.full_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <p className="font-bold text-gray-800 text-lg">{profile?.full_name || 'المستخدم'}</p>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${
                profile?.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
              }`}>
                {profile?.role === 'admin' ? 'مدير' : 'عميل'}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="الاسم الكامل"
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              icon={<User size={16} />}
              placeholder="الاسم الكامل"
            />
            <Input
              label="رقم الهاتف"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              icon={<Phone size={16} />}
              placeholder="0555 00 00 00"
              type="tel"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
              <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 text-sm">
                <Mail size={16} />
                {user?.email}
              </div>
            </div>
            <Input
              label="العنوان"
              value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              icon={<MapPin size={16} />}
              placeholder="الشارع، الحي، المدينة"
            />
            <Select
              label="الولاية"
              value={form.wilaya}
              onChange={e => setForm(f => ({ ...f, wilaya: e.target.value }))}
              options={ALGERIA_WILAYAS.map(w => ({ value: w, label: w }))}
            />
            <Button type="submit" loading={loading} size="lg" className="w-full">
              <Save size={18} /> حفظ التغييرات
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
