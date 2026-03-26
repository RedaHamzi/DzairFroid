import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Plus, Minus, Star, ArrowRight, Share2, Check, Truck, Shield } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product } from '../types'
import { useCart } from '../context/CartContext'
import { ProductCard } from '../components/shop/ProductCard'
import { Button } from '../components/ui/Button'
import { optimizeImageUrl } from '../lib/cloudinary'
import toast from 'react-hot-toast'

export function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    if (id) fetchProduct()
    window.scrollTo(0, 0)
  }, [id])

  const fetchProduct = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('id', id)
      .single()

    if (data) {
      setProduct(data as any)
      // Fetch related
      const { data: relatedData } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .eq('category_id', (data as any).category_id)
        .neq('id', data.id)
        .limit(4)
      if (relatedData) setRelated(relatedData as any)
    }
    setLoading(false)
  }

  const handleAddToCart = () => {
    if (!product) return
    addToCart(product, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
    toast.success('تمت إضافة المنتج للسلة!', { icon: '🛒', style: { direction: 'rtl' } })
  }

  const handleBuyNow = () => {
    if (!product) return
    addToCart(product, quantity)
    navigate('/cart')
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
          <div className="aspect-square bg-gray-200 rounded-2xl" />
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => <div key={i} className="h-6 bg-gray-200 rounded" />)}
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-4">المنتج غير موجود</h2>
        <Link to="/shop" className="text-blue-600 md:hover:underline">العودة للمتجر</Link>
      </div>
    )
  }

  const discount = product.original_price && product.price < product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="md:hover:text-blue-600">الرئيسية</Link>
            <ArrowRight size={14} className="rotate-180" />
            <Link to="/shop" className="md:hover:text-blue-600">المتجر</Link>
            {product.category && (
              <>
                <ArrowRight size={14} className="rotate-180" />
                <Link to={`/shop?category=${product.category_id}`} className="md:hover:text-blue-600">
                  {(product.category as any)?.name_ar || (product.category as any)?.name}
                </Link>
              </>
            )}
            <ArrowRight size={14} className="rotate-180" />
            <span className="text-gray-700 line-clamp-1">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Images */}
          <div className="animate-popup-sm">
            <div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-sm mb-3">
              <img
                src={optimizeImageUrl(product.images?.[selectedImage] || '', 600, 600)}
                alt={product.name}
                className="w-full h-full object-contain p-6"
                onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=e2e8f0&color=475569&size=600` }}
              />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all active:scale-95 ${
                      i === selectedImage ? 'border-blue-500 shadow-md' : 'border-gray-200'
                    }`}
                  >
                    <img src={optimizeImageUrl(img, 100, 100)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="animate-slide-up">
            {product.brand && (
              <p className="text-blue-600 font-semibold mb-2">{product.brand}</p>
            )}
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 leading-tight">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(i => <Star key={i} size={16} className="text-yellow-400 fill-yellow-400" />)}
              </div>
              <span className="text-sm text-gray-500">(12 تقييم)</span>
            </div>

            {/* Price */}
            <div className="flex items-end gap-3 mb-6 p-4 bg-blue-50 rounded-xl">
              <span className="text-4xl font-bold text-blue-700">{product.price.toLocaleString('ar-DZ')} دج</span>
              {product.original_price && product.original_price > product.price && (
                <div>
                  <span className="text-lg text-gray-400 line-through block">{product.original_price.toLocaleString('ar-DZ')} دج</span>
                  <span className="text-sm bg-red-500 text-white px-2 py-0.5 rounded-full font-medium">وفّر {discount}%</span>
                </div>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-2">الوصف</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{product.description}</p>
              </div>
            )}

            {/* SKU & Tags */}
            {product.sku && (
              <p className="text-xs text-gray-400 mb-4">الرمز: {product.sku}</p>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div className={`w-3 h-3 rounded-full ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.stock > 0 ? `متاح في المخزون (${product.stock} قطعة)` : 'نفذ من المخزون'}
              </span>
            </div>

            {product.stock > 0 && (
              <>
                {/* Quantity */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-gray-700 font-medium">الكمية:</span>
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 md:hover:bg-gray-100 active:bg-gray-200 transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                    <button
                      onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 md:hover:bg-gray-100 active:bg-gray-200 transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mb-6">
                  <Button
                    onClick={handleAddToCart}
                    size="lg"
                    className={`flex-1 ${added ? '!bg-green-600' : ''}`}
                  >
                    {added ? <><Check size={20} /> تمت الإضافة!</> : <><ShoppingCart size={20} /> أضف للسلة</>}
                  </Button>
                  <Button onClick={handleBuyNow} variant="secondary" size="lg" className="flex-1">
                    اشترِ الآن
                  </Button>
                </div>
              </>
            )}

            {/* Trust */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl text-sm">
                <Truck size={18} className="text-blue-500" />
                <span className="text-gray-600">توصيل لجميع الولايات</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl text-sm">
                <Shield size={18} className="text-green-500" />
                <span className="text-gray-600">الدفع عند الاستلام</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">منتجات مشابهة</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
