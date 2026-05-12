import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Search, Menu, X, User, ChevronDown, LogOut, Settings, Package } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/useAuthStore'
import { useCartStore } from '../../store/useCartStore'
import { useLanguageStore } from '../../store/useLanguageStore'
import { supabase } from '../../lib/supabase'
import type { Category } from '../../types'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'

export function Navbar() {
  const { t } = useTranslation()
  const { language } = useLanguageStore()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserOpen, setIsUserOpen] = useState(false)
  const [isShopOpen, setIsShopOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [isScrolled, setIsScrolled] = useState(false)

  const { user, profile, signOut, isAdmin } = useAuthStore()
  const itemCount = useCartStore(s => s.itemCount)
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
      setIsMenuOpen(false)
    }
  }

  const handleSignOut = async () => {
    setIsUserOpen(false)
    await signOut()
    navigate('/')
  }

  const getCatName = (cat: Category) => {
    if (language === 'fr') return cat.name_fr || cat.name
    return cat.name_ar || cat.name
  }

  return (
    <>
      {/* Top bar */}
      <div className="bg-blue-700 text-white text-sm py-2">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-4 text-center">
          <span className="hidden sm:block">{t('topbar.delivery')}</span>
          <span>{t('topbar.payment')}</span>
          <span className="hidden sm:block">{t('topbar.customers')}</span>
        </div>
      </div>

      {/* Main navbar */}
      <nav className={`sticky top-0 z-40 bg-white transition-shadow duration-300 ${isScrolled ? 'shadow-lg' : 'shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">RF</span>
              </div>
              <div className="hidden sm:block">
                <div className="font-bold text-lg text-blue-700 leading-tight">RYLFroid</div>
                <div className="text-xs text-gray-500">
                  {t('nav.logoDesc')}
                </div>
              </div>
            </Link>

            {/* Search – desktop */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg">
              <div className="relative w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('nav.search')}
                  className="w-full border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                  style={{ paddingInlineEnd: '2.5rem' }}
                />
                <button
                  type="submit"
                  className="absolute inset-y-0 end-3 flex items-center text-gray-400 md:hover:text-blue-600 transition-colors"
                >
                  <Search size={16} />
                </button>
              </div>
            </form>

            {/* Desktop nav links */}
            <div className="hidden lg:flex items-center gap-6">
              <Link to="/" className="text-gray-700 font-medium md:hover:text-blue-600 transition-colors">
                {t('nav.home')}
              </Link>

              {/* Categories dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsShopOpen(!isShopOpen)}
                  className="flex items-center gap-1 text-gray-700 font-medium md:hover:text-blue-600 transition-colors"
                >
                  {t('nav.categories')} <ChevronDown size={16} className={`transition-transform ${isShopOpen ? 'rotate-180' : ''}`} />
                </button>
                {isShopOpen && (
                  <div className="absolute top-full start-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-popup-sm z-50">
                    <Link
                      to="/shop"
                      className="block px-4 py-3 text-blue-600 font-semibold md:hover:bg-blue-50 transition-colors border-b border-gray-100"
                    >
                      {t('nav.allProducts')}
                    </Link>
                    {categories.map(cat => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.id}`}
                        className="block px-4 py-2.5 text-gray-700 md:hover:bg-gray-50 md:hover:text-blue-600 transition-colors text-sm"
                      >
                        {getCatName(cat)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link to="/about" className="text-gray-700 font-medium md:hover:text-blue-600 transition-colors">
                {t('nav.about')}
              </Link>
              <Link to="/contact" className="text-gray-700 font-medium md:hover:text-blue-600 transition-colors">
                {t('nav.contact')}
              </Link>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <LanguageSwitcher />

              {/* Cart */}
              <Link to="/cart" className="relative p-2 text-gray-700 md:hover:text-blue-600 transition-colors">
                <ShoppingCart size={22} />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -end-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-popup">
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
                    <div className="absolute top-full end-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-popup-sm z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-800 text-sm">
                          {profile?.full_name || (language === 'fr' ? 'Utilisateur' : 'المستخدم')}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-700 md:hover:bg-gray-50 transition-colors text-sm"
                      >
                        <User size={16} /> {t('nav.profile')}
                      </Link>
                      <Link
                        to="/orders"
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-700 md:hover:bg-gray-50 transition-colors text-sm"
                      >
                        <Package size={16} /> {t('nav.orders')}
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-3 px-4 py-2.5 text-blue-600 md:hover:bg-blue-50 transition-colors text-sm font-medium"
                        >
                          <Settings size={16} /> {t('nav.admin')}
                        </Link>
                      )}
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-3 px-4 py-2.5 text-red-600 md:hover:bg-red-50 transition-colors text-sm w-full border-t border-gray-100"
                      >
                        <LogOut size={16} /> {t('nav.logout')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium md:hover:bg-blue-700 transition-colors active:scale-95"
                >
                  <User size={16} /> {t('nav.login')}
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 text-gray-700 md:hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Menu"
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
                    placeholder={t('nav.search')}
                    className="w-full border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                    style={{ paddingInlineEnd: '2.5rem' }}
                  />
                  <button type="submit" className="absolute inset-y-0 end-3 flex items-center text-gray-400">
                    <Search size={16} />
                  </button>
                </div>
              </form>

              <Link to="/" className="block px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">
                {t('nav.home')}
              </Link>
              <Link to="/shop" className="block px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">
                {t('nav.allProducts')}
              </Link>
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.id}`}
                  className="block px-6 py-2 text-gray-600 text-sm rounded-lg active:bg-gray-100"
                >
                  {getCatName(cat)}
                </Link>
              ))}
              <Link to="/about" className="block px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">
                {t('nav.about')}
              </Link>
              <Link to="/contact" className="block px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">
                {t('nav.contact')}
              </Link>

              {user ? (
                <div className="pt-2 border-t border-gray-100 space-y-1">
                  <Link to="/profile" className="flex items-center gap-2 px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">
                    <User size={16} /> {t('nav.profile')}
                  </Link>
                  <Link to="/orders" className="flex items-center gap-2 px-3 py-2 text-gray-700 font-medium rounded-lg active:bg-gray-100">
                    <Package size={16} /> {t('nav.orders')}
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="flex items-center gap-2 px-3 py-2 text-blue-600 font-medium rounded-lg active:bg-blue-50">
                      <Settings size={16} /> {t('nav.admin')}
                    </Link>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 w-full px-3 py-2 text-red-600 font-medium rounded-lg active:bg-red-50"
                  >
                    <LogOut size={16} /> {t('nav.logout')}
                  </button>
                </div>
              ) : (
                <div className="pt-2 border-t border-gray-100">
                  <Link to="/login" className="block text-center bg-blue-600 text-white px-4 py-2.5 rounded-lg font-medium active:bg-blue-700">
                    {t('nav.login')}
                  </Link>
                </div>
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
