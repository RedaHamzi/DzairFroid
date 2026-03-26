import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Plus, Minus, Star, ArrowLeft, Check, Truck, Shield } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../lib/supabase'
import type { Product } from '../types'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { ProductCard } from '../components/shop/ProductCard'
import { Button } from '../components/ui/Button'
import type { Category } from '../types'
import toast from 'react-hot-toast'

function getImageSrc(url: string | undefined | null, productName: string): string {
  if (url && (url.startsWith('http://') || url.startsWith('https://'))) return url
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(productName.slice(0, 2))}&background=dbeafe&color=1d4ed8&size=600&bold=true`
}

export function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { user } = useAuth()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    if (id) {
      setSelectedImage(0)
      setQuantity(1)
      fetchProduct()
    }
    window.scrollTo(0, 0)
  }, [id])

  const fetchProduct = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Product fetch error:', error)
      setLoading(false)
      return
    }

    if (data) {
      setProduct(data as any)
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
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    addToCart(product, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
    toast.success(
      language === 'fr'
        ? `${productName} ajouté au panier! 🛒`
        : `تمت إضافة ${productName} للسلة! 🛒`
    )
  }

  const handleBuyNow = () => {
    if (!product) return
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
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
        <h2 className="text-2xl font-bold text-gray-700 mb-4">
          {language === 'fr' ? 'Produit non trouvé' : 'المنتج غير موجود'}
        </h2>
        <Link to="/shop" className="text-blue-600">
          {language === 'fr' ? 'Retour à la boutique' : 'العودة للمتجر'}
        </Link>
      </div>
    )
  }

  const productName = language === 'fr' && product.name_fr
    ? product.name_fr
    : product.name
  const productDesc = language === 'fr' && product.description_fr
    ? product.description_fr
    : product.description
  const cat = product.category as Category | null
  const catName = language === 'fr'
    ? cat?.name_fr || cat?.name
    : cat?.name_ar || cat?.name

  const discount = product.original_price && product.price < product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  const images = product.images?.length ? product.images : []
  const mainImageSrc = getImageSrc(images[selectedImage], product.name)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
            <Link to="/" className="md:hover:text-blue-600 transition-colors">{t('nav.home')}</Link>
            <ArrowLeft size={14} />
            <Link to="/shop" className="md:hover:text-blue-600 transition-colors">{t('nav.shop')}</Link>
            {product.category && (
              <>
                <ArrowLeft size={14} />
                <Link to={`/shop?category=${product.category_id}`} className="md:hover:text-blue-600 transition-colors">
                  {catName}
                </Link>
              </>
            )}
            <ArrowLeft size={14} />
            <span className="text-gray-700 line-clamp-1 max-w-xs">{productName}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Images */}
          <div className="animate-popup-sm">
            <div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-sm mb-3 border border-gray-100">
              <img
                key={selectedImage}
                src={mainImageSrc}
                alt={productName}
                className="w-full h-full object-contain p-6 animate-popup-sm"
                onError={e => {
                  const img = e.target as HTMLImageElement
                  const fallback = getImageSrc(null, product.name)
                  if (img.src !== fallback) img.src = fallback
                }}
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all active:scale-95 ${
                      i === selectedImage ? 'border-blue-500 shadow-md' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={getImageSrc(img, product.name)}
                      alt={`${productName} ${i + 1}`}
                      className="w-full h-full object-cover"
                      onError={e => { (e.target as HTMLImageElement).src = getImageSrc(null, product.name) }}
                    />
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
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 leading-tight">{productName}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(i => <Star key={i} size={16} className="text-yellow-400 fill-yellow-400" />)}
              </div>
              <span className="text-sm text-gray-500">
                ({language === 'fr' ? '12 avis' : '12 تقييم'})
              </span>
            </div>

            {/* Price */}
            <div className="flex items-end gap-3 mb-6 p-4 bg-blue-50 rounded-xl flex-wrap">
              <span className="text-4xl font-bold text-blue-700">
                {product.price.toLocaleString()} {t('common.da')}
              </span>
              {product.original_price && product.original_price > product.price && (
                <div>
                  <span className="text-lg text-gray-400 line-through block">
                    {product.original_price.toLocaleString()} {t('common.da')}
                  </span>
                  <span className="text-sm bg-red-500 text-white px-2 py-0.5 rounded-full font-medium animate-popup">
                    -{discount}% {language === 'fr' ? 'Économisez' : 'وفّر'}
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            {productDesc && (
              <div className="mb-6">
                <h3 className="font-bold text-gray-700 mb-2">{t('product.description')}</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{productDesc}</p>
              </div>
            )}

            {/* SKU */}
            {product.sku && (
              <p className="text-xs text-gray-400 mb-4">{t('product.sku')}: {product.sku}</p>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div className={`w-3 h-3 rounded-full ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.stock > 0
                  ? `${language === 'fr' ? 'Disponible' : 'متاح'} (${product.stock} ${language === 'fr' ? 'pcs' : 'قطعة'})`
                  : t('shop.outOfStock')
                }
              </span>
            </div>

            {product.stock > 0 && (
              <>
                {/* Quantity */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-gray-700 font-medium">{t('product.quantity')}:</span>
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 active:bg-gray-200 transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                    <button
                      onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 active:bg-gray-200 transition-colors"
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
                    {added
                      ? <><Check size={20} /> {language === 'fr' ? 'Ajouté!' : 'تمت الإضافة!'}</>
                      : <><ShoppingCart size={20} /> {t('product.addToCart')}</>
                    }
                  </Button>
                  <Button onClick={handleBuyNow} variant="secondary" size="lg" className="flex-1">
                    {t('product.buyNow')}
                  </Button>
                </div>
              </>
            )}

            {/* Trust */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl text-sm">
                <Truck size={18} className="text-blue-500 shrink-0" />
                <span className="text-gray-600 text-xs">{t('home.trust.delivery')}</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl text-sm">
                <Shield size={18} className="text-green-500 shrink-0" />
                <span className="text-gray-600 text-xs">{t('home.trust.payment')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('product.relatedProducts')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
