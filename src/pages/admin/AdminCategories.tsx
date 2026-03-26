import React, { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, Tag, Upload, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Category } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { uploadToCloudinary } from '../../lib/cloudinary'
import toast from 'react-hot-toast'

const EMPTY_FORM = { name: '', name_ar: '', slug: '', description: '', image_url: '' }

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => { fetchCategories() }, [])

  const fetchCategories = async () => {
    setLoading(true)
    const { data } = await supabase.from('categories').select('*').order('name')
    if (data) setCategories(data)
    setLoading(false)
  }

  const generateSlug = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setShowModal(true)
  }

  const openEdit = (cat: Category) => {
    setEditing(cat)
    setForm({ name: cat.name, name_ar: cat.name_ar || '', slug: cat.slug, description: cat.description || '', image_url: cat.image_url || '' })
    setShowModal(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadToCloudinary(file, 'categories')
      setForm(f => ({ ...f, image_url: url }))
      toast.success('تم رفع الصورة!', { style: { direction: 'rtl' } })
    } catch {
      toast.error('فشل رفع الصورة', { style: { direction: 'rtl' } })
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error('اسم الفئة مطلوب', { style: { direction: 'rtl' } })
      return
    }
    setSaving(true)
    const data = {
      name: form.name,
      name_ar: form.name_ar || null,
      slug: form.slug || generateSlug(form.name),
      description: form.description || null,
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

    if (error) toast.error('حدث خطأ: ' + error.message, { style: { direction: 'rtl' } })
    else {
      toast.success(editing ? 'تم التحديث!' : 'تم الإضافة!', { style: { direction: 'rtl' } })
      setShowModal(false)
      fetchCategories()
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الفئة؟')) return
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) toast.error('فشل الحذف', { style: { direction: 'rtl' } })
    else { toast.success('تم الحذف', { style: { direction: 'rtl' } }); fetchCategories() }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">الأقسام ({categories.length})</h2>
        <Button onClick={openCreate}><Plus size={18} /> قسم جديد</Button>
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
              {cat.name_ar && <p className="text-xs text-gray-400">{cat.name}</p>}
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(cat)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-sm text-blue-600 border border-blue-200 rounded-lg active:scale-95 transition-all">
                  <Edit size={14} /> تعديل
                </button>
                <button onClick={() => handleDelete(cat.id)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-sm text-red-500 border border-red-200 rounded-lg active:scale-95 transition-all">
                  <Trash2 size={14} /> حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'تعديل قسم' : 'قسم جديد'}>
        <div className="p-6 space-y-4">
          <Input label="الاسم (بالفرنسية/إنجليزية)" value={form.name} onChange={e => { setForm(f => ({...f, name: e.target.value, slug: generateSlug(e.target.value)})) }} required />
          <Input label="الاسم بالعربية" value={form.name_ar} onChange={e => setForm(f => ({...f, name_ar: e.target.value}))} />
          <Input label="الرابط (slug)" value={form.slug} onChange={e => setForm(f => ({...f, slug: e.target.value}))} />
          <Textarea label="الوصف" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={2} />

          {/* Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">صورة الفئة</label>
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
                <span className="text-sm text-gray-500">رفع صورة</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>
            )}
          </div>

          <div className="flex gap-3">
            <Button onClick={handleSave} loading={saving} className="flex-1">{editing ? 'حفظ' : 'إضافة'}</Button>
            <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">إلغاء</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
