import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Truck, Shield, Clock, Star, ArrowLeft, Flame } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../lib/supabase'
import type { Product, Category } from '../types'
import { ProductCard } from '../components/shop/ProductCard'
import { ProductQuickView } from '../components/shop/ProductQuickView'

export function HomePage() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [newProducts, setNewProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [heroSlide, setHeroSlide] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const heroSlides = [
    {
      titleKey: 'home.hero.slide1Title',
      subKey: 'home.hero.slide1Sub',
      descKey: 'home.hero.slide1Desc',
      bg: 'from-blue-700 to-blue-900',
      icon: '❄️',
      link: '/shop',
      ctaKey: 'home.hero.slide1Cta'
    },
    {
      titleKey: 'home.hero.slide2Title',
      subKey: 'home.hero.slide2Sub',
      descKey: 'home.hero.slide2Desc',
      bg: 'from-indigo-700 to-purple-900',
      icon: '🔧',
      link: '/shop',
      ctaKey: 'home.hero.slide2Cta'
    },
    {
      titleKey: 'home.hero.slide3Title',
      subKey: 'home.hero.slide3Sub',
      descKey: 'home.hero.slide3Desc',
      bg: 'from-cyan-700 to-blue-900',
      icon: '🏠',
      link: '/shop',
      ctaKey: 'home.hero.slide3Cta'
    }
  ]

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => setHeroSlide(s => (s + 1) % heroSlides.length), 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [catRes, featuredRes, newRes] = await Promise.all([
        supabase.from('categories').select('*').order('name').limit(12),
        supabase.from('products').select('*, category:categories(*)').eq('featured', true).order('created_at', { ascending: false }).limit(8),
        supabase.from('products').select('*, category:categories(*)').eq('is_new', true).order('created_at', { ascending: false }).limit(8)
      ])

      if (catRes.error) console.error('Categories error:', catRes.error)
      if (featuredRes.error) console.error('Featured products error:', featuredRes.error)
      if (newRes.error) console.error('New products error:', newRes.error)

      if (catRes.data) setCategories(catRes.data)
      if (featuredRes.data) setFeaturedProducts(featuredRes.data as any)
      if (newRes.data) setNewProducts(newRes.data as any)

      if (catRes.error && featuredRes.error) {
        setError('database')
      }
    } catch (err) {
      console.error('Error fetching data:', err)
      setError('network')
    } finally {
      setLoading(false)
    }
  }

  const slide = heroSlides[heroSlide]

  const getCatName = (cat: Category) => {
    if (language === 'fr') return cat.name_fr || cat.name
    return cat.name_ar || cat.name
  }

  return (
    <div className="min-h-screen">
      {/* Database setup notice */}
      {error === 'database' && !loading && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-center text-sm text-amber-800" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          ⚠️ {t('home.dbSetup', language === 'fr'
            ? 'Base de données non configurée. Exécutez le schéma SQL dans Supabase.'
            : 'قاعدة البيانات غير مهيأة. قم بتشغيل مخطط SQL في Supabase.'
          )}
          {' '}<Link to="/setup" className="font-semibold underline">{t('home.setupInstructions', language === 'fr' ? 'Instructions' : 'التعليمات')}</Link>
        </div>
      )}

      {/* Hero Section */}
      <section className={`relative bg-gradient-to-br ${slide.bg} text-white py-16 md:py-24 overflow-hidden transition-all duration-700`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-32 h-32 bg-white rounded-full blur-2xl" />
          <div className="absolute bottom-10 left-10 w-48 h-48 bg-white rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center gap-8 text-center">
            <div className="max-w-2xl animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1 text-sm mb-4">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                {t('home.hero.badge')}
              </div>
              <h1 className="text-3xl md:text-5xl font-bold mb-3 leading-tight">
                {slide.icon} {t(slide.titleKey)}
              </h1>
              <p className="text-xl text-blue-100 mb-2 font-medium">{t(slide.subKey)}</p>
              <p className="text-blue-200 mb-8 text-sm md:text-base">{t(slide.descKey)}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to={slide.link}
                  className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 px-6 py-3 rounded-full font-bold transition-all active:scale-95 animate-popup shadow-lg"
                >
                  {t(slide.ctaKey)} <ChevronLeft size={18} />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 border-2 border-white/50 text-white px-6 py-3 rounded-full font-semibold active:scale-95"
                >
                  {t('home.hero.viewAll')}
                </Link>
              </div>
            </div>
            {/* Slide indicators */}
            <div className="flex gap-2">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroSlide(i)}
                  className={`rounded-full transition-all ${i === heroSlide ? 'w-8 h-3 bg-white' : 'w-3 h-3 bg-white/40'}`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-blue-600 text-white py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: <Truck size={24} />, titleKey: 'home.trust.delivery', subKey: 'home.trust.deliverySub' },
              { icon: <Shield size={24} />, titleKey: 'home.trust.quality', subKey: 'home.trust.qualitySub' },
              { icon: <Clock size={24} />, titleKey: 'home.trust.payment', subKey: 'home.trust.paymentSub' },
              { icon: <Star size={24} />, titleKey: 'home.trust.customers', subKey: 'home.trust.customersSub' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/10">
                <div className="shrink-0 text-white/80">{item.icon}</div>
                <div>
                  <div className="font-semibold text-sm">{t(item.titleKey)}</div>
                  <div className="text-xs text-blue-200">{t(item.subKey)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">{t('home.categories.title')}</h2>
            <p className="text-gray-500 text-sm mt-1">{t('home.categories.subtitle')}</p>
          </div>
          <Link to="/shop" className="flex items-center gap-1 text-blue-600 font-medium text-sm transition-all">
            {t('home.categories.viewAll')} <ArrowLeft size={16} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({length: 8}).map((_, i) => (
              <div key={i} className="aspect-square bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-3">📦</div>
            <p>{t('home.noCategories', language === 'fr' ? 'Aucune catégorie disponible' : 'لا توجد أقسام متاحة')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.id}`}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-100 active:scale-[0.97] transition-transform duration-150"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                {cat.image_url ? (
                  <img
                    src={cat.image_url}
                    alt={getCatName(cat)}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl">
                      {getCategoryEmoji(cat.name)}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-3 text-white">
                  <p className="font-bold text-sm leading-tight">{getCatName(cat)}</p>
                  {language === 'ar' && cat.name && cat.name_ar && cat.name !== cat.name_ar && (
                    <p className="text-xs text-blue-200 mt-0.5">{cat.name}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Flame className="text-orange-500" size={28} />
                {t('home.featured.title')}
              </h2>
              <p className="text-gray-500 text-sm mt-1">{t('home.featured.subtitle')}</p>
            </div>
            <Link to="/shop?featured=true" className="flex items-center gap-1 text-blue-600 font-medium text-sm transition-all">
              {t('home.featured.viewAll')} <ArrowLeft size={16} />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({length: 8}).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-5xl mb-3">🔥</div>
              <p>{t('home.noFeatured', language === 'fr' ? 'Aucun produit vedette pour le moment' : 'لا توجد منتجات مميزة حالياً')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {featuredProducts.map(p => (
                <ProductCard key={p.id} product={p} onQuickView={setSelectedProduct} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Products */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">🆕 {t('home.newProducts.title')}</h2>
            <p className="text-gray-500 text-sm mt-1">{t('home.newProducts.subtitle')}</p>
          </div>
          <Link to="/shop?new=true" className="flex items-center gap-1 text-blue-600 font-medium text-sm transition-all">
            {t('home.newProducts.viewAll')} <ArrowLeft size={16} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({length: 8}).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : newProducts.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-3">🆕</div>
            <p>{t('home.noNew', language === 'fr' ? 'Aucun nouveau produit pour le moment' : 'لا توجد منتجات جديدة حالياً')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {newProducts.map(p => (
              <ProductCard key={p.id} product={p} onQuickView={setSelectedProduct} />
            ))}
          </div>
        )}
      </section>

      {/* Promo Banner */}
      <section className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-6 md:p-10 text-white text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
            </div>
            <div className="relative z-10">
              <p className="text-orange-100 font-medium mb-2">🔥 {t('home.promo.badge')}</p>
              <h2 className="text-2xl md:text-4xl font-bold mb-3">{t('home.promo.title')}</h2>
              <p className="text-orange-100 mb-6">{t('home.promo.subtitle')}</p>
              <Link
                to="/shop?sale=true"
                className="inline-flex items-center gap-2 bg-white text-orange-600 px-6 py-3 rounded-full font-bold active:scale-95 transition-transform animate-popup"
              >
                {t('home.promo.cta')} <ChevronLeft size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      {selectedProduct && (
        <ProductQuickView
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  )
}

function getCategoryEmoji(name: string): string {
  const n = name.toLowerCase()
  if (n.includes('clim') || n.includes('climatisation')) return '❄️'
  if (n.includes('frigo') || n.includes('réfrigérateur') || n.includes('refrigerateur')) return '🧊'
  if (n.includes('laver') || n.includes('machine')) return '🫧'
  if (n.includes('outillage') || n.includes('outil')) return '🔧'
  if (n.includes('chauffe') || n.includes('bain')) return '🚿'
  if (n.includes('auto') || n.includes('voiture')) return '🚗'
  if (n.includes('pétrin') || n.includes('petrin') || n.includes('batteur')) return '🍞'
  if (n.includes('chauffage')) return '🔥'
  if (n.includes('conti')) return '🔩'
  return '📦'
}
