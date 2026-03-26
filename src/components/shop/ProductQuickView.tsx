import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Plus, Minus, Star } from 'lucide-react'
import type { Product } from '../../types'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { useCart } from '../../context/CartContext'
import { optimizeImageUrl } from '../../lib/cloudinary'
import toast from 'react-hot-toast'

export function ProductQuickView({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addToCart } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)

  const handleAddToCart = () => {
    addToCart(product, quantity)
    toast.success('تمت إضافة المنتج للسلة!', { icon: '🛒', style: { direction: 'rtl' } })
    onClose()
  }

  return (
    <Modal isOpen={true} onClose={onClose} size="lg">
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Images */}
          <div>
            <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 mb-3">
              <img
                src={optimizeImageUrl(product.images?.[selectedImage] || '', 600, 600)}
                alt={product.name}
                className="w-full h-full object-contain p-4"
                onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=e2e8f0&color=475569&size=400` }}
              />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                      i === selectedImage ? 'border-blue-500' : 'border-gray-200'
                    }`}
                  >
                    <img src={optimizeImageUrl(img, 100, 100)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            {product.brand && (
              <p className="text-blue-600 font-semibold text-sm mb-1">{product.brand}</p>
            )}
            <h2 className="text-xl font-bold text-gray-800 mb-3">{product.name}</h2>

            <div className="flex items-center gap-1 mb-4">
              {[1,2,3,4,5].map(i => (
                <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
              ))}
              <span className="text-sm text-gray-500 mr-2">تقييمات ممتازة</span>
            </div>

            <div className="mb-4">
              <span className="text-3xl font-bold text-blue-700">{product.price.toLocaleString('ar-DZ')} دج</span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-lg text-gray-400 line-through mr-3">{product.original_price.toLocaleString('ar-DZ')} دج</span>
              )}
            </div>

            {product.description && (
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">{product.description}</p>
            )}

            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-gray-600">المخزون:</span>
              <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.stock > 0 ? `متاح (${product.stock})` : 'نفذ من المخزون'}
              </span>
            </div>

            {product.stock > 0 && (
              <div className="flex items-center gap-3 mb-6">
                <span className="text-sm text-gray-600">الكمية:</span>
                <div className="flex items-center border border-gray-200 rounded-lg">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-gray-600 md:hover:bg-gray-100 rounded-r-lg"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    className="w-9 h-9 flex items-center justify-center text-gray-600 md:hover:bg-gray-100 rounded-l-lg"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button onClick={handleAddToCart} disabled={product.stock === 0} className="flex-1">
                <ShoppingCart size={18} /> أضف للسلة
              </Button>
              <Link
                to={`/product/${product.id}`}
                onClick={onClose}
                className="flex items-center justify-center px-4 py-2.5 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold md:hover:bg-blue-50 transition-colors text-sm"
              >
                تفاصيل
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}
