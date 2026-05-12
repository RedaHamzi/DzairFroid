import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, Eye } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../store/useAuthStore'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../types'
import type { Order } from '../types'
import { Modal } from '../components/ui/Modal'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'

export function OrdersPage() {
  const { t, i18n } = useTranslation()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const { user } = useAuthStore()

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

  const getOrderStatus = (status: string) => {
    switch (status) {
      case 'pending':    return t('orders.status_pending',    'في الانتظار')
      case 'confirmed':  return t('orders.status_confirmed',  'مؤكد')
      case 'processing': return t('orders.status_processing', 'قيد المعالجة')
      case 'shipped':    return t('orders.status_shipped',    'تم الشحن')
      case 'delivered':  return t('orders.status_delivered',  'تم التوصيل')
      case 'cancelled':  return t('orders.status_cancelled',  'ملغي')
      default:           return status
    }
  }

  const cancelOrder = async (orderId: string) => {
    try {
      setLoading(true)
      const { error } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', orderId)
        .eq('user_id', user!.id)
      if (error) throw error

      const msg = i18n.language === 'fr'
        ? 'Commande annulée avec succès'
        : 'تم إلغاء الطلب بنجاح'
      toast.success(t('orders.cancelSuccess', msg))
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o))
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: 'cancelled' })
      }
    } catch (err) {
      toast.error(t('common.error'))
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const locale = i18n.language === 'fr' ? 'fr-FR' : 'ar-DZ'

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package size={64} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600 mb-4">
            {t('orders.loginRequired', 'يجب تسجيل الدخول لعرض طلباتك')}
          </p>
          <Link to="/login" className="text-blue-600 font-medium">{t('nav.login')}</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">{t('orders.title')}</h1>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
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
            <h2 className="text-xl font-bold text-gray-700 mb-2">{t('orders.noOrders')}</h2>
            <p className="text-gray-500 mb-6">{t('orders.noOrdersDesc')}</p>
            <Link to="/shop" className="text-blue-600 font-medium underline">{t('orders.shopNow')}</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl p-5 shadow-sm animate-popup-sm"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="font-bold text-gray-800">
                      {t('orders.order', 'طلب')} #{order.id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleDateString(locale)}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                    {getOrderStatus(order.status)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">
                      {(order as any).order_items?.length || 0} {t('cart.items')}
                    </p>
                    <p className="font-bold text-blue-700 text-lg">
                      {order.total.toLocaleString(locale)} {t('common.da')}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-2 text-blue-600 text-sm font-medium md:hover:underline active:opacity-70"
                  >
                    <Eye size={16} /> {t('orders.details')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedOrder(null)}
          title={`${t('orders.orderDetails', 'تفاصيل الطلب')} #${selectedOrder.id.slice(-8).toUpperCase()}`}
          size="lg"
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">
                {new Date(selectedOrder.created_at).toLocaleDateString(locale, {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                })}
              </p>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${ORDER_STATUS_COLORS[selectedOrder.status]}`}>
                {getOrderStatus(selectedOrder.status)}
              </span>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2 text-sm" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
              <p><span className="text-gray-500">{t('checkout.fullName')}:</span> <strong>{selectedOrder.customer_name}</strong></p>
              <p><span className="text-gray-500">{t('checkout.phone')}:</span> <strong>{selectedOrder.customer_phone}</strong></p>
              <p>
                <span className="text-gray-500">{t('checkout.address')}:</span>{' '}
                <strong>{selectedOrder.customer_address}, {selectedOrder.customer_wilaya}</strong>
              </p>
              {selectedOrder.notes && (
                <p><span className="text-gray-500">{t('checkout.notes')}:</span> {selectedOrder.notes}</p>
              )}
            </div>

            <div className="mb-4">
              <h3 className="font-bold text-gray-700 mb-3">{t('orders.items')}</h3>
              <div className="space-y-3">
                {(selectedOrder as any).order_items?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{item.product_name}</p>
                      <p className="text-xs text-gray-500">{t('cart.quantity')}: {item.quantity}</p>
                    </div>
                    <p className="font-bold text-blue-700 text-sm">
                      {(item.price * item.quantity).toLocaleString(locale)} {t('common.da')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 flex justify-between items-center mt-4">
              <div>
                {selectedOrder.status === 'pending' && (
                  <button
                    onClick={() => cancelOrder(selectedOrder.id)}
                    className="text-red-600 text-sm font-medium px-4 py-2 border border-red-200 rounded-lg md:hover:bg-red-50 transition-colors"
                  >
                    {t('orders.cancelOrder', i18n.language === 'fr' ? 'Annuler la commande' : 'إلغاء الطلب')}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-gray-800">{t('cart.total')}:</span>
                <span className="font-bold text-2xl text-blue-700">
                  {selectedOrder.total.toLocaleString(locale)} {t('common.da')}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
