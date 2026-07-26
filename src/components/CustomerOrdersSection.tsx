import React, { useState } from 'react';
import { OrderDetails, User } from '../types';
import { OrderRatingWidget } from './OrderRatingWidget';
import { 
  Package, Clock, Truck, CheckCircle2, AlertTriangle, MapPin, 
  MessageSquare, ChevronDown, ChevronUp, Copy, Check, ArrowLeft, History 
} from 'lucide-react';

interface CustomerOrdersSectionProps {
  orders: OrderDetails[];
  currentUser: User | null;
  onOpenAllOrders?: () => void;
  onRateOrder?: (orderId: string, rating: number, comment?: string) => void;
}

export const CustomerOrdersSection: React.FC<CustomerOrdersSectionProps> = ({ orders, currentUser, onOpenAllOrders, onRateOrder }) => {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const normalizePhone = (p?: string) => (p ? p.replace(/\D/g, '').slice(-9) : '');

  const lastGuestPhone = typeof window !== 'undefined' ? localStorage.getItem('candyworld_last_order_phone') || undefined : undefined;

  // Filter orders strictly for the current user or guest session
  const customerOrders = orders.filter((ord) => {
    const ordPhone = normalizePhone(ord.phone);

    if (currentUser) {
      const uPhone = normalizePhone(currentUser.phone);
      if (uPhone && ordPhone && uPhone === ordPhone) return true;
      if (currentUser.name && ord.customerName && ord.customerName.toLowerCase().includes(currentUser.name.toLowerCase())) return true;
      return false;
    }

    if (lastGuestPhone) {
      const gPhone = normalizePhone(lastGuestPhone);
      if (gPhone && ordPhone && gPhone === ordPhone) return true;
      return false;
    }

    return false;
  });

  // Pick the last order for this logged in user or guest session
  const lastOrder = customerOrders.length > 0 ? customerOrders[0] : null;

  if (!lastOrder) {
    return null;
  }

  const handleCopyOrderId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = (status: OrderDetails['status']) => {
    switch (status) {
      case 'received':
        return (
          <span className="bg-blue-100 text-blue-800 text-xs font-black px-3 py-1 rounded-full border border-blue-200/80 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>تم استلام الطلب 📦</span>
          </span>
        );
      case 'preparing':
        return (
          <span className="bg-amber-100 text-amber-900 text-xs font-black px-3 py-1 rounded-full border border-amber-200/80 flex items-center gap-1 animate-pulse">
            <Package className="w-3.5 h-3.5 text-amber-600" />
            <span>قيد التحضير والتجهيز 👩‍اه</span>
          </span>
        );
      case 'shipped':
        return (
          <span className="bg-purple-100 text-purple-900 text-xs font-black px-3 py-1 rounded-full border border-purple-200/80 flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-purple-600" />
            <span>جاري التوصيل مع المندوب 🚚</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="bg-emerald-100 text-emerald-900 text-xs font-black px-3 py-1 rounded-full border border-emerald-200/80 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>تم التسليم بنجاح ✅</span>
          </span>
        );
      case 'failed':
        return (
          <span className="bg-rose-100 text-rose-900 text-xs font-black px-3 py-1 rounded-full border border-rose-200/80 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>تعذر التوصيل ❌</span>
          </span>
        );
      default:
        return null;
    }
  };

  const renderProgressBar = (status: OrderDetails['status']) => {
    const steps = [
      { id: 'received', label: 'تم الاستلام' },
      { id: 'preparing', label: 'التجهيز' },
      { id: 'shipped', label: 'مع المندوب' },
      { id: 'delivered', label: 'تم التسليم' },
    ];

    const getStepIndex = (st: OrderDetails['status']) => {
      switch (st) {
        case 'received': return 0;
        case 'preparing': return 1;
        case 'shipped': return 2;
        case 'delivered': return 3;
        case 'failed': return -1;
        default: return 0;
      }
    };

    const activeIndex = getStepIndex(status);

    if (status === 'failed') {
      return (
        <div className="bg-rose-50 p-3 rounded-2xl border border-rose-200 text-xs text-rose-800 font-medium text-center">
          ⚠️ نتعذر منك، لم يكتمل التوصيل لهذا الطلب. يُرجى التواصل مع الدعم ببيشة.
        </div>
      );
    }

    return (
      <div className="py-2">
        <div className="relative flex items-center justify-between max-w-xl mx-auto">
          {/* Progress Line */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 z-0 rounded-full" />
          <div 
            className="absolute top-1/2 right-0 h-1 bg-pink-600 -translate-y-1/2 z-0 rounded-full transition-all duration-500"
            style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
          />

          {steps.map((step, idx) => {
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <div key={step.id} className="relative z-10 flex flex-col items-center">
                <div 
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isCurrent 
                      ? 'bg-pink-600 text-white ring-4 ring-pink-200 scale-110 shadow-md' 
                      : isCompleted 
                        ? 'bg-pink-600 text-white' 
                        : 'bg-white text-gray-400 border border-gray-300'
                  }`}
                >
                  {isCompleted ? '✓' : idx + 1}
                </div>
                <span className={`text-[11px] font-bold mt-1 ${isCurrent ? 'text-pink-600 font-extrabold' : isCompleted ? 'text-[#4a2c2a]' : 'text-gray-400'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-8 dir-rtl space-y-6">
      
      {/* Section Title Bar */}
      <div className="bg-gradient-to-r from-pink-600 via-rose-500 to-pink-600 text-white p-5 rounded-3xl shadow-lg shadow-pink-200/50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
            📦
          </div>
          <div>
            <h2 className="font-extrabold text-xl text-white flex items-center gap-2">
              <span>آخر طلب شحنة لك ببيشة</span>
              <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs">
                تتبع مباشر
              </span>
            </h2>
            <p className="text-xs text-pink-100 font-medium mt-0.5">
              متابعة فورية لأحدث أوردر ومراحل تجهيز وتوصيل شحنتك ببيشة 🌴
            </p>
          </div>
        </div>

        {/* Button to navigate to full orders page */}
        {onOpenAllOrders && (
          <button
            onClick={onOpenAllOrders}
            className="flex items-center gap-2 bg-white text-pink-700 hover:bg-pink-50 font-extrabold text-xs px-4 py-2.5 rounded-2xl shadow-md transition cursor-pointer"
          >
            <History className="w-4 h-4 text-pink-600" />
            <span>سجل كافة الطلبات ({customerOrders.length})</span>
            <ArrowLeft className="w-4 h-4 text-pink-600" />
          </button>
        )}
      </div>

      {/* Display ONLY the Last Order Card */}
      {!lastOrder ? (
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-10 text-center border border-white/60 shadow-sm space-y-3">
          <div className="w-14 h-14 bg-pink-100 text-pink-500 rounded-full flex items-center justify-center mx-auto text-2xl shadow-inner">
            🛍️
          </div>
          <h3 className="font-bold text-[#4a2c2a] text-base">لا يوجد طلب حديث</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            عند إتمام أي طلب جديد، سيظهر أحدث طلب فوراً هنا بمراحله المباشرة!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl border border-pink-200/80 shadow-md shadow-pink-100/30 overflow-hidden transition-all duration-200">
            
            {/* Header Bar */}
            <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b border-pink-100/60 bg-gradient-to-r from-pink-50/50 to-white">
              
              <div className="flex items-center gap-3">
                <div className="bg-pink-100 text-pink-700 font-mono font-black text-xs px-3 py-1.5 rounded-2xl flex items-center gap-1.5 border border-pink-200">
                  <span>{lastOrder.orderId}</span>
                  <button 
                    onClick={() => handleCopyOrderId(lastOrder.orderId)}
                    className="text-pink-600 hover:text-pink-800 cursor-pointer"
                    title="نسخ رقم الطلب"
                  >
                    {copiedId === lastOrder.orderId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="text-xs text-gray-500 font-medium">
                  <span>تاريخ الطلب: </span>
                  <span className="font-bold text-[#4a2c2a]">{lastOrder.createdAt}</span>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-3">
                {getStatusBadge(lastOrder.status)}

                <button
                  onClick={() => setExpandedOrderId(expandedOrderId === lastOrder.orderId ? null : lastOrder.orderId)}
                  className="p-1.5 hover:bg-pink-100 rounded-xl transition cursor-pointer text-pink-700"
                >
                  {expandedOrderId === lastOrder.orderId ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
              </div>

            </div>

            {/* Progress Timeline Section */}
            <div className="p-4 bg-slate-50/80 border-b border-pink-100/40">
              {renderProgressBar(lastOrder.status)}
            </div>

            {/* Order Details & Delivery Info */}
            <div className="p-4 sm:p-5 grid md:grid-cols-12 gap-4 items-center">
              
              {/* Delivery Location & Courier Box */}
              <div className="md:col-span-7 space-y-2 text-xs">
                <div className="flex items-start gap-2 bg-pink-50/60 p-3 rounded-2xl border border-pink-100">
                  <MapPin className="w-4 h-4 text-pink-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-[#4a2c2a] block">عنوان التوصيل ببيشة:</span>
                    <span className="text-gray-700 font-medium">{lastOrder.district} - {lastOrder.address}</span>
                  </div>
                </div>

                {lastOrder.assignedCourier ? (
                  <div className="flex items-center justify-between bg-emerald-50/80 p-3 rounded-2xl border border-emerald-200/80">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-emerald-700" />
                      <div>
                        <span className="text-[10px] text-emerald-800 font-bold block">المندوب الموكل للشحنة:</span>
                        <span className="font-extrabold text-emerald-950 text-xs">{lastOrder.assignedCourier}</span>
                      </div>
                    </div>

                    <a 
                      href={`https://wa.me/966500000000?text=${encodeURIComponent(`السلام عليكم، استفسار عن الطلب ${lastOrder.orderId}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-xl flex items-center gap-1 transition shadow-xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>تواصل معنا</span>
                    </a>
                  </div>
                ) : (
                  <div className="bg-amber-50 p-2.5 rounded-2xl border border-amber-200 text-amber-900 font-bold text-[11px] flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>جاري تعيين أفضل مندوب توصيل لمنطقتك في بيشة...</span>
                  </div>
                )}
              </div>

              {/* Summary Pricing Box */}
              <div className="md:col-span-5 bg-pink-600 text-white p-4 rounded-2xl shadow-sm flex flex-col justify-between space-y-2 text-xs">
                <div className="flex justify-between items-center font-medium opacity-90">
                  <span>اسم العميل:</span>
                  <span className="font-extrabold">{lastOrder.customerName} ({lastOrder.phone})</span>
                </div>

                <div className="flex justify-between items-center font-medium opacity-90 border-t border-white/20 pt-2">
                  <span>طريقة الدفع:</span>
                  <span className="bg-white/20 text-white font-bold px-2 py-0.5 rounded text-[10px]">
                    {lastOrder.paymentMethod === 'applepay' ? ' Apple Pay' : lastOrder.paymentMethod === 'cod' ? 'الدفع عند الاستلام 💵' : 'بطاقات مدى / ائتمانية'}
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm font-black border-t border-white/30 pt-2">
                  <span>إجمالي القيمة:</span>
                  <span className="font-mono text-base font-black text-amber-300">{lastOrder.total} ر.س</span>
                </div>
              </div>

            </div>

            {/* Rating Widget */}
            {onRateOrder && (
              <div className="px-4 sm:px-5 pb-4">
                <OrderRatingWidget
                  order={lastOrder}
                  onRateOrder={onRateOrder}
                />
              </div>
            )}

            {/* Collapsible Items List */}
            {expandedOrderId === lastOrder.orderId && (
              <div className="p-4 sm:p-5 bg-pink-50/40 border-t border-pink-100 space-y-3 animate-fadeIn">
                <h4 className="font-extrabold text-xs text-[#4a2c2a] flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-pink-600" />
                  <span>اصناف ومحتويات الشحنة ({lastOrder.items.length} اصناف):</span>
                </h4>

                <div className="grid sm:grid-cols-2 gap-3">
                  {lastOrder.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-pink-100 shadow-2xs">
                      <img 
                        src={item.product.image} 
                        alt={item.product.nameAr} 
                        className="w-12 h-12 object-cover rounded-xl border border-gray-100 shrink-0"
                      />
                      <div className="flex-1 text-xs space-y-0.5">
                        <h5 className="font-bold text-[#4a2c2a] line-clamp-1">{item.product.nameAr}</h5>
                        <div className="flex items-center justify-between text-gray-600">
                          <span>الكمية: <strong className="text-pink-600">{item.quantity}</strong></span>
                          <span className="font-mono font-bold text-[#4a2c2a]">{item.product.price * item.quantity} ر.س</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Bottom Link for All Previous Orders */}
          {customerOrders.length > 1 && onOpenAllOrders && (
            <div className="text-center pt-2">
              <button
                onClick={onOpenAllOrders}
                className="inline-flex items-center gap-2 bg-pink-100 hover:bg-pink-200 text-pink-900 font-extrabold text-xs px-6 py-3 rounded-2xl border border-pink-200/80 transition cursor-pointer shadow-2xs"
              >
                <History className="w-4 h-4 text-pink-600" />
                <span>عرض سائر الطلبات السابقة الأخرى ({customerOrders.length - 1} طلبات أخرى) ➡️</span>
              </button>
            </div>
          )}
        </div>
      )}

    </section>
  );
};
