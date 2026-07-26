import React, { useState } from 'react';
import { Product } from '../types';
import { X, ShoppingBag, Heart, Check } from 'lucide-react';
import { calculateDiscountRate, getEffectiveOriginalPrice } from '../utils/discountUtils';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const discountRate = calculateDiscountRate(product);
  const effectiveOriginalPrice = getEffectiveOriginalPrice(product);
  const displayCurrentPrice = effectiveOriginalPrice ? Math.min(product.price, effectiveOriginalPrice) : product.price;
  const displayOriginalPrice = effectiveOriginalPrice && effectiveOriginalPrice > displayCurrentPrice ? effectiveOriginalPrice : undefined;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md dir-rtl animate-fadeIn">
      <div 
        className="bg-white/80 backdrop-blur-2xl rounded-[32px] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative border border-white/60 text-[#4a2c2a]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-20 bg-white/60 hover:bg-white text-[#4a2c2a] p-2 rounded-full transition cursor-pointer border border-white/60 shadow-xs"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid md:grid-cols-2 gap-6 p-6">
          
          {/* Image Column */}
          <div className="space-y-3">
            <div className="relative bg-pink-50/30 rounded-2xl overflow-hidden border border-white/60 h-64 md:h-72 flex items-center justify-center backdrop-blur-xs">
              <img
                src={product.image}
                alt={product.nameAr}
                className="w-full h-full object-cover rounded-2xl"
              />
            </div>
          </div>

          {/* Details Column */}
          <div className="flex flex-col justify-between space-y-4">
            
            <div className="space-y-3">
              <h2 className="text-xl font-black text-[#4a2c2a] leading-snug">
                {product.nameAr}
              </h2>

              {/* Price & Weight/Volume */}
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-black text-pink-600 font-mono">
                  {displayCurrentPrice * quantity} ر.س
                </span>
                {displayOriginalPrice && (
                  <span className="text-sm text-gray-400 line-through font-mono">
                    {displayOriginalPrice * quantity} ر.س
                  </span>
                )}
                {discountRate !== null && (
                  <span className="bg-gradient-to-r from-rose-600 to-pink-600 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-xs border border-rose-400/30">
                    خصم {discountRate}% 🔥
                  </span>
                )}
                {product.badge && (
                  <span className="bg-gradient-to-r from-purple-700 via-pink-600 to-rose-600 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-xs border border-purple-400/30">
                    {product.badge} ✨
                  </span>
                )}
                {(product.weightVolumeText || product.weightGrams || product.volumeMl) && (
                  <span className="text-xs text-pink-950 font-bold bg-pink-100/80 px-2.5 py-1 rounded-lg border border-pink-200">
                    الوزن/الحجم: {product.weightVolumeText || (product.weightGrams ? `${product.weightGrams} جرام` : `${product.volumeMl} مل`)}
                  </span>
                )}
              </div>

              {/* Manager Badges & Feature Tags */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {product.isBestSeller && (
                  <span className="bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-xs">
                    الأكثر شعبية 🔥
                  </span>
                )}
                {product.isNew && (
                  <span className="bg-indigo-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-xs">
                    جديد ✨
                  </span>
                )}
                {product.tags && product.tags.map((tag, i) => (
                  <span key={i} className="bg-purple-50 text-purple-800 text-xs font-bold px-2.5 py-1 rounded-full border border-purple-200">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Description */}
              <p className="text-xs text-[#4a2c2a]/90 leading-relaxed bg-white/60 p-3 rounded-2xl border border-white/60 font-medium">
                {product.descriptionAr}
              </p>
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-3 pt-3 border-t border-white/50">
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#4a2c2a]">الكمية المطلوبة:</span>
                <div className="flex items-center border border-white/80 rounded-xl overflow-hidden bg-white/60">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-[#4a2c2a] hover:bg-white font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 font-bold text-sm text-[#4a2c2a] font-mono">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1.5 text-[#4a2c2a] hover:bg-white font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAdd}
                  className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-extrabold transition-all shadow-lg cursor-pointer ${
                    added
                      ? 'bg-emerald-600 text-white'
                      : 'bg-pink-600 hover:bg-pink-700 text-white shadow-pink-200/60'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>تمت الإضافة بنجاح!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      <span>إضافة للسلة ({product.price * quantity} ر.س)</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => onToggleWishlist(product.id)}
                  className={`p-3.5 rounded-2xl border transition cursor-pointer backdrop-blur-md ${
                    isWishlisted 
                      ? 'bg-rose-50 border-rose-200 text-rose-500' 
                      : 'bg-white/60 border-white/60 text-[#4a2c2a] hover:bg-white'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
