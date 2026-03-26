import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Search, Menu, X, User, ChevronDown, LogOut, Settings, Package } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { supabase } from '../../lib/supabase'
import type { Category } from '../../types'

import { DatabaseSetupBanner } from '../ui/DatabaseSetupBanner'

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserOpen, setIsUserOpen] = useState(false)
  const [isShopOpen, setIsShopOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [isScrolled, setIsScrolled] = useState(false)
  const { user, profile, signOut, isAdmin } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    fetchCategories()
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsMenuOpen(false)
    setIsUserOpen(false)
    setIsShopOpen(false)
  }, [location.pathname])

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*').order('name')
    if (data) setCategories(data)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <>
      <DatabaseSetupBanner />
      {/* Top bar */}
      <div className="bg-blue-700 text-white text-sm py-2">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-4 text-center">
          <span className="hidden sm:block">📦 توصيل سريع لجميع الولايات</span>
          <span>✅ الدفع عند الاستلام</span>
          <span className="hidden sm:block">⭐ أكثر من 5000 مشتري سعيد</span>
        </div>
      </div>

      {/* Main navbar */}
      <nav className={`sticky top-0 z-40 bg-white transition-shadow duration-300 ${isScrolled ? 'shadow-lg' : 'shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">DZ</span>
              </div>
              <div className="hidden sm:block">
                <div className="font-bold text-lg text-blue-700 leading-tight">DzFroid</div>
                <div className="text-xs text-gray-500">متجر التبريد والتكييف</div>
              </div>
            </Link>

            {/* Search - desktop */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg">
              <div className="relative w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن منتج..."
                  className="w-full border border-gray-200 rounded-full pr-4 pl-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                />
                <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 md:hover:text-blue-600 transition-colors">
                  <Search size={16} />
                </button>
              </div>
            </form>

            {/* Desktop nav */}
            <div className="hidden lg:flex items-center gap-6">
              <Link to="/" className="text-gray-700 font-medium md:hover:text-blue-600 transition-colors">الرئيسية</Link>

              {/* Shop dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsShopOpen(!isShopOpen)}
                  className="flex items-center gap-1 text-gray-700 font-medium md:hover:text-blue-600 transition-colors"
                >
                  أقسام المتجر <ChevronDown size={16} className={`transition-transform ${isShopOpen ? 'rotate-180' : ''}`} />
                </button>
                {isShopOpen && (
                  <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-popup-sm z-50">
                    <Link to="/shop" className="block px-4 py-3 text-blue-600 font-semibold md:hover:bg-blue-50 transition-colors border-b border-gray-100">
                      جميع المنتجات
                    </Link>
                    {categories.map(cat => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.id}`}
                        className="block px-4 py-2.5 text-gray-700 md:hover:bg-gray-50 md:hover:text-blue-600 transition-colors text-sm"
                      >
                        {cat.name_ar || cat.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link to="/about" className="text-gray-700 font-medium md:hover:text-blue-600 transition-colors">من نحن</Link>
              <Link to="/contact" className="text-gray-700 font-medium md:hover:text-blue-600 transition-colors">اتصل بنا</Link>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              {/* Cart */}
              <Link to="/cart" className="relative p-2 text-gray-700 md:hover:text-blue-600 transition-colors">
                <ShoppingCart size={22} />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -left-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-popup">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </Link>

              {/* User menu */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserOpen(!isUserOpen)}
                    className="flex items-center gap-2 p-2 rounded-full md:hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {profile?.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                    </div>
                  </button>
                  {isUserOpen && (
                    <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-popup-sm z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-800 text-sm">{profile?.full_name || 'المستخدم'}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                      <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-gray-700 md:hover:bg-gray-50 transition-colors text-sm">
                        <User size={16} /> حسابي
                      </Link>
                      <Link to="/orders" className="flex items-center gap-3 px-4 py-2.5 text-gray-700 md:hover:bg-gray-50 transition-colors text-sm">
                        <Package size={16} /> طلباتي
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-blue-600 md:hover:bg-blue-50 transition-colors text-sm font-medium">
                          <Settings size={16} /> لوحة الإدارة
                        </Link>
                      )}
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-3 px-4 py-2.5 text-red-600 md:hover:bg-red-50 transition-colors text-sm w-full border-t border-gray-100"
                      >
                        <LogOut size={16} /> تسجيل الخروج
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium md:hover:bg-blue-700 transition-colors active:scale-95"
                >
                  <User size={16} /> دخول
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 text-gray-700 md:hover:bg-gray-100 rounded-lg transition-colors"
              >
                {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white animate-slide-up">
            <div className="max-w-7xl mx-auto px-4 py-3 space-y-1">
              {/* Mobile search */}
              <form onSubmit={handleSearch} className="pb-3">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="ابحث عن منتج..."
                    className="w-full border border-gray-200 rounded-full pr-4 pl-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                  />
                  <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Search size={16} />
                  </button>
                </div>
              </form>

              <Link to="/" className="block px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">الرئيسية</Link>
              <Link to="/shop" className="block px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">جميع المنتجات</Link>
              {categories.map(cat => (
                <Link key={cat.id} to={`/shop?category=${cat.id}`} className="block px-6 py-2 text-gray-600 text-sm rounded-lg active:bg-gray-100">
                  {cat.name_ar || cat.name}
                </Link>
              ))}
              <Link to="/about" className="block px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">من نحن</Link>
              <Link to="/contact" className="block px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">اتصل بنا</Link>
              {!user && (
                <div className="pt-2 border-t border-gray-100">
                  <Link to="/login" className="block text-center bg-blue-600 text-white px-4 py-2.5 rounded-lg font-medium">
                    تسجيل الدخول
                  </Link>
                </div>
              )}
              {user && isAdmin && (
                <Link to="/admin" className="block px-3 py-2 text-blue-600 font-medium rounded-lg active:bg-blue-50">
                  لوحة الإدارة
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Overlay for dropdowns */}
      {(isShopOpen || isUserOpen) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => { setIsShopOpen(false); setIsUserOpen(false) }}
        />
      )}
    </>
  )
}
