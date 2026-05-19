import React, { useEffect, useState } from 'react'
import { Eye, Search } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../../types'
import type { Order } from '../../types'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Input'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'

export function AdminOrders() {
  const { t, i18n } = useTranslation()
  const { language } = useLanguage()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => { fetchOrders() }, [])

  const fetchOrders = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
    if (data) setOrders(data as any)
    setLoading(false)
  }

  const updateStatus = async (orderId: string, newStatus: string) => {
    // Find the order and its current status
    const order = orders.find(o => o.id === orderId)
    if (!order) return

    const oldStatus = order.status
    // If status didn't change, do nothing
    if (oldStatus === newStatus) return

    // Get order items for stock adjustment
    const orderItems: any[] = (order as any).order_items || []

    // ── Stock adjustment logic ──────────────────────────────────────────
    // Statuses that are considered "stock-consuming" (stock was deducted):
    //   confirmed, processing, shipped, delivered
    // Statuses that are "stock-neutral" (stock NOT deducted):
    //   pending, cancelled
    const stockConsuming = ['confirmed', 'processing', 'shipped', 'delivered']
    const wasConsuming = stockConsuming.includes(oldStatus)
    const willBeConsuming = stockConsuming.includes(newStatus)

    // Case 1: Moving FROM non-consuming TO consuming → DECREASE stock
    // Case 2: Moving FROM consuming TO non-consuming → INCREASE (restore) stock
    // Case 3: Both consuming or both non-consuming → no stock change
    let stockAdjustment: 'decrease' | 'increase' | 'none' = 'none'
    if (!wasConsuming && willBeConsuming) {
      stockAdjustment = 'decrease'
    } else if (wasConsuming && !willBeConsuming) {
      stockAdjustment = 'increase'
    }

    // Perform stock adjustment if needed
    if (stockAdjustment !== 'none' && orderItems.length > 0) {
      for (const item of orderItems) {
        if (!item.product_id) continue
        // Fetch current stock
        const { data: product, error: fetchErr } = await supabase
          .from('products')
          .select('stock')
          .eq('id', item.product_id)
          .single()

        if (fetchErr || !product) {
          console.warn(`Could not fetch product ${item.product_id} for stock update`)
          continue
        }

        const newStock = stockAdjustment === 'decrease'
          ? Math.max(0, product.stock - item.quantity)
          : product.stock + item.quantity

        const { error: stockErr } = await supabase
          .from('products')
          .update({ stock: newStock, updated_at: new Date().toISOString() })
          .eq('id', item.product_id)

        if (stockErr) {
          console.warn(`Failed to update stock for product ${item.product_id}:`, stockErr.message)
        }
      }
    }

    // Update the order status
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId)

    if (!error) {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o))
      if (selectedOrder?.id === orderId) setSelectedOrder(prev => prev ? { ...prev, status: newStatus as any } : null)
      toast.success(t('admin.orderStatusUpdated', 'تم تحديث حالة الطلب'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } else {
      toast.error(t('common.error', 'حدث خطأ'))
    }
  }

  const filtered = orders.filter(o => {
    const matchSearch = !search ||
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_phone.includes(search) ||
      o.id.includes(search)
    const matchStatus = !filterStatus || o.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">{t('admin.orders')} ({orders.length})</h2>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('admin.searchOrders', 'ابحث باسم العميل أو الهاتف...')}
            className={`w-full border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${language === 'ar' ? 'pl-4 pr-10' : 'pl-10 pr-4'}`}
          />
          <Search size={16} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${language === 'ar' ? 'right-3' : 'left-3'}`} />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">{t('admin.allStatuses', 'جميع الحالات')}</option>
          {Object.keys(ORDER_STATUS_COLORS).map(status => (
            <option key={status} value={status}>{t(`order.status.${status}`, (ORDER_STATUS_LABELS as any)[status]) as string}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500">{t('admin.noOrders', 'لا توجد طلبات')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr className={`${language === 'ar' ? 'text-right' : 'text-left'} text-sm text-gray-500`}>
                  <th className="px-4 py-3 font-medium">{t('admin.orderNumber', 'رقم الطلب')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.customer', 'العميل')}</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">{t('admin.wilaya', 'الولاية')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.amount', 'المبلغ')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.status', 'الحالة')}</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">{t('admin.date', 'التاريخ')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.actions', 'إجراءات')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order, i) => (
                  <tr key={order.id} className="border-t border-gray-50 md:hover:bg-gray-50 animate-popup-sm" style={{ animationDelay: `${i * 0.02}s` }}>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">#{order.id.slice(-8).toUpperCase()}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-700 text-sm">{order.customer_name}</p>
                      <p className="text-xs text-gray-400">{order.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">{order.customer_wilaya}</td>
                    <td className="px-4 py-3 font-bold text-blue-700">{order.total.toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ')} {t('common.da', 'دج')}</td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${ORDER_STATUS_COLORS[order.status]}`}
                      >
                        {Object.keys(ORDER_STATUS_COLORS).map(status => (
                          <option key={status} value={status}>{t(`order.status.${status}`, (ORDER_STATUS_LABELS as any)[status]) as string}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 hidden md:table-cell">
                      {new Date(order.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ')}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-blue-600 md:hover:bg-blue-50 rounded-lg active:scale-95 transition-all"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <Modal isOpen={true} onClose={() => setSelectedOrder(null)} title={`${t('admin.orderHash', 'الطلب #')}${selectedOrder.id.slice(-8).toUpperCase()}`} size="lg">
          <div className="p-6 space-y-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="flex items-center justify-between">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${ORDER_STATUS_COLORS[selectedOrder.status]}`}>
                {t(`order.status.${selectedOrder.status}`, (ORDER_STATUS_LABELS as any)[selectedOrder.status]) as string}
              </span>
              <p className="text-sm text-gray-500">{new Date(selectedOrder.created_at).toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ')}</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
              <p><span className="text-gray-500">{t('admin.nameLabel', 'الاسم:')}</span> <strong>{selectedOrder.customer_name}</strong></p>
              <p><span className="text-gray-500">{t('admin.phoneLabel', 'الهاتف:')}</span> <strong>{selectedOrder.customer_phone}</strong></p>
              <p><span className="text-gray-500">{t('admin.wilayaLabel', 'الولاية:')}</span> <strong>{selectedOrder.customer_wilaya}</strong></p>
              <p><span className="text-gray-500">{t('admin.addressLabel', 'العنوان:')}</span> <strong>{selectedOrder.customer_address}</strong></p>
              {selectedOrder.notes && <p><span className="text-gray-500">{t('admin.notesLabel', 'ملاحظات:')}</span> {selectedOrder.notes}</p>}
            </div>

            <div>
              <h4 className="font-bold text-gray-700 mb-3">{t('admin.products', 'المنتجات')}</h4>
              <div className="space-y-2">
                {(selectedOrder as any).order_items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm">
                    <div>
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-xs text-gray-500">× {item.quantity} | {item.price.toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ')} {t('common.da')}/{t('cart.item', 'قطعة')}</p>
                    </div>
                    <p className="font-bold text-blue-700">{(item.price * item.quantity).toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ')} {t('common.da')}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 flex justify-between items-center">
              <span className="font-bold">{t('cart.total', 'الإجمالي')}:</span>
              <span className="font-bold text-2xl text-blue-700">{selectedOrder.total.toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ')} {t('common.da')}</span>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">{t('admin.changeStatus', 'تغيير الحالة:')}</p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(ORDER_STATUS_COLORS).map(s => (
                  <button
                    key={s}
                    onClick={() => updateStatus(selectedOrder.id, s)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all active:scale-95 ${
                      selectedOrder.status === s
                        ? ORDER_STATUS_COLORS[s as keyof typeof ORDER_STATUS_COLORS] + ' ring-2 ring-offset-1 ring-blue-400'
                        : 'bg-gray-100 text-gray-600 md:hover:bg-gray-200'
                    }`}
                  >
                    {t(`order.status.${s}`, (ORDER_STATUS_LABELS as any)[s]) as string}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
