import React, { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, Search, Package, Upload, X, ChevronRight, ChevronLeft, AlertTriangle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { Product, Category } from '../../types'
import { Button } from '../../components/ui/Button'
import { Input, Textarea, Select } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { uploadToCloudinary } from '../../lib/cloudinary'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'

const EMPTY_FORM = {
  name: '', description: '', price: '', original_price: '',
  category_id: '', stock: '10', brand: '', sku: '',
  featured: false, is_new: true, is_on_sale: false, tags: ''
}

export function AdminProducts() {
  const { t, i18n } = useTranslation()
  const { language } = useLanguage()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [images, setImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string } | null>(null)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    const [prodRes, catRes] = await Promise.all([
      supabase.from('products').select('*, category:categories(*)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name')
    ])
    if (prodRes.data) setProducts(prodRes.data as any)
    if (catRes.data) setCategories(catRes.data)
    setLoading(false)
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setImages([])
    setShowModal(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      original_price: String(product.original_price || ''),
      category_id: product.category_id || '',
      stock: String(product.stock),
      brand: product.brand || '',
      sku: product.sku || '',
      featured: product.featured,
      is_new: product.is_new,
      is_on_sale: product.is_on_sale,
      tags: product.tags?.join(', ') || ''
    })
    setImages(product.images || [])
    setShowModal(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length) return
    setUploading(true)
    try {
      const urls = await Promise.all(Array.from(files).map(f => uploadToCloudinary(f, 'products')))
      setImages(prev => [...prev, ...urls])
      toast.success(t('admin.imagesUploaded', 'تم رفع الصور بنجاح!'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } catch (err) {
      toast.error(t('admin.imagesUploadFailed', 'فشل رفع الصور. تأكد من إعدادات Cloudinary'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!form.name.trim() || !form.price) {
      toast.error(t('admin.fillRequired', 'يرجى ملء الحقول المطلوبة'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
      return
    }
    setSaving(true)
    const data = {
      name: form.name.trim(),
      description: form.description || null,
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : null,
      category_id: form.category_id || null,
      stock: Number(form.stock) || 0,
      brand: form.brand || null,
      sku: form.sku || null,
      images,
      featured: form.featured,
      is_new: form.is_new,
      is_on_sale: form.is_on_sale,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
    }

    let error
    if (editing) {
      const res = await supabase.from('products').update({ ...data, updated_at: new Date().toISOString() }).eq('id', editing.id)
      error = res.error
    } else {
      const res = await supabase.from('products').insert(data)
      error = res.error
    }

    if (error) {
      toast.error(t('admin.saveError', 'حدث خطأ أثناء الحفظ: ') + error.message, { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } else {
      toast.success(editing ? t('admin.productUpdated', 'تم تحديث المنتج!') : t('admin.productAdded', 'تم إضافة المنتج!'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
      setShowModal(false)
      fetchAll()
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    setSaving(true)
    const { error } = await supabase.from('products').delete().eq('id', deleteConfirm.id)
    setSaving(false)
    if (error) {
      toast.error(t('admin.deleteFailed', 'فشل الحذف'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } else {
      toast.success(t('admin.productDeleted', 'تم حذف المنتج'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
      setDeleteConfirm(null)
      fetchAll()
    }
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-6 gap-4">
        <h2 className="text-xl font-bold text-gray-800">{t('admin.products')} ({products.length})</h2>
        <Button onClick={openCreate} className="shrink-0">
          <Plus size={18} /> {t('admin.newProduct', 'منتج جديد')}
        </Button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm mb-4">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('admin.searchProduct', 'ابحث عن منتج...')}
            className={`w-full border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${language === 'ar' ? 'pl-4 pr-10' : 'pl-10 pr-4'}`}
          />
          <Search size={16} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${language === 'ar' ? 'right-3' : 'left-3'}`} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Package size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">{t('admin.noProducts', 'لا توجد منتجات')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr className={`${language === 'ar' ? 'text-right' : 'text-left'} text-sm text-gray-500`}>
                  <th className="px-4 py-3 font-medium">{t('admin.product', 'المنتج')}</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">{t('admin.category', 'الفئة')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.priceDzd', 'السعر')}</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">{t('admin.stock', 'المخزون')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.status', 'الحالة')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.actions', 'إجراءات')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product, i) => (
                  <tr key={product.id} className="border-t border-gray-50 md:hover:bg-gray-50 transition-colors animate-popup-sm" style={{ animationDelay: `${i * 0.02}s` }}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                          {product.images?.[0] ? (
                            <img src={product.images[0]} alt="" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display='none' }} />
                          ) : <Package size={24} className="m-auto mt-3 text-gray-300" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-800 text-sm line-clamp-1">{product.name}</p>
                          {product.brand && <p className="text-xs text-blue-600">{product.brand}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">
                      {language === 'fr' 
                        ? ((product.category as any)?.name_fr || (product.category as any)?.name || '—')
                        : ((product.category as any)?.name_ar || (product.category as any)?.name || '—')}
                    </td>
                    <td className="px-4 py-3 font-bold text-blue-700 text-sm">{product.price.toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ')} {t('common.da', 'دج')}</td>
                    <td className="px-4 py-3 text-sm hidden sm:table-cell">
                      <span className={`${product.stock > 10 ? 'text-green-600' : product.stock > 0 ? 'text-yellow-600' : 'text-red-600'} font-medium`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {product.featured && <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">{t('admin.featured', 'مميز')}</span>}
                        {product.is_new && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">{t('admin.new', 'جديد')}</span>}
                        {product.is_on_sale && <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">{t('admin.sale', 'عرض')}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(product)}
                          className="p-2 text-blue-600 md:hover:bg-blue-50 rounded-lg transition-colors active:scale-95"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm({ id: product.id })}
                          className="p-2 text-red-500 md:hover:bg-red-50 rounded-lg transition-colors active:scale-95"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title={t('admin.confirmDelete', 'تأكيد الحذف')}
        message={t('admin.confirmDeleteProduct', 'هل أنت متأكد من حذف هذا المنتج؟')}
        isLoading={saving}
      />

      {/* Product Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? t('admin.editProduct', 'تعديل منتج') : t('admin.addNewProduct', 'إضافة منتج جديد')} size="xl">
        <div className="p-6 space-y-5" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input label={t('admin.productName', 'اسم المنتج')} value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
            <Input label={t('admin.brand', 'الماركة')} value={form.brand} onChange={e => setForm(f => ({...f, brand: e.target.value}))} placeholder={t('admin.brandPlaceholder', 'مثال: CROWN, EMTOP...')} />
            <Input label={t('admin.priceDzd', 'السعر (دج)')} type="number" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} required />
            <Input label={t('admin.originalPrice', 'السعر الأصلي (قبل التخفيض)')} type="number" value={form.original_price} onChange={e => setForm(f => ({...f, original_price: e.target.value}))} />
            <Select
              label={t('admin.category', 'الفئة')}
              value={form.category_id}
              onChange={e => setForm(f => ({...f, category_id: e.target.value}))}
              options={categories.map(c => ({ value: c.id, label: language === 'fr' ? (c.name_fr || c.name) : (c.name_ar || c.name) }))}
            />
            <Input label={t('admin.stock', 'المخزون')} type="number" value={form.stock} onChange={e => setForm(f => ({...f, stock: e.target.value}))} />
            <Input label={t('admin.sku', 'رمز المنتج (SKU)')} value={form.sku} onChange={e => setForm(f => ({...f, sku: e.target.value}))} />
            <Input label={t('admin.tags', 'الوسوم (مفصولة بفاصلة)')} value={form.tags} onChange={e => setForm(f => ({...f, tags: e.target.value}))} placeholder={t('admin.tagsPlaceholder', 'برد، تبريد، قطع غيار')} />
          </div>

          <Textarea label={t('admin.description', 'الوصف')} value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={3} />

          {/* Checkboxes */}
          <div className="flex flex-wrap gap-4">
            {[
              { key: 'featured', label: t('admin.featuredProduct', '⭐ منتج مميز') },
              { key: 'is_new', label: t('admin.newProductCheck', '🆕 منتج جديد') },
              { key: 'is_on_sale', label: t('admin.onSale', '🔥 في عرض') },
            ].map(cb => (
              <label key={cb.key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={(form as any)[cb.key]}
                  onChange={e => setForm(f => ({...f, [cb.key]: e.target.checked}))}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span className="text-sm font-medium text-gray-700">{cb.label}</span>
              </label>
            ))}
          </div>

          {/* Images */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('admin.images', 'الصور')}</label>
            <div className="flex flex-wrap gap-3 mb-3">
              {images.map((img, i) => (
                <div key={i} className="group relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 animate-popup-sm">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  
                  {/* Image UI improvements: Reorder and remove buttons on hover */}
                  <div className="absolute inset-x-0 bottom-0 top-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end">
                     <button
                        onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs md:hover:bg-red-600 transition-colors"
                     >
                        <X size={12} />
                     </button>
                     
                     <div className="flex justify-between w-full px-1 pb-1">
                       <button 
                         disabled={i === 0}
                         onClick={() => setImages(prev => { const next = [...prev]; [next[i], next[i-1]] = [next[i-1], next[i]]; return next; })}
                         className="p-1 text-white disabled:opacity-30 md:hover:bg-white/20 rounded"
                       >
                         <ChevronRight size={14} className="rotate-180" />
                       </button>
                       <button 
                         disabled={i === images.length - 1}
                         onClick={() => setImages(prev => { const next = [...prev]; [next[i], next[i+1]] = [next[i+1], next[i]]; return next; })}
                         className="p-1 text-white disabled:opacity-30 md:hover:bg-white/20 rounded"
                       >
                         <ChevronRight size={14} />
                       </button>
                     </div>
                  </div>
                </div>
              ))}
              <label className={`w-20 h-20 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer md:hover:border-blue-500 md:hover:bg-blue-50 transition-colors ${uploading ? 'opacity-50' : ''}`}>
                <Upload size={20} className="text-gray-400 mb-1" />
                <span className="text-xs text-gray-400">{t('admin.upload', 'رفع')}</span>
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>
            </div>
            {uploading && <p className="text-sm text-blue-600">{t('admin.uploading', 'جاري رفع الصور...')}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} loading={saving} className="flex-1">
              {editing ? t('admin.saveChanges', 'حفظ التعديلات') : t('admin.addProduct', 'إضافة المنتج')}
            </Button>
            <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">{t('admin.cancel', 'إلغاء')}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
