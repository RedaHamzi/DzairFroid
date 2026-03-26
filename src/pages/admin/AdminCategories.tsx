import React, { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, Tag, Upload, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Category } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { uploadToCloudinary } from '../../lib/cloudinary'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'

const EMPTY_FORM = { name: '', name_ar: '', name_fr: '', slug: '', description: '', description_fr: '', image_url: '' }

export function AdminCategories() {
  const { t, i18n } = useTranslation()
  const { language } = useLanguage()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string } | null>(null)

  useEffect(() => { fetchCategories() }, [])

  const fetchCategories = async () => {
    setLoading(true)
    const { data } = await supabase.from('categories').select('*').order('name')
    if (data) setCategories(data)
    setLoading(false)
  }

  const generateSlug = (name: string) => {
    const slugified = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    return slugified || `category-${Date.now()}`
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setShowModal(true)
  }

  const openEdit = (cat: any) => {
    setEditing(cat)
    setForm({ 
      name: cat.name || '', 
      name_ar: cat.name_ar || '', 
      name_fr: cat.name_fr || '', 
      slug: cat.slug || '', 
      description: cat.description || '', 
      description_fr: cat.description_fr || '', 
      image_url: cat.image_url || '' 
    })
    setShowModal(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadToCloudinary(file, 'categories')
      setForm(f => ({ ...f, image_url: url }))
      toast.success(t('admin.imagesUploaded', 'تم رفع الصورة!'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } catch {
      toast.error(t('admin.imagesUploadFailed', 'فشل رفع الصورة'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!form.name.trim() && !form.name_ar.trim() && !form.name_fr.trim()) {
      toast.error(t('admin.fillRequired', 'اسم الفئة مطلوب'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
      return
    }
    setSaving(true)
    const primaryName = form.name || form.name_fr || form.name_ar;
    const data = {
      name: primaryName,
      name_ar: form.name_ar || null,
      name_fr: form.name_fr || null,
      slug: form.slug || generateSlug(primaryName),
      description: form.description || null,
      description_fr: form.description_fr || null,
      image_url: form.image_url || null,
    }

    let error
    if (editing) {
      const res = await supabase.from('categories').update(data).eq('id', editing.id)
      error = res.error
    } else {
      const res = await supabase.from('categories').insert(data)
      error = res.error
    }

    if (error) toast.error(t('admin.saveError', 'حدث خطأ: ') + error.message, { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    else {
      toast.success(editing ? t('admin.updated', 'تم التحديث!') : t('admin.added', 'تم الإضافة!'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
      setShowModal(false)
      fetchCategories()
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    setSaving(true)
    const { error } = await supabase.from('categories').delete().eq('id', deleteConfirm.id)
    setSaving(false)
    if (error) {
      toast.error(t('admin.deleteFailed', 'فشل الحذف'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } else {
      toast.success(t('admin.deleted', 'تم الحذف'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
      setDeleteConfirm(null)
      fetchCategories()
    }
  }

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">{t('admin.categories')} ({categories.length})</h2>
        <Button onClick={openCreate}><Plus size={18} /> {t('admin.newCategory', 'قسم جديد')}</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array.from({length: 6}).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm h-32 animate-pulse" />
          ))
        ) : categories.map((cat, i) => (
          <div key={cat.id} className="bg-white rounded-2xl shadow-sm overflow-hidden md:hover:shadow-md transition-all animate-popup-sm" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="relative h-28 bg-gradient-to-br from-blue-50 to-blue-100">
              {cat.image_url ? (
                <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-4xl">📦</div>
              )}
            </div>
            <div className="p-4">
              <p className="font-bold text-gray-800">{cat.name_ar || cat.name}</p>
              {cat.name_ar && <p className="text-xs text-gray-400">{(cat as any).name_fr || cat.name}</p>}
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(cat)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-sm text-blue-600 border border-blue-200 rounded-lg active:scale-95 transition-all md:hover:bg-blue-50">
                  <Edit size={14} /> {t('admin.edit', 'تعديل')}
                </button>
                <button onClick={() => setDeleteConfirm({ id: cat.id })} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-sm text-red-500 border border-red-200 rounded-lg active:scale-95 transition-all md:hover:bg-red-50">
                  <Trash2 size={14} /> {t('admin.delete', 'حذف')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? t('admin.editCategory', 'تعديل قسم') : t('admin.newCategory', 'قسم جديد')}>
        <div className="p-6 space-y-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <Input label={t('admin.nameFr', 'الاسم (بالفرنسية)')} value={form.name_fr || form.name} onChange={e => { setForm(f => ({...f, name_fr: e.target.value, name: e.target.value, slug: generateSlug(e.target.value)})) }} required />
          <Input label={t('admin.nameAr', 'الاسم بالعربية')} value={form.name_ar} onChange={e => setForm(f => ({...f, name_ar: e.target.value}))} />
          <Input label={t('admin.slug', 'الرابط (slug)')} value={form.slug} onChange={e => setForm(f => ({...f, slug: e.target.value}))} />
          <Textarea label={t('admin.descriptionFr', 'الوصف (بالفرنسية)')} value={form.description_fr || form.description} onChange={e => setForm(f => ({...f, description_fr: e.target.value, description: e.target.value}))} rows={2} />
          <Textarea label={t('admin.descriptionAr', 'الوصف (بالعربية)')} value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={2} />

          {/* Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('admin.categoryImage', 'صورة الفئة')}</label>
            {form.image_url ? (
              <div className="relative w-full h-32 rounded-xl overflow-hidden">
                <img src={form.image_url} alt="" className="w-full h-full object-cover" />
                <button onClick={() => setForm(f => ({...f, image_url: ''}))} className="absolute top-2 left-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white">
                  <X size={12} />
                </button>
              </div>
            ) : (
              <label className={`flex flex-col items-center justify-center h-24 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer md:hover:border-blue-500 md:hover:bg-blue-50 transition-colors ${uploading ? 'opacity-50' : ''}`}>
                <Upload size={20} className="text-gray-400 mb-1" />
                <span className="text-sm text-gray-500">{t('admin.uploadImage', 'رفع صورة')}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>
            )}
          </div>

          <div className="flex gap-3">
            <Button onClick={handleSave} loading={saving} className="flex-1">{editing ? t('admin.save', 'حفظ') : t('admin.add', 'إضافة')}</Button>
            <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">{t('admin.cancel', 'إلغاء')}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title={t('admin.confirmDelete', 'تأكيد الحذف')}
        message={t('admin.confirmDeleteCategory', 'هل أنت متأكد من حذف هذه الفئة؟')}
        isLoading={saving}
      />
    </div>
  )
}
