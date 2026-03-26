import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, Eye } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../types'
import type { Order } from '../types'
import { Modal } from '../components/ui/Modal'

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    if (user) fetchOrders()
  }, [user])

  const fetchOrders = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })
    if (data) setOrders(data as any)
    setLoading(false)
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package size={64} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600 mb-4">يجب تسجيل الدخول لعرض طلباتك</p>
          <Link to="/login" className="text-blue-600 font-medium">تسجيل الدخول</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">طلباتي</h1>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
                <div className="flex justify-between mb-3">
                  <div className="h-5 bg-gray-200 rounded w-32" />
                  <div className="h-5 bg-gray-200 rounded w-20" />
                </div>
                <div className="h-4 bg-gray-200 rounded w-48" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 animate-popup">
            <Package size={80} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-bold text-gray-700 mb-2">لا توجد طلبات</h2>
            <p className="text-gray-500 mb-6">لم تقم بأي طلب بعد</p>
            <Link to="/shop" className="text-blue-600 font-medium underline">تسوق الآن</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <div key={order.id} className="bg-white rounded-2xl p-5 shadow-sm animate-popup-sm" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="font-bold text-gray-800">طلب #{order.id.slice(-8).toUpperCase()}</p>
                    <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString('ar-DZ')}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{(order as any).order_items?.length || 0} منتجات</p>
                    <p className="font-bold text-blue-700 text-lg">{order.total.toLocaleString('ar-DZ')} دج</p>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-2 text-blue-600 text-sm font-medium md:hover:underline active:opacity-70"
                  >
                    <Eye size={16} /> التفاصيل
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <Modal isOpen={true} onClose={() => setSelectedOrder(null)} title={`تفاصيل الطلب #${selectedOrder.id.slice(-8).toUpperCase()}`} size="lg">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-500">{new Date(selectedOrder.created_at).toLocaleDateString('ar-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${ORDER_STATUS_COLORS[selectedOrder.status]}`}>
                {ORDER_STATUS_LABELS[selectedOrder.status]}
              </span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2 text-sm">
              <p><span className="text-gray-500">الاسم:</span> <strong>{selectedOrder.customer_name}</strong></p>
              <p><span className="text-gray-500">الهاتف:</span> <strong>{selectedOrder.customer_phone}</strong></p>
              <p><span className="text-gray-500">العنوان:</span> <strong>{selectedOrder.customer_address}, {selectedOrder.customer_wilaya}</strong></p>
              {selectedOrder.notes && <p><span className="text-gray-500">ملاحظات:</span> {selectedOrder.notes}</p>}
            </div>

            <div className="mb-4">
              <h3 className="font-bold text-gray-700 mb-3">المنتجات</h3>
              <div className="space-y-3">
                {(selectedOrder as any).order_items?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{item.product_name}</p>
                      <p className="text-xs text-gray-500">الكمية: {item.quantity}</p>
                    </div>
                    <p className="font-bold text-blue-700 text-sm">{(item.price * item.quantity).toLocaleString('ar-DZ')} دج</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
              <span className="font-bold text-gray-800">الإجمالي:</span>
              <span className="font-bold text-2xl text-blue-700">{selectedOrder.total.toLocaleString('ar-DZ')} دج</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
