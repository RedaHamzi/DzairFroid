import React, { useEffect, useState } from 'react'
import { Search, Shield, User } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Profile } from '../../types'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'

export function AdminUsers() {
  const { t, i18n } = useTranslation()
  const { language } = useLanguage()
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { fetchUsers() }, [])

  const fetchUsers = async () => {
    setLoading(true)
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    if (data) setUsers(data as any)
    setLoading(false)
  }

  const toggleRole = async (user: Profile) => {
    const newRole = user.role === 'admin' ? 'customer' : 'admin'
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', user.id)
    if (!error) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u))
      const roleName = newRole === 'admin' ? t('admin.admin', 'مدير') : t('admin.customer', 'عميل')
      toast.success(t('admin.roleChanged', 'تم تغيير دور {{name}} إلى {{role}}', { name: user.full_name || user.email, role: roleName }), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    }
  }

  const filtered = users.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  )

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">{t('admin.users')} ({users.length})</h2>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm mb-4">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('admin.searchUsers', 'ابحث بالاسم أو البريد الإلكتروني...')}
            className={`w-full border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${language === 'ar' ? 'pl-4 pr-10' : 'pl-10 pr-4'}`}
          />
          <Search size={16} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${language === 'ar' ? 'right-3' : 'left-3'}`} />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500">{t('admin.noResults', 'لا توجد نتائج')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr className={`${language === 'ar' ? 'text-right' : 'text-left'} text-sm text-gray-500`}>
                  <th className="px-4 py-3 font-medium">{t('admin.user', 'المستخدم')}</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">{t('admin.phone', 'الهاتف')}</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">{t('admin.wilaya', 'الولاية')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.role', 'الدور')}</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">{t('admin.date', 'التاريخ')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.actions', 'إجراءات')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user, i) => (
                  <tr key={user.id} className="border-t border-gray-50 md:hover:bg-gray-50 animate-popup-sm" style={{ animationDelay: `${i * 0.02}s` }}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${user.role === 'admin' ? 'bg-blue-600' : 'bg-gray-400'}`}>
                          {user.full_name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-sm">{user.full_name || '—'}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">{user.phone || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">{user.wilaya || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        user.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {user.role === 'admin' ? `👑 ${t('admin.admin', 'مدير')}` : `👤 ${t('admin.customer', 'عميل')}`}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 hidden md:table-cell">
                      {new Date(user.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ')}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleRole(user)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all active:scale-95 ${
                          user.role === 'admin'
                            ? 'bg-gray-100 text-gray-600 md:hover:bg-gray-200'
                            : 'bg-blue-50 text-blue-600 md:hover:bg-blue-100'
                        }`}
                      >
                        {user.role === 'admin' ? <><User size={12} /> {t('admin.makeCustomer', 'تحويل لعميل')}</> : <><Shield size={12} /> {t('admin.makeAdmin', 'ترقية لمدير')}</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
