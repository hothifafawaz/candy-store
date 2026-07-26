import React from 'react';
import { Product } from '../types';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import { calculateDiscountRate, getEffectiveOriginalPrice } from '../utils/discountUtils';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onOpenModal: (product: Product) => void;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onOpenModal,
  isWishlisted,
  onToggleWishlist,
}) => {
  const [added, setAdded] = React.useState(false);

  const discountRate = calculateDiscountRate(product);
  const effectiveOriginalPrice = getEffectiveOriginalPrice(product);
  const displayCurrentPrice = effectiveOriginalPrice ? Math.min(product.price, effectiveOriginalPrice) : product.price;
  const displayOriginalPrice = effectiveOriginalPrice && effectiveOriginalPrice > displayCurrentPrice ? effectiveOriginalPrice : undefined;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div 
      onClick={() => onOpenModal(product)}
      className="group bg-white/60 hover:bg-white/85 backdrop-blur-md rounded-2xl sm:rounded-[28px] border border-white/60 hover:border-pink-300/80 shadow-xs hover:shadow-xl hover:shadow-pink-100/50 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer dir-rtl relative"
    >
      {/* Top Badges */}
      <div className="absolute top-2 right-2 left-2 z-10 flex items-center justify-between pointer-events-none">
        
        <div className="flex flex-col gap-0.5 items-start">
          {product.badge && (
            <span className="bg-gradient-to-r from-purple-700 via-pink-600 to-rose-600 text-white text-[9px] sm:text-[10px] font-black px-2 py-0.2 sm:px-2.5 sm:py-0.5 rounded-full shadow-xs border border-white/40 flex items-center gap-1">
              <span>{product.badge}</span> ✨
            </span>
          )}
          {discountRate !== null && (
            <span className="bg-gradient-to-r from-rose-600 to-pink-600 text-white text-[9px] sm:text-[10px] font-black px-2 py-0.2 sm:px-2.5 sm:py-0.5 rounded-full shadow-xs border border-rose-400/30 animate-pulse">
              خصم {discountRate}% 🔥
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          className={`pointer-events-auto p-1.5 sm:p-2 rounded-full backdrop-blur-md shadow-xs transition ${
            isWishlisted 
              ? 'bg-rose-50/90 text-rose-500 fill-rose-500 border border-rose-200' 
              : 'bg-white/70 hover:bg-white text-gray-400 hover:text-rose-500 border border-white/60'
          }`}
          aria-label="إضافة للمفضلة"
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>

      {/* Product Image */}
      <div className="relative w-full h-32 sm:h-40 md:h-48 bg-pink-50/30 overflow-hidden flex items-center justify-center p-1.5 sm:p-2 backdrop-blur-xs">
        <img
          src={product.image}
          alt={product.nameAr}
          className="w-full h-full object-cover rounded-xl sm:rounded-2xl group-hover:scale-108 transition-transform duration-500"
          loading="lazy"
        />
      </div>

      {/* Content Body */}
      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2">
        
        <div className="space-y-1">
          {/* Weight / Volume or Top Tag */}
          {(product.weightVolumeText || product.weightGrams || product.volumeMl || (product.tags && product.tags.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1 text-[9px] sm:text-[10px]">
              {(product.weightVolumeText || product.weightGrams || product.volumeMl) && (
                <span className="bg-pink-100/70 text-pink-900 font-bold px-1.5 py-0.2 sm:px-2 sm:py-0.5 rounded-md">
                  {product.weightVolumeText || (product.weightGrams ? `${product.weightGrams} جرام` : `${product.volumeMl} مل`)}
                </span>
              )}
              {product.tags && product.tags.slice(0, 2).map((tag, i) => (
                <span key={i} className="bg-purple-50 text-purple-700 font-semibold px-1 py-0.2 sm:px-1.5 sm:py-0.5 rounded-md border border-purple-100">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h3 className="font-bold text-[#4a2c2a] text-xs sm:text-sm line-clamp-2 leading-tight sm:leading-snug group-hover:text-pink-600 transition-colors">
            {product.nameAr}
          </h3>
        </div>

        {/* Footer Price & Add Button */}
        <div className="pt-1.5 border-t border-pink-100/50 flex items-center justify-between gap-1">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm sm:text-lg font-black text-[#4a2c2a] font-mono">
                {displayCurrentPrice}
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-gray-500">ر.س</span>
            </div>
            {displayOriginalPrice && (
              <span className="text-[10px] sm:text-xs text-gray-400 line-through font-mono block">
                {displayOriginalPrice} ر.س
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAdd}
            className={`flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
              added
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-pink-600 hover:bg-pink-700 text-white shadow-md shadow-pink-200/60'
            }`}
          >
            {added ? (
              <>
                <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="hidden xs:inline sm:inline">تمت الإضافة</span>
                <span className="xs:hidden sm:hidden">تم</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>إضافة</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
