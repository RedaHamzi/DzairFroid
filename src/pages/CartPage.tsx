import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input, Select, Textarea } from '../components/ui/Input'
import { supabase } from '../lib/supabase'
import { ALGERIA_WILAYAS } from '../types'
import { optimizeImageUrl } from '../lib/cloudinary'
import toast from 'react-hot-toast'

export function CartPage() {
  const { items, removeFromCart, updateQuantity, clearCart, total, itemCount } = useCart()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [showCheckout, setShowCheckout] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    customer_name: profile?.full_name || '',
    customer_phone: profile?.phone || '',
    customer_address: profile?.address || '',
    customer_wilaya: profile?.wilaya || '',
    notes: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.customer_name.trim()) e.customer_name = 'الاسم مطلوب'
    if (!form.customer_phone.trim()) e.customer_phone = 'رقم الهاتف مطلوب'
    if (!form.customer_address.trim()) e.customer_address = 'العنوان مطلوب'
    if (!form.customer_wilaya) e.customer_wilaya = 'الولاية مطلوبة'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleOrder = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      const { data: order, error } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id || null,
          status: 'pending',
          total,
          customer_name: form.customer_name,
          customer_phone: form.customer_phone,
          customer_address: form.customer_address,
          customer_wilaya: form.customer_wilaya,
          notes: form.notes || null
        })
        .select()
        .single()

      if (error) throw error

      // Insert order items
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
        product_name: item.product.name,
        product_image: item.product.images?.[0] || null
      }))

      await supabase.from('order_items').insert(orderItems)

      clearCart()
      setShowCheckout(false)
      toast.success('تم إرسال طلبك بنجاح! سنتواصل معك قريباً 🎉', {
        duration: 5000,
        style: { direction: 'rtl' }
      })
      navigate(`/orders`)
    } catch (err) {
      toast.error('حدث خطأ، حاول مرة أخرى', { style: { direction: 'rtl' } })
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center animate-popup">
          <ShoppingBag size={80} className="mx-auto text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-700 mb-3">سلة التسوق فارغة</h2>
          <p className="text-gray-500 mb-6">أضف بعض المنتجات لتبدأ التسوق</p>
          <Link to="/shop">
            <Button size="lg">تصفح المنتجات</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">سلة التسوق ({itemCount})</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, i) => (
              <div key={item.product.id} className="bg-white rounded-2xl p-4 shadow-sm flex gap-4 animate-popup-sm" style={{ animationDelay: `${i * 0.05}s` }}>
                <Link to={`/product/${item.product.id}`} className="shrink-0">
                  <img
                    src={optimizeImageUrl(item.product.images?.[0] || '', 120, 120)}
                    alt={item.product.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-xl bg-gray-50 p-2"
                    onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.product.name)}&background=e2e8f0&color=475569&size=120` }}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.product.id}`} className="font-semibold text-gray-800 text-sm line-clamp-2 md:hover:text-blue-600 transition-colors">
                    {item.product.name}
                  </Link>
                  {item.product.brand && <p className="text-xs text-blue-600 mt-1">{item.product.brand}</p>}
                  <p className="font-bold text-blue-700 mt-2">{item.product.price.toLocaleString('ar-DZ')} دج</p>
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
                  <p className="font-bold text-blue-700">{(item.product.price * item.quantity).toLocaleString('ar-DZ')} دج</p>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24 animate-popup-sm">
              <h2 className="font-bold text-gray-800 text-lg mb-4">ملخص الطلب</h2>
              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={item.product.id} className="flex justify-between text-sm text-gray-600">
                    <span className="line-clamp-1 flex-1">{item.product.name} × {item.quantity}</span>
                    <span className="font-medium shrink-0 mr-2">{(item.product.price * item.quantity).toLocaleString('ar-DZ')} دج</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-800">الإجمالي</span>
                  <span className="font-bold text-2xl text-blue-700">{total.toLocaleString('ar-DZ')} دج</span>
                </div>
                <p className="text-xs text-green-600 mt-1">🚚 الشحن مجاني</p>
              </div>
              <Button onClick={() => setShowCheckout(true)} size="lg" className="w-full mb-3">
                إتمام الطلب
              </Button>
              <Link to="/shop" className="block text-center text-blue-600 text-sm md:hover:underline">
                متابعة التسوق
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <Modal isOpen={showCheckout} onClose={() => setShowCheckout(false)} title="إتمام الطلب" size="lg">
        <div className="p-6 space-y-4">
          <div className="bg-blue-50 rounded-xl p-4 mb-4">
            <p className="text-blue-700 font-medium text-sm">💳 الدفع عند الاستلام - بدون رسوم إضافية</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="الاسم الكامل"
              value={form.customer_name}
              onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))}
              error={errors.customer_name}
              required
              placeholder="محمد أحمد"
            />
            <Input
              label="رقم الهاتف"
              value={form.customer_phone}
              onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))}
              error={errors.customer_phone}
              required
              placeholder="0555 00 00 00"
              type="tel"
            />
          </div>
          <Input
            label="العنوان التفصيلي"
            value={form.customer_address}
            onChange={e => setForm(f => ({ ...f, customer_address: e.target.value }))}
            error={errors.customer_address}
            required
            placeholder="رقم، شارع، حي، مدينة"
          />
          <Select
            label="الولاية"
            value={form.customer_wilaya}
            onChange={e => setForm(f => ({ ...f, customer_wilaya: e.target.value }))}
            error={errors.customer_wilaya}
            required
            options={ALGERIA_WILAYAS.map(w => ({ value: w, label: w }))}
          />
          <Textarea
            label="ملاحظات (اختياري)"
            value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            rows={3}
            placeholder="أي ملاحظات إضافية..."
          />

          <div className="border-t border-gray-100 pt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold">إجمالي الطلب:</span>
              <span className="font-bold text-2xl text-blue-700">{total.toLocaleString('ar-DZ')} دج</span>
            </div>
            <Button onClick={handleOrder} loading={loading} size="lg" className="w-full">
              تأكيد الطلب 🎉
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
