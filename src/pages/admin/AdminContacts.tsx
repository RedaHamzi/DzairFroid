import React, { useEffect, useState } from 'react'
import { Eye, Trash2, MessageSquare, AlertTriangle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Contact } from '../../types'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

const STATUS_LABELS = { unread: 'غير مقروء', read: 'مقروء', replied: 'تم الرد' }
const STATUS_COLORS = {
  unread: 'bg-red-100 text-red-700',
  read: 'bg-gray-100 text-gray-700',
  replied: 'bg-green-100 text-green-700'
}

export function AdminContacts() {
  const { t, i18n } = useTranslation()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Contact | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string } | null>(null)
  const [saving, setSaving] = useState(false)

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'unread': return t('admin.unread', 'غير مقروء')
      case 'read': return t('admin.read', 'مقروء')
      case 'replied': return t('admin.replied', 'تم الرد')
      default: return status
    }
  }

  const formatWhatsAppNumber = (phone: string) => {
    let cleaned = phone.replace(/\D/g, '')
    if (cleaned.startsWith('0')) {
      cleaned = '213' + cleaned.substring(1)
    }
    return cleaned
  }

  useEffect(() => { fetchContacts() }, [])

  const fetchContacts = async () => {
    setLoading(true)
    const { data } = await supabase.from('contacts').select('*').order('created_at', { ascending: false })
    if (data) setContacts(data as any)
    setLoading(false)
  }

  const openContact = async (contact: Contact) => {
    setSelected(contact)
    if (contact.status === 'unread') {
      try {
        const { error } = await supabase.from('contacts').update({ status: 'read' }).eq('id', contact.id)
        if (error) throw error
        setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, status: 'read' } : c))
      } catch (err: any) {
        toast.error(t('common.error'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
      }
    }
  }

  const markReplied = async (id: string) => {
    try {
      const { error } = await supabase.from('contacts').update({ status: 'replied' }).eq('id', id)
      if (error) throw error
      setContacts(prev => prev.map(c => c.id === id ? { ...c, status: 'replied' } : c))
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, status: 'replied' } : null)
      toast.success(t('admin.success', 'تم تغيير الحالة'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } catch (err: any) {
      toast.error(t('common.error'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    setSaving(true)
    try {
      const { error } = await supabase.from('contacts').delete().eq('id', deleteConfirm.id)
      if (error) throw error
      setContacts(prev => prev.filter(c => c.id !== deleteConfirm.id))
      if (selected?.id === deleteConfirm.id) setSelected(null)
      toast.success(t('admin.success', 'تم الحذف'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
      setDeleteConfirm(null)
    } catch (err: any) {
      toast.error(t('common.error'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">
          {t('admin.messages')} ({contacts.length})
          {contacts.filter(c => c.status === 'unread').length > 0 && (
            <span className="mr-2 rtl:mr-2 ltr:ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
              {contacts.filter(c => c.status === 'unread').length} {t('common.new', 'جديد')}
            </span>
          )}
        </h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">{t('common.noData', 'لا توجد رسائل')}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {contacts.map((contact, i) => (
              <div
                key={contact.id}
                className={`flex items-center gap-3 px-4 py-4 cursor-pointer transition-colors animate-popup-sm ${
                  contact.status === 'unread' ? 'bg-blue-50' : 'md:hover:bg-gray-50'
                }`}
                style={{ animationDelay: `${i * 0.03}s` }}
                onClick={() => openContact(contact)}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0 ${
                  contact.status === 'unread' ? 'bg-blue-600' : 'bg-gray-400'
                }`}>
                  {contact.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`font-medium text-sm ${contact.status === 'unread' ? 'text-gray-900' : 'text-gray-700'}`}>
                      {contact.name}
                    </p>
                    {contact.status === 'unread' && (
                      <span className="w-2 h-2 bg-blue-500 rounded-full" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{contact.message}</p>
                </div>
                <div className="shrink-0 text-right">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[contact.status]}`}>
                    {getStatusLabel(contact.status)}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">{new Date(contact.created_at).toLocaleDateString(i18n.language === 'fr' ? 'fr-FR' : 'ar-DZ')}</p>
                </div>
                <div className="flex gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                  <button onClick={() => openContact(contact)} className="p-2 text-blue-500 md:hover:bg-blue-50 rounded-lg active:scale-95">
                    <Eye size={15} />
                  </button>
                  <button onClick={() => setDeleteConfirm({ id: contact.id })} className="p-2 text-red-400 md:hover:bg-red-50 rounded-lg active:scale-95">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title={t('admin.confirmDelete', 'تأكيد الحذف')}
        message={t('admin.confirmDeleteMessage', 'هل أنت متأكد من حذف هذه الرسالة؟')}
        isLoading={saving}
      />

      {selected && (
        <Modal isOpen={true} onClose={() => setSelected(null)} title={t('admin.messageDetails', 'تفاصيل الرسالة')}>
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0">
                {selected.name[0].toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-gray-800 text-lg">{selected.name}</p>
                <div className="flex flex-wrap gap-3 text-sm text-gray-500 mt-1">
                  <a href={`mailto:${selected.email}`} className="text-blue-600 md:hover:underline">{selected.email}</a>
                  {selected.phone && <a href={`tel:${selected.phone}`} className="text-blue-600 md:hover:underline">{selected.phone}</a>}
                </div>
                <p className="text-xs text-gray-400 mt-1">{new Date(selected.created_at).toLocaleString(i18n.language === 'fr' ? 'fr-FR' : 'ar-DZ')}</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-gray-700 leading-relaxed">{selected.message}</p>
            </div>
            <div className="flex gap-3">
              <a
                href={`mailto:${selected.email}?subject=${t('admin.replySubject', 'رد على رسالتك')}`}
                onClick={() => markReplied(selected.id)}
                className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg font-medium text-center text-sm active:scale-95 transition-all"
              >
                {t('admin.replyEmail', 'رد عبر البريد')}
              </a>
              {selected.phone && (
                <a
                  href={`https://wa.me/${formatWhatsAppNumber(selected.phone)}`}
                  target="_blank"
                  rel="noopener"
                  className="flex-1 bg-green-600 text-white px-4 py-2.5 rounded-lg font-medium text-center text-sm active:scale-95 transition-all"
                >
                  {t('admin.whatsapp', 'واتساب')}
                </a>
              )}
              {selected.status !== 'replied' && (
                <button
                  onClick={() => markReplied(selected.id)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 active:scale-95 transition-all"
                >
                  {t('admin.replied', 'تم الرد')}
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
