import React, { useState } from 'react';
import { CartItem, PromoCode } from '../types';
import { X, Trash2, Plus, Minus, ArrowLeft, Truck, Tag, ShieldCheck, ShoppingBag, Sparkles, Check } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';
import { getEffectiveOriginalPrice, calculateDiscountRate } from '../utils/discountUtils';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  promos?: PromoCode[];
  freeShippingThreshold?: number;
  deliveryFee?: number;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onProceedToCheckout: (appliedDiscount: number) => void;
  isFullPage?: boolean;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  promos = [],
  freeShippingThreshold = 200,
  deliveryFee = 25,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  isFullPage = false,
}) => {
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; type: 'percentage' | 'fixed'; value: number } | null>(null);
  const [promoError, setPromoError] = useState('');

  // Confirmation States
  const [itemToDelete, setItemToDelete] = useState<CartItem | null>(null);
  const [isConfirmingClearCart, setIsConfirmingClearCart] = useState(false);

  const FREE_SHIPPING_THRESHOLD = freeShippingThreshold;
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Check if current applied promo is still valid and active in promos list
  const activePromoObj = appliedPromo
    ? promos.find((p) => p.code.toUpperCase() === appliedPromo.code.toUpperCase() && p.isActive)
    : null;

  let discountAmount = 0;
  if (activePromoObj) {
    const pType = activePromoObj.type || 'percentage';
    const pValue = activePromoObj.discountValue ?? (activePromoObj as any).discountPercent ?? 0;
    if (pType === 'percentage') {
      discountAmount = (subtotal * pValue) / 100;
    } else {
      discountAmount = Math.min(subtotal, pValue);
    }
  }

  const total = Math.max(0, subtotal - discountAmount);
  
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyPromo = () => {
    setPromoError('');
    const inputCode = promoCode.trim().toUpperCase();

    if (!inputCode) {
      setPromoError('الرجاء أدخال كود الخصم أولاً');
      return;
    }

    const matchedPromo = promos.find((p) => p.code.toUpperCase() === inputCode);

    if (!matchedPromo) {
      setPromoError('كود الخصم غير صحيح أو غير موجود');
      setAppliedPromo(null);
      return;
    }

    if (!matchedPromo.isActive) {
      setPromoError('عذراً، هذا الكوبون غير مفعّل حالياً من قبل إدارة المتجر');
      setAppliedPromo(null);
      return;
    }

    const pType = matchedPromo.type || 'percentage';
    const pValue = matchedPromo.discountValue ?? (matchedPromo as any).discountPercent ?? 0;

    setAppliedPromo({
      code: matchedPromo.code,
      type: pType,
      value: pValue,
    });
    setPromoError('');
  };

  if (!isOpen && !isFullPage) return null;

  if (isFullPage) {
    return (
      <div className="min-h-screen bg-[#fff5f7] text-[#4a2c2a] dir-rtl pb-20 animate-fadeIn font-sans">
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-30 bg-gradient-to-r from-pink-700 via-rose-600 to-pink-700 text-white shadow-xl border-b border-pink-500/80">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
                🛒
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-black text-white">
                  سلة المشتريات ({cartItems.reduce((a, b) => a + b.quantity, 0)})
                </h1>
                <p className="text-xs text-pink-100 font-medium">متجر كاندي وورلد بمدينة بيشة 🌴</p>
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

        {/* Main Cart Page Container */}
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          {/* Free Shipping Progress */}
          <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-pink-200/80 space-y-2 text-xs shadow-xs">
            <div className="flex items-center justify-between font-bold text-[#4a2c2a]">
              <span className="flex items-center gap-1.5 text-sm">
                <Truck className="w-4 h-4 text-pink-600" />
                <span>الشحن والتوصيل المباشر ببيشة:</span>
              </span>
              {amountToFreeShipping === 0 ? (
                <span className="text-emerald-700 font-extrabold text-sm">تهانينا! حصلت على التوصيل المجاني ببيشة 🌴</span>
              ) : (
                <span className="text-pink-600 font-bold">أضف {amountToFreeShipping} ر.س للتوصيل المجاني ببيشة</span>
              )}
            </div>

            <div className="w-full bg-pink-100 h-2.5 rounded-full overflow-hidden border border-pink-200/50">
              <div 
                className="bg-gradient-to-r from-pink-500 to-rose-600 h-full rounded-full transition-all duration-300 shadow-xs"
                style={{ width: `${freeShippingProgress}%` }}
              ></div>
            </div>
          </div>

          {cartItems.length === 0 ? (
            <div className="bg-white/95 backdrop-blur-xl rounded-[32px] p-12 text-center shadow-xl border border-pink-100 space-y-4">
              <div className="w-20 h-20 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto text-3xl border border-pink-200">
                🍬
              </div>
              <h2 className="text-lg font-black text-[#4a2c2a]">سلة المشتريات فارغة حالياً</h2>
              <p className="text-xs text-[#4a2c2a]/70 max-w-sm mx-auto font-medium leading-relaxed">
                تصفح تشكيلة الحلويات السويدية الفاخرة وصناديق المفاجآت وأضف نكهاتك المفضلة!
              </p>
              <button
                onClick={onClose}
                className="bg-pink-600 text-white text-xs sm:text-sm font-black py-3 px-8 rounded-2xl shadow-lg shadow-pink-200 hover:bg-pink-700 transition cursor-pointer"
              >
                تصفح واستكشف الحلويات 🍭
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Items List */}
              <div className="lg:col-span-2 bg-white/95 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-pink-100 space-y-4">
                <div className="flex items-center justify-between border-b border-pink-100 pb-3">
                  <h3 className="font-extrabold text-base text-[#4a2c2a] flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-pink-600" />
                    <span>المنتجات المختارة في السلة</span>
                  </h3>
                  {cartItems.length > 0 && (
                    <button
                      onClick={() => setIsConfirmingClearCart(true)}
                      className="text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 font-bold px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 border border-rose-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>تفريغ السلة</span>
                    </button>
                  )}
                </div>

                <div className="divide-y divide-pink-100/60 space-y-2">
                  {cartItems.map((item) => (
                    <div key={item.id} className="pt-2 pb-1 flex gap-3 items-center">
                      <img 
                        src={item.product.image} 
                        alt={item.product.nameAr} 
                        className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-xl border border-pink-100 shrink-0 shadow-2xs"
                      />

                      <div className="flex-1 space-y-0.5">
                        <h4 className="text-xs sm:text-sm font-extrabold text-[#4a2c2a] line-clamp-1">
                          {item.product.nameAr}
                        </h4>

                        {item.isPickAndMix && (
                          <span className="inline-block bg-amber-500/20 text-amber-900 text-[9px] font-bold px-1.5 py-0.2 rounded border border-amber-300/50">
                            صندوق Pick & Mix
                          </span>
                        )}

                        <div className="flex flex-wrap items-center justify-between pt-1 gap-1.5">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm font-black text-pink-600 font-mono">
                              {item.product.price * item.quantity} ر.س
                            </span>
                            {(() => {
                              const orig = getEffectiveOriginalPrice(item.product);
                              if (orig && orig > item.product.price) {
                                const rate = calculateDiscountRate(item.product);
                                return (
                                  <>
                                    <span className="text-[11px] text-gray-400 line-through font-mono">
                                      {orig * item.quantity} ر.س
                                    </span>
                                    {rate && (
                                      <span className="bg-rose-100 text-rose-700 text-[9px] font-extrabold px-1 py-0.2 rounded-full border border-rose-200">
                                        خصم {rate}% 🔥
                                      </span>
                                    )}
                                  </>
                                );
                              }
                              return null;
                            })()}
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center border border-pink-200 rounded-lg bg-pink-50/50 p-0.5 scale-90 sm:scale-100 origin-right">
                            <button
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              className="w-5 h-5 flex items-center justify-center text-[#4a2c2a] hover:bg-white rounded font-bold transition cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 font-mono text-xs font-black text-[#4a2c2a]">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              className="w-5 h-5 flex items-center justify-center text-[#4a2c2a] hover:bg-white rounded font-bold transition cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => setItemToDelete(item)}
                        className="text-gray-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                        title="حذف المنتج"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary Side Card */}
              <div className="bg-white/95 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-pink-100 space-y-5 h-fit">
                <h3 className="font-extrabold text-base border-b border-pink-100 pb-3 text-[#4a2c2a]">
                  ملخص الطلب والحساب
                </h3>

                {/* Promo Code Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">كود الخصم / الكوبون</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="أدخل الكود (مثال: CANDY10)"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-1 bg-gray-50 border border-pink-200 rounded-xl px-3 py-2 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500 font-mono"
                    />
                    <button
                      onClick={handleApplyPromo}
                      className="bg-[#4a2c2a] hover:bg-pink-900 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                    >
                      تطبيق
                    </button>
                  </div>
                  {appliedPromo && activePromoObj && (
                    <p className="text-[11px] text-emerald-700 font-bold bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                      تم تطبيق الخصم ({appliedPromo.type === 'percentage' ? `${appliedPromo.value}%` : `${appliedPromo.value} ر.س`}) بنجاح!
                    </p>
                  )}
                  {promoError && (
                    <p className="text-[11px] text-rose-600 font-bold bg-rose-50 p-2 rounded-lg border border-rose-200">
                      {promoError}
                    </p>
                  )}
                </div>

                {/* Installments info */}
                <div className="bg-purple-500/15 p-3 rounded-2xl border border-purple-200 flex items-center justify-between text-xs">
                  <span className="text-purple-900 font-bold text-xs">
                    قسمها على 4 دفعات بقيمة <span className="font-mono font-black text-purple-700 text-sm">{(total / 4).toFixed(2)} ر.س</span>
                  </span>
                  <span className="bg-purple-200 text-purple-900 text-[10px] px-2 py-0.5 rounded-md font-extrabold">
                    تابي / تمارا
                  </span>
                </div>

                {/* Pricing Summary */}
                <div className="space-y-2 text-xs text-[#4a2c2a]/80 font-medium border-t border-pink-100 pt-3">
                  <div className="flex justify-between">
                    <span>المجموع الفرعي:</span>
                    <span className="font-mono font-bold text-[#4a2c2a]">{subtotal} ر.س</span>
                  </div>
                  {appliedPromo && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>خصم الكوبون ({appliedPromo.code}):</span>
                      <span className="font-mono">-{discountAmount} ر.س</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>رسوم الشحن (بيشة):</span>
                    <span className="font-mono font-bold text-[#4a2c2a]">
                      {subtotal >= FREE_SHIPPING_THRESHOLD ? 'مجاني 🎉' : '25 ر.س'}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-black text-[#4a2c2a] pt-2 border-t border-pink-100">
                    <span>الإجمالي النهائي:</span>
                    <span className="font-mono text-pink-600 text-lg">
                      {total + (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 25)} ر.س
                    </span>
                  </div>
                </div>

                {/* Action button to Checkout */}
                <button
                  onClick={() => onProceedToCheckout(discountAmount)}
                  className="w-full flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-sm py-4 rounded-2xl shadow-lg shadow-pink-200 transition cursor-pointer"
                >
                  <span>الانتقال لإتمام الطلب والدفع</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden dir-rtl animate-fadeIn">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      ></div>

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white/80 backdrop-blur-2xl shadow-2xl flex flex-col justify-between border-l border-white/60 text-[#4a2c2a]">
          
          {/* Header */}
          <div className="bg-pink-600/90 backdrop-blur-md text-white p-4 flex items-center justify-between border-b border-white/30 shadow-xs">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-pink-200" />
              <h2 className="font-extrabold text-base">سلة التسوق ({cartItems.reduce((a, b) => a + b.quantity, 0)})</h2>
            </div>

            <div className="flex items-center gap-2">
              {cartItems.length > 0 && (
                <button
                  onClick={() => setIsConfirmingClearCart(true)}
                  className="p-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 hover:text-white rounded-full transition cursor-pointer flex items-center justify-center text-xs font-bold"
                  title="تفريغ السلة بالكامل"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={onClose} 
                className="p-1.5 bg-white/20 hover:bg-white/30 text-white rounded-full transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Free Shipping Progress */}
          <div className="bg-white/40 backdrop-blur-md p-3.5 border-b border-white/40 space-y-1.5 text-xs">
            <div className="flex items-center justify-between font-bold text-[#4a2c2a]">
              <span className="flex items-center gap-1">
                <Truck className="w-4 h-4 text-pink-600" />
                <span>الشحن المجاني:</span>
              </span>
              {amountToFreeShipping === 0 ? (
                <span className="text-emerald-700 font-extrabold">تهانينا! حصلت على التوصيل المجاني ببيشة 🌴</span>
              ) : (
                <span className="text-pink-600 font-bold">أضف {amountToFreeShipping} ر.س للتوصيل المجاني ببيشة</span>
              )}
            </div>

            <div className="w-full bg-pink-200/60 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-pink-600 h-full rounded-full transition-all duration-300 shadow-xs"
                style={{ width: `${freeShippingProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-pink-100/40">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 bg-pink-500/15 text-pink-600 rounded-full flex items-center justify-center mx-auto text-2xl border border-pink-200/50">
                  🍬
                </div>
                <h3 className="font-bold text-[#4a2c2a]">سلتك فارغة حالياً</h3>
                <p className="text-xs text-[#4a2c2a]/70 max-w-xs mx-auto font-medium">
                  تصفح تشكيلة الحلويات السويدية وصناديق المفاجآت وأضف نكهاتك المفضلة!
                </p>
                <button
                  onClick={onClose}
                  className="bg-pink-600 text-white text-xs font-bold py-2.5 px-5 rounded-full shadow-md shadow-pink-200/60 hover:bg-pink-700 transition"
                >
                  استكشف المنتجات
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div key={item.id} className="pt-2 pb-1 flex gap-2.5 items-center">
                  <img 
                    src={item.product.image} 
                    alt={item.product.nameAr} 
                    className="w-11 h-11 object-cover rounded-lg border border-white/60 shrink-0 shadow-2xs"
                  />

                  <div className="flex-1 space-y-0.5">
                    <h4 className="text-[11px] font-bold text-[#4a2c2a] line-clamp-1 leading-tight">
                      {item.product.nameAr}
                    </h4>

                    {item.isPickAndMix && (
                      <span className="inline-block bg-amber-500/20 text-amber-900 text-[9px] font-bold px-1 py-0.2 rounded border border-amber-300/50">
                        صندوق Pick & Mix
                      </span>
                    )}

                    <div className="flex items-center justify-between pt-0.5">
                      <div className="flex items-baseline gap-1 flex-wrap">
                        <span className="text-xs font-black text-pink-600 font-mono">
                          {item.product.price * item.quantity} ر.س
                        </span>
                        {(() => {
                          const orig = getEffectiveOriginalPrice(item.product);
                          if (orig && orig > item.product.price) {
                            const rate = calculateDiscountRate(item.product);
                            return (
                              <>
                                <span className="text-[10px] text-gray-400 line-through font-mono">
                                  {orig * item.quantity} ر.س
                                </span>
                                {rate && (
                                  <span className="bg-rose-100 text-rose-700 text-[8px] font-extrabold px-1 py-0.1 rounded-full border border-rose-200">
                                    -{rate}%
                                  </span>
                                )}
                              </>
                            );
                          }
                          return null;
                        })()}
                      </div>

                      {/* Quantity Buttons */}
                      <div className="flex items-center border border-white/80 rounded-md bg-white/60 text-[11px]">
                        <button
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="px-1.5 py-0.5 text-[#4a2c2a] hover:bg-white font-bold cursor-pointer"
                        >
                          <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="px-1.5 font-mono text-[11px] font-bold text-[#4a2c2a]">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="px-1.5 py-0.5 text-[#4a2c2a] hover:bg-white font-bold cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setItemToDelete(item)}
                    className="text-gray-400 hover:text-rose-500 p-1 cursor-pointer"
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout Summary */}
          {cartItems.length > 0 && (
            <div className="p-4 bg-white/60 backdrop-blur-xl border-t border-white/60 space-y-3">
              
              {/* Promo code box */}
              <div className="space-y-1">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="كود الخصم (جرب: CANDY10)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 bg-white/60 backdrop-blur-sm border border-white/80 rounded-xl px-3 py-1.5 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500 font-mono"
                  />
                  <button
                    onClick={handleApplyPromo}
                    className="bg-[#4a2c2a] hover:bg-pink-900 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer"
                  >
                    تطبيق
                  </button>
                </div>
                {appliedPromo && activePromoObj && (
                  <p className="text-[11px] text-emerald-700 font-bold">
                    تم تطبيق الخصم ({appliedPromo.type === 'percentage' ? `${appliedPromo.value}%` : `${appliedPromo.value} ر.س`}) بنجاح!
                  </p>
                )}
                {promoError && (
                  <p className="text-[11px] text-rose-600 font-medium">
                    {promoError}
                  </p>
                )}
              </div>

              {/* Installment Widget Badge */}
              <div className="bg-purple-500/15 backdrop-blur-xs p-2.5 rounded-xl border border-purple-200/60 flex items-center justify-between text-xs">
                <span className="text-purple-900 font-bold text-[11px]">
                  أو قسمها على 4 دفعات بقيمة <span className="font-mono font-black text-purple-700">{(total / 4).toFixed(2)} ر.س</span>
                </span>
                <span className="bg-purple-200/80 text-purple-900 text-[10px] px-2 py-0.5 rounded font-extrabold">
                  تابي / تمارا
                </span>
              </div>

              {/* Pricing Breakdown */}
              <div className="space-y-1 text-xs text-[#4a2c2a]/80 font-medium">
                <div className="flex justify-between">
                  <span>المجموع الفرعي:</span>
                  <span className="font-mono font-bold text-[#4a2c2a]">{subtotal} ر.س</span>
                </div>
                {appliedPromo && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>خصم الكوبون ({appliedPromo.code}):</span>
                    <span className="font-mono">-{discountAmount} ر.س</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>الشحن:</span>
                  <span className="font-mono font-bold text-[#4a2c2a]">
                    {subtotal >= FREE_SHIPPING_THRESHOLD ? 'مجاني 🎉' : '25 ر.س'}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-black text-[#4a2c2a] pt-1 border-t border-white/50">
                  <span>الإجمالي النهائي:</span>
                  <span className="font-mono text-pink-600 text-base">
                    {total + (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 25)} ر.س
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={() => onProceedToCheckout(discountAmount)}
                className="w-full flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg shadow-pink-200/60 transition cursor-pointer"
              >
                <span>متابعة الشراء والدفع</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

            </div>
          )}

        </div>
      </div>

      {/* Confirmation Modal for Single Item Delete */}
      <ConfirmModal
        isOpen={itemToDelete !== null}
        title="تأكيد حذف المنتج"
        message={`هل أنت تأكد من حذف "${itemToDelete?.product.nameAr || ''}" من سلة التسوق؟`}
        confirmText="نعم، احذف المنتج"
        cancelText="إلغاء"
        variant="danger"
        onConfirm={() => {
          if (itemToDelete) {
            onRemoveItem(itemToDelete.id);
            setItemToDelete(null);
          }
        }}
        onCancel={() => setItemToDelete(null)}
      />

      {/* Confirmation Modal for Clear All Items */}
      <ConfirmModal
        isOpen={isConfirmingClearCart}
        title="تأكيد تفريغ السلة"
        message="هل أنت تأكد من تفريغ كافة المنتجات من سلة التسوق؟"
        confirmText="نعم، افرغ السلة"
        cancelText="تراجع"
        variant="danger"
        onConfirm={() => {
          cartItems.forEach((item) => onRemoveItem(item.id));
          setIsConfirmingClearCart(false);
        }}
        onCancel={() => setIsConfirmingClearCart(false)}
      />
    </div>
  );
};
