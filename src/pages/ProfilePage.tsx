import React, { useState, useEffect } from 'react'
import { User, Phone, MapPin, Mail, Save, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store/useAuthStore'
import { useLanguageStore } from '../store/useLanguageStore'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Input'
import { ALGERIA_WILAYAS_DATA } from '../types'
import toast from 'react-hot-toast'

export function ProfilePage() {
  const { t } = useTranslation()
  const { language } = useLanguageStore()
  const { user, profile, updateProfile, refreshProfile, loading } = useAuthStore()
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    wilaya: ''
  })
  const [saving, setSaving] = useState(false)

  // Sync form with profile when it loads
  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone:     profile.phone    || '',
        address:   profile.address  || '',
        wilaya:    profile.wilaya   || ''
      })
    }
  }, [profile])

  const handleRefresh = async () => {
    await refreshProfile()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const { error } = await updateProfile(form)
    if (error) {
      toast.error(t('profile.error'))
    } else {
      toast.success(t('profile.saved'))
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Build bilingual wilaya options for the Select
  const wilayaOptions = [
    { value: '', label: t('common.select') },
    ...ALGERIA_WILAYAS_DATA.map(w => ({
      value: w.value,
      label: language === 'fr'
        ? `${w.code.toString().padStart(2, '0')} – ${w.fr}`
        : `${w.ar} (${w.code})`
    }))
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">{t('profile.title')}</h1>
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-400 md:hover:text-blue-600 transition-colors rounded-lg active:scale-95"
            title={t('common.retry')}
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 animate-popup-sm">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shrink-0">
              {profile?.full_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-gray-800 text-lg truncate">
                {profile?.full_name || (user?.email?.split('@')[0]) || '...'}
              </p>
              <p className="text-gray-500 text-sm truncate">{user?.email}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${
                profile?.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
              }`}>
                {profile?.role === 'admin' ? t('profile.role.admin') : t('profile.role.customer')}
              </span>
            </div>
          </div>

          {/* Show message if profile not loaded */}
          {!profile && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-700">
              ⚠️{' '}
              {t('common.loading')} —{' '}
              <button onClick={handleRefresh} className="underline font-medium">
                {t('common.retry')}
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label={t('profile.fullName')}
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              icon={<User size={16} />}
              placeholder={t('profile.fullName')}
            />
            <Input
              label={t('profile.phone')}
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              icon={<Phone size={16} />}
              placeholder="0555 00 00 00"
              type="tel"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('profile.email')}
              </label>
              <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 text-sm">
                <Mail size={16} />
                <span className="truncate">{user?.email}</span>
              </div>
            </div>
            <Input
              label={t('profile.address')}
              value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              icon={<MapPin size={16} />}
              placeholder={t('checkout.address')}
            />
            <Select
              label={t('profile.wilaya')}
              value={form.wilaya}
              onChange={e => setForm(f => ({ ...f, wilaya: e.target.value }))}
              options={wilayaOptions}
            />
            <Button type="submit" loading={saving} size="lg" className="w-full">
              <Save size={18} /> {t('profile.save')}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
