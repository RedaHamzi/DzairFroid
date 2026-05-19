import React, { useEffect, useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts'
import { MapPin, TrendingUp, ShoppingCart, Package, AlertTriangle, Users, XCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'
import { ALGERIA_WILAYAS_DATA } from '../../types'

// ─── Types ───────────────────────────────────────────────────────────────────

interface WilayaStats {
  wilaya: string
  wilayaFr: string
  orders: number
  revenue: number
  avgOrderValue: number
}

interface TimeSeriesPoint {
  date: string
  label: string
  revenue: number
  orders: number
}

interface TopProduct {
  name: string
  unitsSold: number
  revenue: number
}

interface CategoryRevenue {
  name: string
  revenue: number
}

interface StockRisk {
  id: string
  name: string
  stock: number
  unitsSold: number
}

// ─── Constants ───────────────────────────────────────────────────────────────

const COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
  '#14B8A6', '#E11D48'
]

// ─── Component ───────────────────────────────────────────────────────────────

export function AdminAnalytics() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | 'all'>('30d')
  const [wilayaStats, setWilayaStats] = useState<WilayaStats[]>([])
  const [timeSeries, setTimeSeries] = useState<TimeSeriesPoint[]>([])
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [categoryRevenue, setCategoryRevenue] = useState<CategoryRevenue[]>([])
  const [stockRisks, setStockRisks] = useState<StockRisk[]>([])
  const [totals, setTotals] = useState({
    revenue: 0, orders: 0, avgOrderValue: 0,
    cancelRate: 0, newCustomers: 0, returningCustomers: 0
  })

  useEffect(() => {
    fetchAnalytics()
  }, [period])

  const getDateFilter = () => {
    if (period === 'all') return null
    const now = new Date()
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90
    const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
    return from.toISOString()
  }

  const fetchAnalytics = async () => {
    setLoading(true)
    const dateFilter = getDateFilter()

    try {
      // Fetch all orders (with items) in the period
      let ordersQuery = supabase
        .from('orders')
        .select('id, status, total, customer_wilaya, created_at, user_id, order_items(product_id, quantity, price, product_name)')
        .order('created_at', { ascending: true })

      if (dateFilter) {
        ordersQuery = ordersQuery.gte('created_at', dateFilter)
      }

      const { data: orders, error: ordersError } = await ordersQuery
      if (ordersError) {
        console.error('Orders fetch error:', ordersError)
        setLoading(false)
        return
      }

      const allOrders = orders || []
      const nonCancelled = allOrders.filter(o => o.status !== 'cancelled')
      const cancelled = allOrders.filter(o => o.status === 'cancelled')

      // ── Totals ──────────────────────────────────────────────────────────
      const totalRevenue = nonCancelled.reduce((sum, o) => sum + (o.total || 0), 0)
      const totalOrders = nonCancelled.length
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
      const cancelRate = allOrders.length > 0 ? (cancelled.length / allOrders.length) * 100 : 0

      // New vs returning customers
      const userIds = allOrders.filter(o => o.user_id).map(o => o.user_id!)
      const uniqueUsers = new Set(userIds)

      setTotals({
        revenue: totalRevenue,
        orders: totalOrders,
        avgOrderValue,
        cancelRate,
        newCustomers: uniqueUsers.size,
        returningCustomers: userIds.length - uniqueUsers.size
      })

      // ── Wilaya stats ────────────────────────────────────────────────────
      const wilayaMap = new Map<string, { orders: number; revenue: number }>()
      nonCancelled.forEach(o => {
        const w = o.customer_wilaya || 'غير محدد'
        const current = wilayaMap.get(w) || { orders: 0, revenue: 0 }
        current.orders += 1
        current.revenue += o.total || 0
        wilayaMap.set(w, current)
      })

      const wilayaData: WilayaStats[] = Array.from(wilayaMap.entries())
        .map(([wilaya, data]) => {
          const match = ALGERIA_WILAYAS_DATA.find(w => w.value === wilaya || w.ar === wilaya)
          return {
            wilaya,
            wilayaFr: match?.fr || wilaya,
            orders: data.orders,
            revenue: data.revenue,
            avgOrderValue: data.orders > 0 ? data.revenue / data.orders : 0
          }
        })
        .sort((a, b) => b.orders - a.orders)

      setWilayaStats(wilayaData)

      // ── Time series ─────────────────────────────────────────────────────
      const dateMap = new Map<string, { revenue: number; orders: number }>()
      nonCancelled.forEach(o => {
        const d = new Date(o.created_at)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        const current = dateMap.get(key) || { revenue: 0, orders: 0 }
        current.revenue += o.total || 0
        current.orders += 1
        dateMap.set(key, current)
      })

      const tsData: TimeSeriesPoint[] = Array.from(dateMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, data]) => ({
          date,
          label: new Date(date).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ', { month: 'short', day: 'numeric' }),
          revenue: data.revenue,
          orders: data.orders
        }))

      setTimeSeries(tsData)

      // ── Top products ────────────────────────────────────────────────────
      const productMap = new Map<string, { name: string; unitsSold: number; revenue: number }>()
      nonCancelled.forEach(o => {
        const items = (o as any).order_items || []
        items.forEach((item: any) => {
          const key = item.product_id || item.product_name
          const current = productMap.get(key) || { name: item.product_name, unitsSold: 0, revenue: 0 }
          current.unitsSold += item.quantity
          current.revenue += item.price * item.quantity
          productMap.set(key, current)
        })
      })

      const topProds = Array.from(productMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10)
      setTopProducts(topProds)

      // ── Category revenue ────────────────────────────────────────────────
      // Fetch products with their categories to map product_id → category
      const { data: products } = await supabase
        .from('products')
        .select('id, name, name_fr, stock, category:categories(name, name_ar, name_fr)')

      const productCatMap = new Map<string, string>()
      const productStockMap = new Map<string, { name: string; stock: number }>()
      ;(products || []).forEach((p: any) => {
        const catName = language === 'fr'
          ? (p.category?.name_fr || p.category?.name || 'Sans catégorie')
          : (p.category?.name_ar || p.category?.name || 'بدون قسم')
        productCatMap.set(p.id, catName)
        productStockMap.set(p.id, { name: language === 'fr' ? (p.name_fr || p.name) : p.name, stock: p.stock })
      })

      const catRevMap = new Map<string, number>()
      nonCancelled.forEach(o => {
        const items = (o as any).order_items || []
        items.forEach((item: any) => {
          const cat = productCatMap.get(item.product_id) || (language === 'fr' ? 'Autre' : 'أخرى')
          catRevMap.set(cat, (catRevMap.get(cat) || 0) + item.price * item.quantity)
        })
      })

      const catData = Array.from(catRevMap.entries())
        .map(([name, revenue]) => ({ name, revenue }))
        .sort((a, b) => b.revenue - a.revenue)
      setCategoryRevenue(catData)

      // ── Stock risk ──────────────────────────────────────────────────────
      // Products with low stock (<=5) that are also top sellers
      const stockRiskData: StockRisk[] = []
      productMap.forEach((prodData, prodId) => {
        const stockInfo = productStockMap.get(prodId)
        if (stockInfo && stockInfo.stock <= 5) {
          stockRiskData.push({
            id: prodId,
            name: stockInfo.name,
            stock: stockInfo.stock,
            unitsSold: prodData.unitsSold
          })
        }
      })
      stockRiskData.sort((a, b) => b.unitsSold - a.unitsSold)
      setStockRisks(stockRiskData.slice(0, 10))

    } catch (err) {
      console.error('Analytics error:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (val: number) =>
    `${val.toLocaleString(language === 'fr' ? 'fr-FR' : 'ar-DZ')} ${language === 'fr' ? 'DA' : 'دج'}`

  const isRTL = language === 'ar'

  if (loading) {
    return (
      <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-white rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-white rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80 bg-white rounded-2xl animate-pulse" />
          <div className="h-80 bg-white rounded-2xl animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Period selector */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-bold text-gray-800">
          {language === 'fr' ? 'Tableau de bord analytique' : 'لوحة التحليلات'}
        </h2>
        <div className="flex gap-2">
          {([
            { value: '7d', label: language === 'fr' ? '7 jours' : '7 أيام' },
            { value: '30d', label: language === 'fr' ? '30 jours' : '30 يوم' },
            { value: '90d', label: language === 'fr' ? '90 jours' : '90 يوم' },
            { value: 'all', label: language === 'fr' ? 'Tout' : 'الكل' },
          ] as { value: typeof period; label: string }[]).map(p => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                period === p.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard
          icon={<TrendingUp size={20} />}
          label={language === 'fr' ? 'Revenu' : 'الإيرادات'}
          value={formatCurrency(totals.revenue)}
          color="bg-emerald-500"
        />
        <KPICard
          icon={<ShoppingCart size={20} />}
          label={language === 'fr' ? 'Commandes' : 'الطلبات'}
          value={totals.orders.toString()}
          color="bg-blue-500"
        />
        <KPICard
          icon={<TrendingUp size={20} />}
          label={language === 'fr' ? 'Panier moyen' : 'متوسط الطلب'}
          value={formatCurrency(Math.round(totals.avgOrderValue))}
          color="bg-purple-500"
        />
        <KPICard
          icon={<XCircle size={20} />}
          label={language === 'fr' ? 'Taux annulation' : 'نسبة الإلغاء'}
          value={`${totals.cancelRate.toFixed(1)}%`}
          color="bg-red-500"
        />
        <KPICard
          icon={<Users size={20} />}
          label={language === 'fr' ? 'Clients uniques' : 'عملاء فريدون'}
          value={totals.newCustomers.toString()}
          color="bg-cyan-500"
        />
        <KPICard
          icon={<Users size={20} />}
          label={language === 'fr' ? 'Commandes récurrentes' : 'طلبات متكررة'}
          value={totals.returningCustomers.toString()}
          color="bg-orange-500"
        />
      </div>

      {/* Revenue & Orders over time */}
      <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <TrendingUp size={18} className="text-blue-500" />
          {language === 'fr' ? 'Revenu et commandes dans le temps' : 'الإيرادات والطلبات عبر الزمن'}
        </h3>
        {timeSeries.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            {language === 'fr' ? 'Aucune donnée pour cette période' : 'لا توجد بيانات لهذه الفترة'}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timeSeries} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value: any, name: any) =>
                  name === 'revenue' ? formatCurrency(value) : value
                }
                labelFormatter={(label: any) => label}
              />
              <Legend />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="revenue"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.1}
                name={language === 'fr' ? 'Revenu (DA)' : 'الإيرادات (دج)'}
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="orders"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.1}
                name={language === 'fr' ? 'Commandes' : 'الطلبات'}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Two-column charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products by Revenue */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Package size={18} className="text-purple-500" />
            {language === 'fr' ? 'Top produits (revenu)' : 'أفضل المنتجات (إيرادات)'}
          </h3>
          {topProducts.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              {language === 'fr' ? 'Aucune donnée' : 'لا توجد بيانات'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProducts.slice(0, 8)} layout="vertical" margin={{ left: 10, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={120}
                  tick={{ fontSize: 10 }}
                />
                <Tooltip formatter={(val: any) => formatCurrency(val)} />
                <Bar dataKey="revenue" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Revenue by Category (Pie) */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-emerald-500" />
            {language === 'fr' ? 'Revenu par catégorie' : 'الإيرادات حسب القسم'}
          </h3>
          {categoryRevenue.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              {language === 'fr' ? 'Aucune donnée' : 'لا توجد بيانات'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryRevenue}
                  dataKey="revenue"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }: any) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {categoryRevenue.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => formatCurrency(val)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Orders by Wilaya */}
      <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <MapPin size={18} className="text-red-500" />
          {language === 'fr' ? 'Commandes par wilaya' : 'الطلبات حسب الولاية'}
        </h3>
        {wilayaStats.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            {language === 'fr' ? 'Aucune donnée' : 'لا توجد بيانات'}
          </div>
        ) : (
          <>
            {/* Top 15 wilaya chart */}
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={wilayaStats.slice(0, 15)} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey={language === 'fr' ? 'wilayaFr' : 'wilaya'}
                  tick={{ fontSize: 10 }}
                  angle={-35}
                  textAnchor="end"
                  height={70}
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: any, name: any) =>
                    name === 'revenue' ? formatCurrency(val) : val
                  }
                />
                <Legend />
                <Bar
                  dataKey="orders"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                  name={language === 'fr' ? 'Commandes' : 'الطلبات'}
                />
                <Bar
                  dataKey="revenue"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                  name={language === 'fr' ? 'Revenu (DA)' : 'الإيرادات (دج)'}
                />
              </BarChart>
            </ResponsiveContainer>

            {/* Full wilaya table */}
            <div className="mt-6 overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr className={`${isRTL ? 'text-right' : 'text-left'} text-gray-500`}>
                    <th className="px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">{language === 'fr' ? 'Wilaya' : 'الولاية'}</th>
                    <th className="px-3 py-2 font-medium">{language === 'fr' ? 'Commandes' : 'الطلبات'}</th>
                    <th className="px-3 py-2 font-medium">{language === 'fr' ? 'Revenu' : 'الإيرادات'}</th>
                    <th className="px-3 py-2 font-medium">{language === 'fr' ? 'Panier moyen' : 'متوسط الطلب'}</th>
                  </tr>
                </thead>
                <tbody>
                  {wilayaStats.map((w, i) => (
                    <tr key={w.wilaya} className="border-t border-gray-50 hover:bg-gray-50">
                      <td className="px-3 py-2 text-gray-400">{i + 1}</td>
                      <td className="px-3 py-2 font-medium text-gray-700">
                        {language === 'fr' ? w.wilayaFr : w.wilaya}
                      </td>
                      <td className="px-3 py-2">
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                          {w.orders}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-bold text-emerald-700">{formatCurrency(w.revenue)}</td>
                      <td className="px-3 py-2 text-gray-600">{formatCurrency(Math.round(w.avgOrderValue))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Top Products by Units Sold */}
      <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Package size={18} className="text-blue-500" />
          {language === 'fr' ? 'Top produits (unités vendues)' : 'أفضل المنتجات (وحدات مباعة)'}
        </h3>
        {topProducts.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            {language === 'fr' ? 'Aucune donnée' : 'لا توجد بيانات'}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topProducts.slice(0, 10)} layout="vertical" margin={{ left: 10, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis
                dataKey="name"
                type="category"
                width={120}
                tick={{ fontSize: 10 }}
              />
              <Tooltip />
              <Bar
                dataKey="unitsSold"
                fill="#3B82F6"
                radius={[0, 4, 4, 0]}
                name={language === 'fr' ? 'Unités vendues' : 'وحدات مباعة'}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Stock-out Risk */}
      {stockRisks.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-red-100">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle size={18} className="text-red-500" />
            {language === 'fr' ? 'Risque de rupture de stock' : 'خطر نفاد المخزون'}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {language === 'fr'
              ? 'Produits avec stock ≤ 5 qui sont aussi des best-sellers'
              : 'منتجات بمخزون ≤ 5 وهي أيضاً من الأكثر مبيعاً'}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-50">
                <tr className={`${isRTL ? 'text-right' : 'text-left'} text-red-700`}>
                  <th className="px-3 py-2 font-medium">{language === 'fr' ? 'Produit' : 'المنتج'}</th>
                  <th className="px-3 py-2 font-medium">{language === 'fr' ? 'Stock actuel' : 'المخزون الحالي'}</th>
                  <th className="px-3 py-2 font-medium">{language === 'fr' ? 'Unités vendues' : 'وحدات مباعة'}</th>
                </tr>
              </thead>
              <tbody>
                {stockRisks.map(p => (
                  <tr key={p.id} className="border-t border-red-50">
                    <td className="px-3 py-2 font-medium text-gray-700">{p.name}</td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-gray-600">{p.unitsSold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── KPI Card component ──────────────────────────────────────────────────────

function KPICard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 animate-popup-sm">
      <div className={`${color} w-9 h-9 rounded-xl flex items-center justify-center text-white mb-2`}>
        {icon}
      </div>
      <div className="text-lg font-bold text-gray-800 truncate">{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </div>
  )
}
