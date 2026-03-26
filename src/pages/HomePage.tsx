import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Truck, Shield, Clock, Star, ArrowLeft, Flame } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product, Category } from '../types'
import { ProductCard } from '../components/shop/ProductCard'
import { ProductQuickView } from '../components/shop/ProductQuickView'

export function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [newProducts, setNewProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [heroSlide, setHeroSlide] = useState(0)

  const heroSlides = [
    {
      title: 'قطع غيار التبريد والتكييف',
      subtitle: 'جميع ولايات الجزائر',
      desc: 'أكثر من 5000 مشتري سعيد • توصيل سريع • الدفع عند الاستلام',
      bg: 'from-blue-700 to-blue-900',
      icon: '❄️',
      link: '/shop?category=clim',
      cta: 'تسوق الآن'
    },
    {
      title: 'أدوات الإصلاح المهنية',
      subtitle: 'Outillage Professionnel',
      desc: 'مجموعة واسعة من الأدوات للتقنيين المحترفين',
      bg: 'from-indigo-700 to-purple-900',
      icon: '🔧',
      link: '/shop?category=outillage',
      cta: 'اكتشف الآن'
    },
    {
      title: 'قطع غيار الثلاجات',
      subtitle: 'Réfrigérateur & Congélateur',
      desc: 'جميع قطع الغيار الأصلية لثلاجتك',
      bg: 'from-cyan-700 to-blue-900',
      icon: '🏠',
      link: '/shop',
      cta: 'تصفح المنتجات'
    }
  ]

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => setHeroSlide(s => (s + 1) % heroSlides.length), 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [catRes, featuredRes, newRes] = await Promise.all([
        supabase.from('categories').select('*').order('name').limit(12),
        supabase.from('products').select('*, category:categories(*)').eq('featured', true).order('created_at', { ascending: false }).limit(8),
        supabase.from('products').select('*, category:categories(*)').eq('is_new', true).order('created_at', { ascending: false }).limit(8)
      ])
      if (catRes.data) setCategories(catRes.data)
      if (featuredRes.data) setFeaturedProducts(featuredRes.data as any)
      if (newRes.data) setNewProducts(newRes.data as any)
    } catch (err) {
      console.error('Error fetching data:', err)
    } finally {
      setLoading(false)
    }
  }

  const slide = heroSlides[heroSlide]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className={`relative bg-gradient-to-br ${slide.bg} text-white py-16 md:py-24 overflow-hidden transition-all duration-700`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-32 h-32 bg-white rounded-full blur-2xl" />
          <div className="absolute bottom-10 left-10 w-48 h-48 bg-white rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 text-center md:text-right animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1 text-sm mb-4">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                متجر موثوق • خدمة ممتازة
              </div>
              <h1 className="text-3xl md:text-5xl font-bold mb-3 leading-tight">
                {slide.icon} {slide.title}
              </h1>
              <p className="text-xl text-blue-100 mb-2 font-medium">{slide.subtitle}</p>
              <p className="text-blue-200 mb-8 text-sm md:text-base">{slide.desc}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                <Link
                  to={slide.link}
                  className="inline-flex items-center gap-2 bg-white text-blue-700 px-6 py-3 rounded-full font-bold md:hover:bg-blue-50 transition-all active:scale-95 animate-popup shadow-lg"
                >
                  {slide.cta} <ChevronLeft size={18} />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 border-2 border-white/50 text-white px-6 py-3 rounded-full font-semibold md:hover:bg-white/10 transition-all active:scale-95"
                >
                  استعراض الكل
                </Link>
              </div>
            </div>
            {/* Slide indicators */}
            <div className="flex gap-2 md:absolute md:bottom-6 md:left-1/2 md:-translate-x-1/2">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroSlide(i)}
                  className={`rounded-full transition-all ${i === heroSlide ? 'w-8 h-3 bg-white' : 'w-3 h-3 bg-white/40'}`}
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
              { icon: <Truck size={24} />, title: 'توصيل لجميع الولايات', sub: 'خلال 48 ساعة' },
              { icon: <Shield size={24} />, title: 'ضمان الجودة', sub: 'منتجات أصلية 100%' },
              { icon: <Clock size={24} />, title: 'الدفع عند الاستلام', sub: 'بدون مخاطر' },
              { icon: <Star size={24} />, title: '+5000 مشتري سعيد', sub: 'تقييمات ممتازة' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/10">
                <div className="shrink-0 text-white/80">{item.icon}</div>
                <div>
                  <div className="font-semibold text-sm">{item.title}</div>
                  <div className="text-xs text-blue-200">{item.sub}</div>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">أقسام المتجر</h2>
            <p className="text-gray-500 text-sm mt-1">تصفح جميع فئات منتجاتنا</p>
          </div>
          <Link to="/shop" className="flex items-center gap-1 text-blue-600 font-medium text-sm md:hover:gap-2 transition-all">
            عرض الكل <ArrowLeft size={16} />
          </Link>
        </div>
        {categories.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({length: 8}).map((_, i) => (
              <div key={i} className="aspect-square bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.id}`}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-100 active:scale-[0.97] transition-all duration-300 md:hover:shadow-lg md:hover:-translate-y-1"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                {cat.image_url ? (
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="absolute inset-0 w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-500"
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
                  <p className="font-bold text-sm leading-tight">{cat.name_ar || cat.name}</p>
                  {cat.name_ar && cat.name !== cat.name_ar && (
                    <p className="text-xs text-blue-200 mt-0.5">{cat.name}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      {(featuredProducts.length > 0 || loading) && (
        <section className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                  <Flame className="text-orange-500" size={28} />
                  المنتجات المميزة
                </h2>
                <p className="text-gray-500 text-sm mt-1">أفضل منتجاتنا المختارة بعناية</p>
              </div>
              <Link to="/shop?featured=true" className="flex items-center gap-1 text-blue-600 font-medium text-sm md:hover:gap-2 transition-all">
                عرض الكل <ArrowLeft size={16} />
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
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {featuredProducts.map(p => (
                  <ProductCard key={p.id} product={p} onQuickView={setSelectedProduct} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* New Products */}
      {(newProducts.length > 0 || loading) && (
        <section className="py-12 px-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">🆕 وصل حديثاً</h2>
              <p className="text-gray-500 text-sm mt-1">أحدث المنتجات المضافة</p>
            </div>
            <Link to="/shop?new=true" className="flex items-center gap-1 text-blue-600 font-medium text-sm md:hover:gap-2 transition-all">
              عرض الكل <ArrowLeft size={16} />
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
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {newProducts.map(p => (
                <ProductCard key={p.id} product={p} onQuickView={setSelectedProduct} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Promo Banner */}
      <section className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-6 md:p-10 text-white text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
            </div>
            <div className="relative z-10">
              <p className="text-orange-100 font-medium mb-2">🔥 عروض حصرية</p>
              <h2 className="text-2xl md:text-4xl font-bold mb-3">تخفيضات تصل إلى 30%</h2>
              <p className="text-orange-100 mb-6">على جميع منتجات الأدوات والتبريد</p>
              <Link
                to="/shop?sale=true"
                className="inline-flex items-center gap-2 bg-white text-orange-600 px-6 py-3 rounded-full font-bold active:scale-95 transition-transform md:hover:shadow-lg animate-popup"
              >
                تسوق الآن <ChevronLeft size={18} />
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
  if (n.includes('frigo') || n.includes('réfrigérateur')) return '🧊'
  if (n.includes('laver') || n.includes('machine')) return '🫧'
  if (n.includes('outillage') || n.includes('outil')) return '🔧'
  if (n.includes('chauffe') || n.includes('bain')) return '🚿'
  if (n.includes('auto') || n.includes('voiture')) return '🚗'
  if (n.includes('pétrin') || n.includes('batteur')) return '🍞'
  if (n.includes('chauffage')) return '🔥'
  if (n.includes('électronique') || n.includes('carte')) return '⚡'
  return '📦'
}
