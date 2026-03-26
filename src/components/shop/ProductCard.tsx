import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Eye, Heart, Star } from 'lucide-react'
import type { Product } from '../../types'
import { useCart } from '../../context/CartContext'
import { optimizeImageUrl } from '../../lib/cloudinary'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
  onQuickView?: (product: Product) => void
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart, isInCart } = useCart()
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addedAnim, setAddedAnim] = useState(false)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(product)
    setAddedAnim(true)
    setTimeout(() => setAddedAnim(false), 600)
    toast.success(`تمت إضافة ${product.name} للسلة!`, {
      icon: '🛒',
      duration: 2000,
      style: { direction: 'rtl' }
    })
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsWishlisted(!isWishlisted)
    toast.success(isWishlisted ? 'تمت إزالته من المفضلة' : 'تمت الإضافة للمفضلة!', {
      icon: isWishlisted ? '💔' : '❤️',
      duration: 1500,
      style: { direction: 'rtl' }
    })
  }

  const discount = product.original_price && product.price < product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  const imageUrl = product.images?.[0]
    ? optimizeImageUrl(product.images[0], 400, 400)
    : '/placeholder.jpg'

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300 md:hover:shadow-xl md:hover:-translate-y-1 active:scale-[0.98]">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-500"
            onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=e2e8f0&color=475569&size=400&bold=true` }}
          />

          {/* Badges */}
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            {product.is_new && (
              <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">جديد</span>
            )}
            {product.is_on_sale && discount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">-{discount}%</span>
            )}
            {product.stock === 0 && (
              <span className="bg-gray-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">نفذ</span>
            )}
          </div>

          {/* Actions overlay - desktop only */}
          <div className="hidden md:flex absolute top-2 left-2 flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={handleWishlist}
              className="w-8 h-8 bg-white rounded-full shadow flex items-center justify-center text-gray-600 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <Heart size={14} fill={isWishlisted ? 'currentColor' : 'none'} className={isWishlisted ? 'text-red-500' : ''} />
            </button>
            {onQuickView && (
              <button
                onClick={e => { e.preventDefault(); e.stopPropagation(); onQuickView(product) }}
                className="w-8 h-8 bg-white rounded-full shadow flex items-center justify-center text-gray-600 hover:text-blue-500 hover:bg-blue-50 transition-colors"
              >
                <Eye size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="mb-1">
            {product.brand && (
              <span className="text-xs text-blue-600 font-medium">{product.brand}</span>
            )}
          </div>
          <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 leading-snug mb-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Rating placeholder */}
          <div className="flex items-center gap-1 mb-3">
            {[1,2,3,4,5].map(i => (
              <Star key={i} size={12} className="text-yellow-400 fill-yellow-400" />
            ))}
            <span className="text-xs text-gray-500 mr-1">(12)</span>
          </div>

          {/* Price */}
          <div className="flex items-end justify-between">
            <div>
              <span className="font-bold text-lg text-blue-700">{product.price.toLocaleString('ar-DZ')} دج</span>
              {product.original_price && product.original_price > product.price && (
                <div className="text-xs text-gray-400 line-through">{product.original_price.toLocaleString('ar-DZ')} دج</div>
              )}
            </div>

            {/* Add to cart */}
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 active:scale-95 ${
                addedAnim ? 'animate-popup bg-green-600' :
                product.stock === 0 ? 'bg-gray-200 cursor-not-allowed' :
                isInCart(product.id) ? 'bg-green-100 text-green-700' :
                'bg-blue-600 text-white md:hover:bg-blue-700'
              }`}
            >
              <ShoppingCart size={16} className={addedAnim ? 'text-white' : ''} />
            </button>
          </div>

          {/* Stock */}
          {product.stock > 0 && product.stock < 10 && (
            <p className="text-xs text-orange-500 mt-2">⚠️ بقي {product.stock} فقط</p>
          )}
        </div>
      </div>
    </Link>
  )
}
