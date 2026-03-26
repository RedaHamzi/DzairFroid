import React, { useEffect, useState } from 'react'
import { Package, ShoppingCart, Users, MessageSquare, TrendingUp, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../../types'
import type { Order } from '../../types'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'

export function AdminDashboard() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, messages: 0, revenue: 0 })
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    const [products, orders, users, messages, revenue] = await Promise.all([
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('contacts').select('id', { count: 'exact', head: true }).eq('status', 'unread'),
      supabase.from('orders').select('total').neq('status', 'cancelled'),
    ])

    const totalRevenue = (revenue.data || []).reduce((sum: number, o: any) => sum + (o.total || 0), 0)

    setStats({
      products: products.count || 0,
      orders: orders.count || 0,
      users: users.count || 0,
      messages: messages.count || 0,
      revenue: totalRevenue
    })

    const { data: recent } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(6)
    if (recent) setRecentOrders(recent as any)
    setLoading(false)
  }

  const statCards = [
    { label: t('admin.products'), value: stats.products, icon: <Package size={22} />, color: 'bg-blue-500', link: '/admin/products' },
    { label: t('admin.orders'), value: stats.orders, icon: <ShoppingCart size={22} />, color: 'bg-green-500', link: '/admin/orders' },
    { label: t('admin.users'), value: stats.users, icon: <Users size={22} />, color: 'bg-purple-500', link: '/admin/users' },
    { label: t('admin.newMessages'), value: stats.messages, icon: <MessageSquare size={22} />, color: 'bg-orange-500', link: '/admin/contacts' },
    { label: t('admin.revenueDzd'), value: stats.revenue.toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ'), icon: <TrendingUp size={22} />, color: 'bg-emerald-500', link: '/admin/orders' },
  ]

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">{t('admin.welcomeAdmin')} 👋</h2>
        <p className="text-gray-500 text-sm mt-1">{t('admin.adminSummary')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {statCards.map((card, i) => (
          <Link
            key={i}
            to={card.link}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 md:hover:shadow-md md:hover:-translate-y-0.5 transition-all animate-popup-sm active:scale-[0.98]"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className={`${card.color} w-10 h-10 rounded-xl flex items-center justify-center text-white mb-3`}>
              {card.icon}
            </div>
            <div className="text-2xl font-bold text-gray-800">{loading ? '...' : card.value}</div>
            <div className="text-sm text-gray-500 mt-1">{card.label}</div>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Clock size={18} className="text-blue-500" /> {t('admin.recentOrders')}
          </h3>
          <Link to="/admin/orders" className="text-blue-600 text-sm md:hover:underline">{t('common.viewAll')}</Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <ShoppingCart size={40} className="mx-auto mb-2 text-gray-300" />
            {t('admin.noOrdersYet')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`${language === 'ar' ? 'text-right' : 'text-left'} text-sm text-gray-500 border-b border-gray-100`}>
                  <th className="pb-3 font-medium">{t('admin.orderNumber')}</th>
                  <th className="pb-3 font-medium">{t('admin.customer')}</th>
                  <th className="pb-3 font-medium">{t('admin.amount')}</th>
                  <th className="pb-3 font-medium">{t('admin.status')}</th>
                  <th className="pb-3 font-medium">{t('admin.date')}</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id} className="border-b border-gray-50 text-sm">
                    <td className="py-3 font-mono text-xs text-gray-500">#{order.id.slice(-8).toUpperCase()}</td>
                    <td className="py-3 font-medium text-gray-700">{order.customer_name}</td>
                    <td className="py-3 font-bold text-blue-700">{order.total.toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ')} {t('common.da')}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                        {t(`order.status.${order.status}`, (ORDER_STATUS_LABELS as any)[order.status]) as string}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500 text-xs">{new Date(order.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
