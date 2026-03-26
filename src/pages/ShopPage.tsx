import React, { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product, Category } from '../types'
import { ProductCard } from '../components/shop/ProductCard'
import { ProductQuickView } from '../components/shop/ProductQuickView'

export function ShopPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState('newest')
  const [searchParams, setSearchParams] = useSearchParams()

  const categoryId = searchParams.get('category')
  const searchQuery = searchParams.get('search')
  const isFeatured = searchParams.get('featured') === 'true'
  const isNew = searchParams.get('new') === 'true'
  const isSale = searchParams.get('sale') === 'true'

  useEffect(() => {
    supabase.from('categories').select('*').order('name').then(({ data }) => {
      if (data) setCategories(data)
    })
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [categoryId, searchQuery, isFeatured, isNew, isSale, sortBy])

  const fetchProducts = async () => {
    setLoading(true)
    let query = supabase.from('products').select('*, category:categories(*)')

    if (categoryId) query = query.eq('category_id', categoryId)
    if (isFeatured) query = query.eq('featured', true)
    if (isNew) query = query.eq('is_new', true)
    if (isSale) query = query.eq('is_on_sale', true)
    if (searchQuery) query = query.ilike('name', `%${searchQuery}%`)

    switch (sortBy) {
      case 'price_asc': query = query.order('price', { ascending: true }); break
      case 'price_desc': query = query.order('price', { ascending: false }); break
      case 'newest': query = query.order('created_at', { ascending: false }); break
      case 'name': query = query.order('name'); break
    }

    const { data } = await query
    if (data) setProducts(data as any)
    setLoading(false)
  }

  const clearFilter = (key: string) => {
    const p = new URLSearchParams(searchParams)
    p.delete(key)
    setSearchParams(p)
  }

  const activeFiltersCount = [categoryId, searchQuery, isFeatured, isNew, isSale].filter(Boolean).length
  const selectedCategory = categories.find(c => c.id === categoryId)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {searchQuery ? `نتائج: "${searchQuery}"` :
                 selectedCategory ? (selectedCategory.name_ar || selectedCategory.name) :
                 isFeatured ? 'المنتجات المميزة' :
                 isNew ? 'منتجات جديدة' :
                 isSale ? 'عروض وتخفيضات' :
                 'جميع المنتجات'}
              </h1>
              <p className="text-gray-500 text-sm">{products.length} منتج</p>
            </div>

            <div className="flex items-center gap-3">
              {/* Sort */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 pr-3 pl-8"
                >
                  <option value="newest">الأحدث</option>
                  <option value="price_asc">السعر: الأقل</option>
                  <option value="price_desc">السعر: الأعلى</option>
                  <option value="name">الاسم</option>
                </select>
              </div>

              {/* Filter toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all active:scale-95 ${
                  showFilters ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-200'
                }`}
              >
                <SlidersHorizontal size={16} />
                <span className="hidden sm:inline">فلترة</span>
                {activeFiltersCount > 0 && (
                  <span className="bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Active filters */}
          {activeFiltersCount > 0 && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {categoryId && selectedCategory && (
                <span className="flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                  {selectedCategory.name_ar || selectedCategory.name}
                  <button onClick={() => clearFilter('category')}><X size={14} /></button>
                </span>
              )}
              {searchQuery && (
                <span className="flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                  بحث: {searchQuery}
                  <button onClick={() => clearFilter('search')}><X size={14} /></button>
                </span>
              )}
              {isFeatured && (
                <span className="flex items-center gap-1 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm">
                  مميز <button onClick={() => clearFilter('featured')}><X size={14} /></button>
                </span>
              )}
              {isNew && (
                <span className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                  جديد <button onClick={() => clearFilter('new')}><X size={14} /></button>
                </span>
              )}
              {isSale && (
                <span className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                  عروض <button onClick={() => clearFilter('sale')}><X size={14} /></button>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar filters */}
          {showFilters && (
            <div className="hidden md:block w-64 shrink-0">
              <div className="bg-white rounded-2xl shadow-sm p-5 animate-slide-up sticky top-36">
                <h3 className="font-bold text-gray-800 mb-4">الأقسام</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => { const p = new URLSearchParams(searchParams); p.delete('category'); setSearchParams(p) }}
                    className={`w-full text-right px-3 py-2 rounded-lg text-sm transition-colors ${!categoryId ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 md:hover:bg-gray-50'}`}
                  >
                    جميع المنتجات
                  </button>
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => { const p = new URLSearchParams(searchParams); p.set('category', cat.id); setSearchParams(p) }}
                      className={`w-full text-right px-3 py-2 rounded-lg text-sm transition-colors ${categoryId === cat.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 md:hover:bg-gray-50'}`}
                    >
                      {cat.name_ar || cat.name}
                    </button>
                  ))}
                </div>

                <div className="border-t border-gray-100 mt-4 pt-4">
                  <h3 className="font-bold text-gray-800 mb-3">فلترة خاصة</h3>
                  <div className="space-y-2">
                    {[
                      { key: 'featured', label: '⭐ مميز', val: 'true' },
                      { key: 'new', label: '🆕 جديد', val: 'true' },
                      { key: 'sale', label: '🔥 عروض', val: 'true' },
                    ].map(f => (
                      <button
                        key={f.key}
                        onClick={() => {
                          const p = new URLSearchParams(searchParams)
                          if (searchParams.get(f.key) === f.val) p.delete(f.key)
                          else p.set(f.key, f.val)
                          setSearchParams(p)
                        }}
                        className={`w-full text-right px-3 py-2 rounded-lg text-sm transition-colors ${
                          searchParams.get(f.key) === f.val ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 md:hover:bg-gray-50'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Products grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({length: 12}).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
                    <div className="aspect-square bg-gray-200" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-8 bg-gray-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📦</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">لا توجد منتجات</h3>
                <p className="text-gray-500">جرب تغيير معايير البحث</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p, i) => (
                  <div key={p.id} className="animate-popup-sm" style={{ animationDelay: `${i * 0.03}s` }}>
                    <ProductCard product={p} onQuickView={setSelectedProduct} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedProduct && (
        <ProductQuickView product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  )
}
