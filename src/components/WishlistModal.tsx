import React from 'react';
import { Product, User } from '../types';
import { X, Heart, ShoppingBag, Trash2, ArrowLeft, Sparkles, Eye } from 'lucide-react';
import { calculateDiscountRate, getEffectiveOriginalPrice } from '../utils/discountUtils';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistIds: string[];
  products: Product[];
  currentUser?: User | null;
  onOpenAuth?: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onOpenProductModal: (product: Product) => void;
  isFullPage?: boolean;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  onClose,
  wishlistIds,
  products,
  currentUser,
  onOpenAuth,
  onToggleWishlist,
  onAddToCart,
  onOpenProductModal,
  isFullPage = false,
}) => {
  if (!isOpen && !isFullPage) return null;

  const favoriteProducts = products.filter((p) => wishlistIds.includes(p.id));

  if (isFullPage) {
    return (
      <div className="min-h-screen bg-[#fff5f7] text-[#4a2c2a] dir-rtl pb-20 animate-fadeIn font-sans">
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-30 bg-gradient-to-r from-pink-700 via-rose-600 to-pink-700 text-white shadow-xl border-b border-pink-500/80">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
                💖
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <span>المنتجات المفضلة</span>
                  <span className="bg-white/20 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">
                    {favoriteProducts.length}
                  </span>
                </h1>
                <p className="text-xs text-pink-100 font-medium">
                  {currentUser ? `قائمة المفضلة بحساب: ${currentUser.name}` : 'المنتجات المفضلة الخاصة بك متجر بيشة 🌴'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-white text-pink-700 hover:bg-pink-50 rounded-xl text-xs sm:text-sm font-black transition shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 rotate-180" />
              <span>العودة للمتجر 🛍️</span>
            </button>
          </div>
        </div>

        {/* Wishlist Page Container */}
        <div className="max-w-4xl mx-auto px-4 py-8">
          {favoriteProducts.length === 0 ? (
            <div className="bg-white/95 backdrop-blur-xl rounded-[32px] p-12 text-center shadow-xl border border-pink-100 space-y-4">
              <div className="w-20 h-20 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner border border-pink-200">
                💖
              </div>
              <h2 className="text-lg font-black text-[#4a2c2a]">قائمة المفضلة فارغة</h2>
              <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed font-medium">
                لم تقم بإضافة أي حلويات للمفضلة بعد. اضغط على أيقونة القلب ❤️ على أي منتج لحفظه هنا!
              </p>
              {!currentUser && onOpenAuth && (
                <div className="pt-2">
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="text-pink-600 hover:text-pink-700 text-xs font-extrabold hover:underline cursor-pointer bg-pink-50 px-4 py-2 rounded-xl border border-pink-200"
                  >
                    تسجيل الدخول / إنشاء حساب لحفظ المفضلة دائماً 🔑
                  </button>
                </div>
              )}
              <button
                onClick={onClose}
                className="bg-pink-600 hover:bg-pink-700 text-white text-xs sm:text-sm font-black py-3 px-8 rounded-2xl shadow-lg shadow-pink-200 transition cursor-pointer inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-pink-200" />
                <span>تصفح تشكيلة الحلويات الآن</span>
              </button>
            </div>
          ) : (
            <div className="bg-white/95 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-pink-100 space-y-6">
              <div className="flex items-center justify-between border-b border-pink-100 pb-4">
                <h3 className="font-extrabold text-base text-[#4a2c2a] flex items-center gap-2">
                  <Heart className="w-5 h-5 text-pink-600 fill-pink-600" />
                  <span>حلوياتك المفضلة المحفوظة ({favoriteProducts.length})</span>
                </h3>
                <span className="text-xs text-gray-500 font-medium hidden sm:inline">
                  تصلك مع توصيل مبرد وسريع في بيشة 🌴
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                {favoriteProducts.map((product) => (
                  <div 
                    key={product.id}
                    className="bg-slate-50 rounded-2xl p-4 border border-pink-100/80 hover:border-pink-300 transition shadow-xs flex flex-col justify-between group relative"
                  >
                    <div className="space-y-3">
                      {/* Image */}
                      <div 
                        onClick={() => {
                          onClose();
                          onOpenProductModal(product);
                        }}
                        className="w-full h-40 bg-white rounded-xl overflow-hidden border border-gray-100 cursor-pointer relative group-hover:scale-102 transition-transform"
                      >
                        <img 
                          src={product.image} 
                          alt={product.nameAr}
                          className="w-full h-full object-cover" 
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist(product.id);
                          }}
                          className="absolute top-2 left-2 p-2 bg-white/80 hover:bg-rose-50 text-rose-500 rounded-full shadow-md transition cursor-pointer"
                          title="إزالة من المفضلة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Details */}
                      <div className="space-y-1">
                        <h4 
                          onClick={() => {
                            onClose();
                            onOpenProductModal(product);
                          }}
                          className="font-extrabold text-sm text-[#4a2c2a] truncate hover:text-pink-600 cursor-pointer"
                        >
                          {product.nameAr}
                        </h4>
                        
                        {product.weightVolumeText && (
                          <span className="text-xs text-gray-500 font-medium block">
                            {product.weightVolumeText}
                          </span>
                        )}

                        {(() => {
                          const orig = getEffectiveOriginalPrice(product);
                          const currentP = orig ? Math.min(product.price, orig) : product.price;
                          const origP = orig && orig > currentP ? orig : undefined;
                          return (
                            <div className="flex items-center gap-2 pt-1">
                              <span className="text-sm font-black text-pink-600 font-mono">
                                {currentP} ر.س
                              </span>
                              {origP && (
                                <span className="text-xs text-gray-400 line-through font-mono">
                                  {origP} ر.س
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-200/60">
                      <button
                        onClick={() => {
                          onAddToCart(product);
                        }}
                        className="flex-1 bg-pink-600 hover:bg-pink-700 text-white text-xs font-extrabold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>إضافة للسلة</span>
                      </button>
                      <button
                        onClick={() => {
                          onClose();
                          onOpenProductModal(product);
                        }}
                        className="p-2 bg-white text-gray-700 hover:bg-pink-50 hover:text-pink-600 border border-gray-200 rounded-xl text-xs transition cursor-pointer"
                        title="معاينة التفاصيل"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto dir-rtl animate-fadeIn">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      ></div>

      <div className="min-h-screen px-4 text-center flex items-center justify-center p-4">
        <div className="inline-block w-full max-w-2xl bg-white rounded-3xl text-right overflow-hidden shadow-2xl transform transition-all my-8 border border-pink-100 relative z-10 text-[#4a2c2a]">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-600 via-pink-500 to-rose-600 text-white p-5 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-inner">
                <Heart className="w-5 h-5 fill-white" />
              </div>
              <div>
                <h2 className="font-black text-lg text-white flex items-center gap-2">
                  المنتجات المفضلة
                  <span className="bg-white/20 text-white text-xs px-2.5 py-0.5 rounded-full font-bold">
                    {favoriteProducts.length} منتج
                  </span>
                </h2>
                <p className="text-xs text-pink-100 font-medium mt-0.5">
                  {currentUser ? `قائمة المفضلة الخاصة بحساب: ${currentUser.name}` : 'قائمة المفضلة الخاصة بحساب الزائر'}
                </p>
              </div>
            </div>

            <button 
              onClick={onClose}
              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content Area */}
          <div className="p-5 max-h-[70vh] overflow-y-auto">
            {favoriteProducts.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-20 h-20 bg-pink-50 text-pink-500 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner border border-pink-100">
                  💖
                </div>
                <div className="space-y-1">
                  <h3 className="font-black text-lg text-[#4a2c2a]">قائمة المفضلة فارغة</h3>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto">
                    لم تقم بإضافة أي حلويات للمفضلة بعد. اضغط على أيقونة القلب ❤️ على أي منتج لحفظه هنا!
                  </p>
                </div>
                {!currentUser && onOpenAuth && (
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        onClose();
                        onOpenAuth();
                      }}
                      className="text-pink-600 hover:text-pink-700 text-xs font-extrabold hover:underline cursor-pointer bg-pink-50 px-4 py-2 rounded-xl border border-pink-200"
                    >
                      تسجيل الدخول / إنشاء حساب لحفظ المفضلة دائماً 🔑
                    </button>
                  </div>
                )}
                <button
                  onClick={onClose}
                  className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-black py-3 px-6 rounded-2xl shadow-md transition cursor-pointer inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-pink-200" />
                  <span>تصفح تشكيلة الحلويات الآن</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {favoriteProducts.map((product) => (
                  <div 
                    key={product.id}
                    className="bg-slate-50 rounded-2xl p-3 border border-pink-100/80 hover:border-pink-300 transition shadow-2xs flex gap-3 items-center group relative"
                  >
                    {/* Image */}
                    <div 
                      onClick={() => {
                        onClose();
                        onOpenProductModal(product);
                      }}
                      className="w-20 h-20 bg-white rounded-xl overflow-hidden shrink-0 border border-gray-100 cursor-pointer relative group-hover:scale-105 transition-transform"
                    >
                      <img 
                        src={product.image} 
                        alt={product.nameAr}
                        className="w-full h-full object-cover" 
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <h4 
                            onClick={() => {
                              onClose();
                              onOpenProductModal(product);
                            }}
                            className="font-extrabold text-xs text-[#4a2c2a] truncate hover:text-pink-600 cursor-pointer"
                          >
                            {product.nameAr}
                          </h4>
                          <button
                            onClick={() => onToggleWishlist(product.id)}
                            className="text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                            title="إزالة من المفضلة"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        
                        {product.weightVolumeText && (
                          <span className="text-[10px] text-gray-500 font-medium block">
                            {product.weightVolumeText}
                          </span>
                        )}

                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-black text-pink-600">
                            {product.price} ر.س
                          </span>
                          {getEffectiveOriginalPrice(product) && (
                            <span className="text-[10px] text-gray-400 line-through">
                              {getEffectiveOriginalPrice(product)} ر.س
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1.5 mt-2">
                        <button
                          onClick={() => {
                            onAddToCart(product);
                          }}
                          className="flex-1 bg-pink-600 hover:bg-pink-700 text-white text-[11px] font-extrabold py-1.5 px-2 rounded-xl transition flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>إضافة للسلة</span>
                        </button>
                        <button
                          onClick={() => {
                            onClose();
                            onOpenProductModal(product);
                          }}
                          className="p-1.5 bg-white text-gray-700 hover:bg-pink-50 hover:text-pink-600 border border-gray-200 rounded-xl text-[11px] transition cursor-pointer"
                          title="معاينة التفاصيل"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 p-4 border-t border-gray-100 flex justify-between items-center text-xs">
            <span className="text-gray-500 font-medium">
              تصلك مفضلاتك بعناية مع توصيل مبرد في بيشة 🌴
            </span>
            <button
              onClick={onClose}
              className="bg-white hover:bg-gray-100 text-gray-700 font-bold px-4 py-2 rounded-xl border border-gray-200 transition cursor-pointer"
            >
              إغلاق
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
