import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Eye, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'
import type { Product } from '../../types'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
  onQuickView?: (product: Product) => void
}

// Safe image URL optimizer - works with or without Cloudinary
function getImageUrl(url: string | undefined | null): string {
  if (!url) return ''
  // If it's already a full URL, return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  // If it's a Cloudinary public_id, construct URL
  if (url.includes('cloudinary.com')) return url
  return url
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { addToCart, isInCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [addedAnim, setAddedAnim] = useState(false)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (product.stock === 0) return
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    addToCart(product)
    setAddedAnim(true)
    setTimeout(() => setAddedAnim(false), 600)
    toast.success(
      language === 'fr'
        ? `${product.name} ajouté au panier!`
        : `تمت إضافة ${product.name} للسلة!`,
      { icon: '🛒', duration: 2000 }
    )
  }

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (onQuickView) onQuickView(product)
  }

  const discount = product.original_price && product.price < product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  const imageUrl = product.images?.[0] ? getImageUrl(product.images[0]) : null
  const productName = language === 'fr' && product.name_fr
    ? product.name_fr
    : product.name

  // Fallback avatar image
  const fallbackSrc = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name.slice(0, 2))}&background=dbeafe&color=1d4ed8&size=400&bold=true`

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden md:hover:shadow-xl md:hover:-translate-y-1 active:scale-[0.98] transition-all duration-200">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img
            src={imageUrl || fallbackSrc}
            alt={productName}
            className="w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-500"
            onError={e => {
              const img = e.target as HTMLImageElement
              if (img.src !== fallbackSrc) img.src = fallbackSrc
            }}
          />

          {/* Badges - top start (right in RTL, left in LTR) */}
          <div className="absolute top-2 start-2 flex flex-col gap-1">
            {product.is_new && (
              <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-medium animate-popup">
                {t('shop.new')}
              </span>
            )}
            {product.is_on_sale && discount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium animate-popup">
                -{discount}%
              </span>
            )}
            {product.featured && (
              <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                ⭐
              </span>
            )}
          </div>

          {/* Out of stock overlay */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-white text-gray-700 text-sm px-3 py-1 rounded-full font-medium">
                {t('shop.outOfStock')}
              </span>
            </div>
          )}

          {/* Quick view - desktop only */}
          {onQuickView && (
            <button
              onClick={handleQuickView}
              className="hidden md:flex absolute top-2 end-2 w-8 h-8 bg-white rounded-full shadow items-center justify-center text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity hover:text-blue-500"
            >
              <Eye size={14} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-3 md:p-4">
          {product.brand && (
            <span className="text-xs text-blue-600 font-medium">{product.brand}</span>
          )}
          <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 leading-snug mb-2 min-h-[2.5rem] mt-0.5">
            {productName}
          </h3>

          {/* Stars */}
          <div className="flex items-center gap-0.5 mb-2">
            {[1,2,3,4,5].map(i => (
              <Star key={i} size={11} className="text-yellow-400 fill-yellow-400" />
            ))}
          </div>

          {/* Price + Cart */}
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="font-bold text-base text-blue-700">
                {product.price.toLocaleString()} {t('common.da')}
              </div>
              {product.original_price && product.original_price > product.price && (
                <div className="text-xs text-gray-400 line-through">
                  {product.original_price.toLocaleString()} {t('common.da')}
                </div>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`shrink-0 flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 active:scale-95 ${
                addedAnim
                  ? 'animate-popup bg-green-600 text-white'
                  : product.stock === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : isInCart(product.id)
                  ? 'bg-green-100 text-green-700'
                  : 'bg-blue-600 text-white md:hover:bg-blue-700'
              }`}
              aria-label={t('shop.addToCart')}
            >
              <ShoppingCart size={15} />
            </button>
          </div>

          {product.stock > 0 && product.stock < 10 && (
            <p className="text-xs text-orange-500 mt-1.5">
              ⚠️ {language === 'fr' ? `Plus que ${product.stock}` : `بقي ${product.stock} فقط`}
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}
