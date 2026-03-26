import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Plus, Minus, Star, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'
import type { Product } from '../../types'
import { Button } from '../ui/Button'
import { useCart } from '../../context/CartContext'
import toast from 'react-hot-toast'

function getImageSrc(url: string | undefined | null, productName: string): string {
  if (url && (url.startsWith('http://') || url.startsWith('https://'))) return url
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(productName.slice(0, 2))}&background=dbeafe&color=1d4ed8&size=600&bold=true`
}

interface ProductQuickViewProps {
  product: Product
  onClose: () => void
}

export function ProductQuickView({ product, onClose }: ProductQuickViewProps) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { addToCart } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)

  const productName = language === 'fr' && product.name_fr
    ? product.name_fr
    : product.name
  const productDesc = language === 'fr' && product.description_fr
    ? product.description_fr
    : product.description

  const handleAddToCart = () => {
    addToCart(product, quantity)
    toast.success(
      language === 'fr'
        ? `${productName} ajouté au panier! 🛒`
        : `تمت إضافة ${productName} للسلة! 🛒`
    )
    onClose()
  }

  const discount = product.original_price && product.price < product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  const images = product.images?.length ? product.images : [null]
  const mainImage = getImageSrc(images[selectedImage], product.name)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl animate-popup max-h-[90vh] flex flex-col">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 end-3 z-10 p-2 rounded-full bg-white shadow text-gray-500 md:hover:text-gray-700 transition-all active:scale-95"
        >
          <X size={18} />
        </button>

        <div className="overflow-y-auto flex-1 p-5 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Images */}
            <div>
              <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 mb-3 border border-gray-100">
                <img
                  key={selectedImage}
                  src={mainImage}
                  alt={productName}
                  className="w-full h-full object-contain p-4 animate-popup-sm"
                  onError={e => {
                    const img = e.target as HTMLImageElement
                    img.src = getImageSrc(null, product.name)
                  }}
                />
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all active:scale-95 ${
                        i === selectedImage ? 'border-blue-500' : 'border-gray-200'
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
            <div className="flex flex-col">
              {product.brand && (
                <p className="text-blue-600 font-semibold text-sm mb-1">{product.brand}</p>
              )}
              <h2 className="text-xl font-bold text-gray-800 mb-2">{productName}</h2>

              {/* Stars */}
              <div className="flex items-center gap-1 mb-3">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                ))}
                <span className="text-sm text-gray-500 ms-1">
                  {language === 'fr' ? 'Excellentes évaluations' : 'تقييمات ممتازة'}
                </span>
              </div>

              {/* Price */}
              <div className="mb-3 flex items-baseline gap-2 flex-wrap">
                <span className="text-3xl font-bold text-blue-700">
                  {product.price.toLocaleString()} {t('common.da')}
                </span>
                {product.original_price && product.original_price > product.price && (
                  <>
                    <span className="text-lg text-gray-400 line-through">
                      {product.original_price.toLocaleString()} {t('common.da')}
                    </span>
                    <span className="bg-red-100 text-red-600 text-sm px-2 py-0.5 rounded-full font-medium">
                      -{discount}%
                    </span>
                  </>
                )}
              </div>

              {productDesc && (
                <p className="text-gray-600 text-sm mb-4 leading-relaxed flex-1">{productDesc}</p>
              )}

              {/* Stock */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm text-gray-600">{t('product.inStock')}:</span>
                <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {product.stock > 0
                    ? `${language === 'fr' ? 'Disponible' : 'متاح'} (${product.stock})`
                    : t('shop.outOfStock')
                  }
                </span>
              </div>

              {/* Quantity */}
              {product.stock > 0 && (
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-sm text-gray-600">{t('product.quantity')}:</span>
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 active:bg-gray-100"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-10 text-center font-semibold text-gray-800">{quantity}</span>
                    <button
                      onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 active:bg-gray-100"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 mt-auto">
                <Button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex-1"
                >
                  <ShoppingCart size={18} /> {t('product.addToCart')}
                </Button>
                <Link
                  to={`/product/${product.id}`}
                  onClick={onClose}
                  className="flex items-center justify-center px-4 py-2.5 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold active:bg-blue-50 transition-colors text-sm"
                >
                  {language === 'fr' ? 'Détails' : 'تفاصيل'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
