import React, { useEffect, useState } from 'react'
import { Eye, Search } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../../types'
import type { Order } from '../../types'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Input'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label }))

export function AdminOrders() {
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

  const updateStatus = async (orderId: string, status: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId)
    if (!error) {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: status as any } : o))
      if (selectedOrder?.id === orderId) setSelectedOrder(prev => prev ? { ...prev, status: status as any } : null)
      toast.success('تم تحديث حالة الطلب', { style: { direction: 'rtl' } })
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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">الطلبات ({orders.length})</h2>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="ابحث باسم العميل أو الهاتف..."
            className="w-full border border-gray-200 rounded-xl pr-10 pl-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">جميع الحالات</option>
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-4">
            {[1,2,3,4].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500">لا توجد طلبات</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr className="text-right text-sm text-gray-500">
                  <th className="px-4 py-3 font-medium">رقم الطلب</th>
                  <th className="px-4 py-3 font-medium">العميل</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">الولاية</th>
                  <th className="px-4 py-3 font-medium">المبلغ</th>
                  <th className="px-4 py-3 font-medium">الحالة</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">التاريخ</th>
                  <th className="px-4 py-3 font-medium">إجراءات</th>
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
                    <td className="px-4 py-3 font-bold text-blue-700">{order.total.toLocaleString('ar-DZ')} دج</td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${ORDER_STATUS_COLORS[order.status]}`}
                      >
                        {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 hidden md:table-cell">
                      {new Date(order.created_at).toLocaleDateString('ar-DZ')}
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
        <Modal isOpen={true} onClose={() => setSelectedOrder(null)} title={`الطلب #${selectedOrder.id.slice(-8).toUpperCase()}`} size="lg">
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${ORDER_STATUS_COLORS[selectedOrder.status]}`}>
                {ORDER_STATUS_LABELS[selectedOrder.status]}
              </span>
              <p className="text-sm text-gray-500">{new Date(selectedOrder.created_at).toLocaleString('ar-DZ')}</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
              <p><span className="text-gray-500">الاسم:</span> <strong>{selectedOrder.customer_name}</strong></p>
              <p><span className="text-gray-500">الهاتف:</span> <strong>{selectedOrder.customer_phone}</strong></p>
              <p><span className="text-gray-500">الولاية:</span> <strong>{selectedOrder.customer_wilaya}</strong></p>
              <p><span className="text-gray-500">العنوان:</span> <strong>{selectedOrder.customer_address}</strong></p>
              {selectedOrder.notes && <p><span className="text-gray-500">ملاحظات:</span> {selectedOrder.notes}</p>}
            </div>

            <div>
              <h4 className="font-bold text-gray-700 mb-3">المنتجات</h4>
              <div className="space-y-2">
                {(selectedOrder as any).order_items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm">
                    <div>
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-xs text-gray-500">× {item.quantity} | {item.price.toLocaleString('ar-DZ')} دج/قطعة</p>
                    </div>
                    <p className="font-bold text-blue-700">{(item.price * item.quantity).toLocaleString('ar-DZ')} دج</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 flex justify-between items-center">
              <span className="font-bold">الإجمالي:</span>
              <span className="font-bold text-2xl text-blue-700">{selectedOrder.total.toLocaleString('ar-DZ')} دج</span>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">تغيير الحالة:</p>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map(s => (
                  <button
                    key={s.value}
                    onClick={() => updateStatus(selectedOrder.id, s.value)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all active:scale-95 ${
                      selectedOrder.status === s.value
                        ? ORDER_STATUS_COLORS[s.value as keyof typeof ORDER_STATUS_COLORS] + ' ring-2 ring-offset-1 ring-blue-400'
                        : 'bg-gray-100 text-gray-600 md:hover:bg-gray-200'
                    }`}
                  >
                    {s.label}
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
