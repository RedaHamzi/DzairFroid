import React, { useState } from 'react'
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag,
  MessageSquare, Menu, X, LogOut, ChevronLeft, ChevronRight, BarChart3
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguageStore } from '../../store/useLanguageStore'
import { useAuthStore } from '../../store/useAuthStore'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'

const navItems = [
  { to: '/admin',            icon: <LayoutDashboard size={20} />, labelKey: 'admin.dashboard',  fallback: 'الرئيسية', exact: true },
  { to: '/admin/analytics',  icon: <BarChart3 size={20} />,       labelKey: 'admin.analytics',  fallback: 'التحليلات' },
  { to: '/admin/products',   icon: <Package size={20} />,         labelKey: 'admin.products',   fallback: 'المنتجات' },
  { to: '/admin/orders',     icon: <ShoppingCart size={20} />,    labelKey: 'admin.orders',     fallback: 'الطلبات' },
  { to: '/admin/categories', icon: <Tag size={20} />,             labelKey: 'admin.categories', fallback: 'الأقسام' },
  { to: '/admin/users',      icon: <Users size={20} />,           labelKey: 'admin.users',      fallback: 'المستخدمون' },
  { to: '/admin/contacts',   icon: <MessageSquare size={20} />,   labelKey: 'admin.messages',   fallback: 'الرسائل' },
]

export function AdminLayout() {
  const { t } = useTranslation()
  const { language } = useLanguageStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { profile, signOut } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const isActive = (to: string, exact?: boolean) => {
    if (exact) return location.pathname === to
    return location.pathname.startsWith(to)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 right-0 z-50 w-64 bg-gray-900 text-white transform transition-transform duration-300 flex flex-col
        ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0 lg:static lg:flex
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-gray-700">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">RF</span>
            </div>
            <div>
              <p className="font-bold text-white">RYLFroid</p>
              <p className="text-xs text-gray-400">{t('admin.controlPanel', 'لوحة الإدارة')}</p>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400">
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navItems.map(item => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-5 py-3 transition-colors ${
                isActive(item.to, item.exact)
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 md:hover:bg-gray-800 md:hover:text-white'
              }`}
            >
              {item.icon}
              <span className="font-medium">{t(item.labelKey, item.fallback)}</span>
              {isActive(item.to, item.exact) && (
                language === 'ar'
                  ? <ChevronRight size={16} className="mr-auto" />
                  : <ChevronLeft  size={16} className="ml-auto" />
              )}
            </Link>
          ))}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {profile?.full_name?.[0] || 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {profile?.full_name || t('admin.manager', 'المدير')}
              </p>
              <p className="text-xs text-gray-400 truncate">{profile?.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex-1 text-center text-xs text-gray-400 md:hover:text-white py-2 rounded-lg md:hover:bg-gray-800 transition-colors"
            >
              {t('admin.website', 'الموقع')}
            </Link>
            <button
              onClick={handleSignOut}
              className="flex-1 flex items-center justify-center gap-1 text-xs text-red-400 md:hover:text-white py-2 rounded-lg md:hover:bg-red-600 transition-colors"
            >
              <LogOut size={14} /> {t('nav.logout', 'خروج')}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:mr-0">
        {/* Top bar */}
        <header className="bg-white shadow-sm px-4 py-3 flex items-center gap-4 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-gray-600 md:hover:bg-gray-100"
          >
            <Menu size={22} />
          </button>
          <h1 className="font-bold text-gray-800 text-lg">
            {navItems.find(n => isActive(n.to, n.exact))
              ? t(navItems.find(n => isActive(n.to, n.exact))!.labelKey)
              : t('admin.management', 'الإدارة')}
          </h1>
          <div className="ltr:ml-auto rtl:mr-auto flex items-center gap-4">
            <LanguageSwitcher />
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
              {t('admin.roleAdmin', 'مدير')}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
