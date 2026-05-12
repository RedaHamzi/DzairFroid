import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react'
import { useCartStore } from '../store/useCartStore'
import { useAuthStore } from '../store/useAuthStore'
import { useLanguageStore } from '../store/useLanguageStore'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input, Select, Textarea } from '../components/ui/Input'
import { supabase } from '../lib/supabase'
import { ALGERIA_WILAYAS_DATA } from '../types'
import { optimizeImageUrl } from '../lib/cloudinary'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

export function CartPage() {
  const { t, i18n } = useTranslation()
  const { language } = useLanguageStore()

  const items          = useCartStore(s => s.items)
  const removeFromCart = useCartStore(s => s.removeFromCart)
  const updateQuantity = useCartStore(s => s.updateQuantity)
  const clearCart      = useCartStore(s => s.clearCart)
  const total          = useCartStore(s => s.total)
  const itemCount      = useCartStore(s => s.itemCount)

  const { user, profile } = useAuthStore()
  const navigate = useNavigate()

  const [showCheckout, setShowCheckout] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    customer_name:    profile?.full_name || '',
    customer_phone:   profile?.phone    || '',
    customer_address: profile?.address  || '',
    customer_wilaya:  profile?.wilaya   || '',
    notes: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.customer_name.trim())    e.customer_name    = t('auth.nameRequired',      'الاسم مطلوب')
    if (!form.customer_phone.trim())   e.customer_phone   = t('auth.phoneRequired',     'رقم الهاتف مطلوب')
    if (!form.customer_address.trim()) e.customer_address = t('checkout.addressRequired','العنوان مطلوب')
    if (!form.customer_wilaya)         e.customer_wilaya  = t('checkout.wilayaRequired', 'الولاية مطلوبة')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleOrder = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      // Stock validation
      const productIds = items.map(i => i.product.id)
      const { data: currentProducts, error: stockError } = await supabase
        .from('products')
        .select('id, stock, name')
        .in('id', productIds)
      if (stockError) throw stockError

      for (const item of items) {
        const p = currentProducts?.find(cp => cp.id === item.product.id)
        if (p && p.stock !== null && p.stock < item.quantity) {
          throw new Error(`نفذت الكمية للمنتج: ${p.name || item.product.name}`)
        }
      }

      const { data: order, error } = await supabase
        .from('orders')
        .insert({
          user_id:          user?.id || null,
          status:           'pending',
          total,
          customer_name:    form.customer_name,
          customer_phone:   form.customer_phone,
          customer_address: form.customer_address,
          customer_wilaya:  form.customer_wilaya,
          notes:            form.notes || null
        })
        .select()
        .single()
      if (error) throw error

      const orderItems = items.map(item => ({
        order_id:      order.id,
        product_id:    item.product.id,
        quantity:      item.quantity,
        price:         item.product.price,
        product_name:  item.product.name,
        product_image: item.product.images?.[0] || null
      }))
      await supabase.from('order_items').insert(orderItems)

      clearCart()
      setShowCheckout(false)
      toast.success(t('checkout.success'), {
        duration: 5000,
        style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' }
      })
      navigate(user ? '/orders' : '/')
    } catch (err: any) {
      toast.error(err.message || t('common.error'), {
        style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' }
      })
    } finally {
      setLoading(false)
    }
  }

  // Build bilingual wilaya options
  const wilayaOptions = [
    { value: '', label: t('checkout.selectWilaya') },
    ...ALGERIA_WILAYAS_DATA.map(w => ({
      value: w.value,
      label: language === 'fr'
        ? `${w.code.toString().padStart(2, '0')} – ${w.fr}`
        : `${w.ar} (${w.code})`
    }))
  ]

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center animate-popup">
          <ShoppingBag size={80} className="mx-auto text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-700 mb-3">{t('cart.empty')}</h2>
          <p className="text-gray-500 mb-6">{t('cart.emptyDesc')}</p>
          <Link to="/shop">
            <Button size="lg">{t('cart.startShopping')}</Button>
          </Link>
        </div>
      </div>
    )
  }

  const locale = i18n.language === 'fr' ? 'fr-FR' : 'ar-DZ'

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">{t('cart.title')} ({itemCount})</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, idx) => (
              <div
                key={item.product.id}
                className="bg-white rounded-2xl p-4 shadow-sm flex gap-4 animate-popup-sm"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <Link to={`/product/${item.product.id}`} className="shrink-0">
                  <img
                    src={optimizeImageUrl(item.product.images?.[0] || '', 120, 120)}
                    alt={item.product.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-xl bg-gray-50 p-2"
                    onError={e => {
                      (e.target as HTMLImageElement).src =
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(item.product.name)}&background=e2e8f0&color=475569&size=120`
                    }}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.product.id}`}
                    className="font-semibold text-gray-800 text-sm line-clamp-2 md:hover:text-blue-600 transition-colors"
                  >
                    {item.product.name}
                  </Link>
                  {item.product.brand && (
                    <p className="text-xs text-blue-600 mt-1">{item.product.brand}</p>
                  )}
                  <p className="font-bold text-blue-700 mt-2">
                    {item.product.price.toLocaleString(locale)} {t('common.da')}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200 rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 active:bg-gray-100"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-500 active:bg-gray-100"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-red-400 md:hover:text-red-600 p-2 active:scale-95 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="hidden sm:block text-right shrink-0">
                  <p className="font-bold text-blue-700">
                    {(item.product.price * item.quantity).toLocaleString(locale)} {t('common.da')}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24 animate-popup-sm">
              <h2 className="font-bold text-gray-800 text-lg mb-4">{t('checkout.orderSummary')}</h2>
              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={item.product.id} className="flex justify-between text-sm text-gray-600">
                    <span className="line-clamp-1 flex-1">{item.product.name} × {item.quantity}</span>
                    <span className="font-medium shrink-0 rtl:mr-2 ltr:ml-2">
                      {(item.product.price * item.quantity).toLocaleString(locale)} {t('common.da')}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-800">{t('cart.total')}</span>
                  <span className="font-bold text-2xl text-blue-700">
                    {total.toLocaleString(locale)} {t('common.da')}
                  </span>
                </div>
                <p className="text-xs text-green-600 mt-1">🚚 {t('cart.shipping')} {t('cart.free')}</p>
              </div>
              <Button
                onClick={() => {
                  if (!user) {
                    navigate('/login', { state: { from: '/cart' } })
                    return
                  }
                  setShowCheckout(true)
                }}
                size="lg"
                className="w-full mb-3"
              >
                {t('cart.checkout')}
              </Button>
              <Link to="/shop" className="block text-center text-blue-600 text-sm md:hover:underline">
                {t('cart.continue')}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <Modal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        title={t('checkout.title')}
        size="lg"
      >
        <div className="p-6 space-y-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <div className="bg-blue-50 rounded-xl p-4 mb-4">
            <p className="text-blue-700 font-medium text-sm">
              💳 {t('checkout.payOnDelivery')} — {t('checkout.deliveryTime')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('checkout.fullName')}
              value={form.customer_name}
              onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))}
              error={errors.customer_name}
              required
              placeholder={language === 'fr' ? 'Jean Dupont' : 'محمد أحمد'}
            />
            <Input
              label={t('checkout.phone')}
              value={form.customer_phone}
              onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))}
              error={errors.customer_phone}
              required
              placeholder="0555 00 00 00"
              type="tel"
            />
          </div>
          <Input
            label={t('checkout.address')}
            value={form.customer_address}
            onChange={e => setForm(f => ({ ...f, customer_address: e.target.value }))}
            error={errors.customer_address}
            required
            placeholder={language === 'fr' ? 'N°, rue, quartier, ville' : 'رقم، شارع، حي، مدينة'}
          />
          <Select
            label={t('checkout.wilaya')}
            value={form.customer_wilaya}
            onChange={e => setForm(f => ({ ...f, customer_wilaya: e.target.value }))}
            error={errors.customer_wilaya}
            required
            options={wilayaOptions}
          />
          <Textarea
            label={t('checkout.notes')}
            value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            rows={3}
            placeholder={t('checkout.notes')}
          />

          <div className="border-t border-gray-100 pt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold">{t('cart.total')}:</span>
              <span className="font-bold text-2xl text-blue-700">
                {total.toLocaleString(locale)} {t('common.da')}
              </span>
            </div>
            <Button onClick={handleOrder} loading={loading} size="lg" className="w-full">
              {t('checkout.placeOrder')} 🎉
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
