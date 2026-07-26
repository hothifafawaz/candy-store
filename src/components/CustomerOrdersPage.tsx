import React, { useState } from 'react';
import { OrderDetails, User } from '../types';
import { OrderRatingWidget } from './OrderRatingWidget';
import { 
  Package, Clock, Truck, CheckCircle2, AlertTriangle, MapPin, 
  MessageSquare, ChevronDown, ChevronUp, Copy, Check, ArrowRight, Search, ShoppingBag 
} from 'lucide-react';

interface CustomerOrdersPageProps {
  orders: OrderDetails[];
  currentUser: User | null;
  onClose: () => void;
  onRateOrder?: (orderId: string, rating: number, comment?: string) => void;
}

export const CustomerOrdersPage: React.FC<CustomerOrdersPageProps> = ({ orders, currentUser, onClose, onRateOrder }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const normalizePhone = (p?: string) => (p ? p.replace(/\D/g, '').slice(-9) : '');

  const lastGuestPhone = typeof window !== 'undefined' ? localStorage.getItem('candyworld_last_order_phone') || undefined : undefined;

  // Filter orders for the user or query
  const filteredOrders = orders.filter((ord) => {
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const qDigits = q.replace(/\D/g, '');
      const ordDigits = ord.phone.replace(/\D/g, '');
      return (
        ord.orderId.toLowerCase().includes(q) ||
        (qDigits && ordDigits.includes(qDigits)) ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.district.toLowerCase().includes(q)
      );
    }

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
    }

    // Default for guest without search query or stored phone: show all orders for exploration
    return true;
  });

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
    <div className="min-h-screen bg-[#fff5f7] text-[#4a2c2a] dir-rtl pb-20 animate-fadeIn font-sans">
      
      {/* Top Sticky Navigation Bar */}
      <div className="sticky top-0 z-30 bg-gradient-to-r from-pink-700 via-rose-600 to-pink-700 text-white shadow-xl border-b border-pink-500/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
              📋
            </div>
            <div>
              <h1 className="font-extrabold text-xl text-white flex items-center gap-2">
                <span>سجل كافة الطلبات والتفاصيل</span>
                <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs">
                  {filteredOrders.length} طلبات
                </span>
              </h1>
              <p className="text-xs text-pink-100 font-medium mt-0.5">
                عرض أرشيف وتفاصيل كافة شحناتك السابقة والحالية بكاندي وورلد بيشة 🌴
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold px-5 py-2.5 rounded-2xl border border-white/25 transition cursor-pointer shadow-md"
          >
            <ArrowRight className="w-4 h-4 text-pink-200" />
            <span>العودة للمتجر 🛒</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* Filter & Search Bar */}
        <div className="bg-white/80 backdrop-blur-xl p-4 rounded-3xl border border-pink-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="ابحث برقم الطلب، رقم الجوال، أو الاسم..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-pink-50/50 border border-pink-200 rounded-2xl py-2.5 pr-10 pl-4 text-xs font-bold text-[#4a2c2a] placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/50"
            />
            <Search className="w-4 h-4 text-pink-500 absolute right-3.5 top-3" />
          </div>

          <div className="text-xs text-gray-500 font-bold flex items-center gap-2">
            <span>الحساب الحالي: </span>
            <span className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full font-extrabold">
              {currentUser ? currentUser.name : 'زائر (بحث بالرقم/الاسم)'}
            </span>
          </div>
        </div>

        {/* Orders Cards List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-12 text-center border border-pink-200/60 shadow-sm space-y-4">
            <div className="w-16 h-16 bg-pink-100 text-pink-600 rounded-2xl flex items-center justify-center mx-auto text-3xl shadow-inner">
              📦
            </div>
            <h3 className="font-extrabold text-[#4a2c2a] text-lg">لا توجد طلبات مسجلة</h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              لم تتم إضافة أي طلبات سابقة لهذا البحث. يمكن طلب أشهى الحلويات الآن وسيتم تسجيلها فوراً هنا!
            </p>
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs px-6 py-3 rounded-2xl transition shadow-md cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>تصفح حلويات المتجر 🍬</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((ord) => {
              const isExpanded = expandedOrderId === ord.orderId;

              return (
                <div 
                  key={ord.orderId}
                  className="bg-white/90 backdrop-blur-xl rounded-3xl border border-pink-200/80 shadow-md overflow-hidden transition-all duration-200 hover:border-pink-300"
                >
                  {/* Header Bar */}
                  <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b border-pink-100 bg-gradient-to-r from-pink-50/60 to-white">
                    
                    <div className="flex items-center gap-3">
                      <div className="bg-pink-100 text-pink-700 font-mono font-black text-xs px-3 py-1.5 rounded-2xl flex items-center gap-1.5 border border-pink-200">
                        <span>{ord.orderId}</span>
                        <button 
                          onClick={() => handleCopyOrderId(ord.orderId)}
                          className="text-pink-600 hover:text-pink-800 cursor-pointer"
                          title="نسخ رقم الطلب"
                        >
                          {copiedId === ord.orderId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      <div className="text-xs text-gray-500 font-medium">
                        <span>تاريخ الطلب: </span>
                        <span className="font-bold text-[#4a2c2a]">{ord.createdAt}</span>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-3">
                      {getStatusBadge(ord.status)}

                      <button
                        onClick={() => setExpandedOrderId(isExpanded ? null : ord.orderId)}
                        className="p-1.5 hover:bg-pink-100 rounded-xl transition cursor-pointer text-pink-700"
                      >
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>

                  </div>

                  {/* Progress Timeline Section */}
                  <div className="p-4 bg-slate-50/80 border-b border-pink-100/40">
                    {renderProgressBar(ord.status)}
                  </div>

                  {/* Order Details & Delivery Info */}
                  <div className="p-4 sm:p-5 grid md:grid-cols-12 gap-4 items-center">
                    
                    {/* Delivery Location & Courier Box */}
                    <div className="md:col-span-7 space-y-2 text-xs">
                      <div className="flex items-start gap-2 bg-pink-50/60 p-3 rounded-2xl border border-pink-100">
                        <MapPin className="w-4 h-4 text-pink-600 mt-0.5 shrink-0" />
                        <div>
                          <span className="font-bold text-[#4a2c2a] block">عنوان التوصيل ببيشة:</span>
                          <span className="text-gray-700 font-medium">{ord.district} - {ord.address}</span>
                        </div>
                      </div>

                      {ord.assignedCourier ? (
                        <div className="flex items-center justify-between bg-emerald-50/80 p-3 rounded-2xl border border-emerald-200/80">
                          <div className="flex items-center gap-2">
                            <Truck className="w-4 h-4 text-emerald-700" />
                            <div>
                              <span className="text-[10px] text-emerald-800 font-bold block">المندوب الموكل للشحنة:</span>
                              <span className="font-extrabold text-emerald-950 text-xs">{ord.assignedCourier}</span>
                            </div>
                          </div>

                          <a 
                            href={`https://wa.me/966500000000?text=${encodeURIComponent(`السلام عليكم، استفسار عن الطلب ${ord.orderId}`)}`}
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
                        <span className="font-extrabold">{ord.customerName} ({ord.phone})</span>
                      </div>

                      <div className="flex justify-between items-center font-medium opacity-90 border-t border-white/20 pt-2">
                        <span>طريقة الدفع:</span>
                        <span className="bg-white/20 text-white font-bold px-2 py-0.5 rounded text-[10px]">
                          {ord.paymentMethod === 'applepay' ? ' Apple Pay' : ord.paymentMethod === 'cod' ? 'الدفع عند الاستلام 💵' : 'بطاقات مدى / ائتمانية'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-sm font-black border-t border-white/30 pt-2">
                        <span>إجمالي القيمة:</span>
                        <span className="font-mono text-base font-black text-amber-300">{ord.total} ر.س</span>
                      </div>
                    </div>

                  </div>

                  {/* Rating Widget Section */}
                  {onRateOrder && (
                    <div className="px-4 sm:px-5 pb-4">
                      <OrderRatingWidget
                        order={ord}
                        onRateOrder={onRateOrder}
                      />
                    </div>
                  )}

                  {/* Collapsible Items List */}
                  {isExpanded && (
                    <div className="p-4 sm:p-5 bg-pink-50/40 border-t border-pink-100 space-y-3 animate-fadeIn">
                      <h4 className="font-extrabold text-xs text-[#4a2c2a] flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-pink-600" />
                        <span>اصناف ومحتويات الشحنة ({ord.items.length} اصناف):</span>
                      </h4>

                      <div className="grid sm:grid-cols-2 gap-3">
                        {ord.items.map((item, i) => (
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
              );
            })}
          </div>
        )}

      </div>

      {/* Page Bottom Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="bg-pink-900 text-white p-4 rounded-2xl text-center text-xs font-bold shadow-sm flex flex-wrap items-center justify-between gap-2">
          <span>📋 سجل وتفاصيل كافة الشحنات - كاندي وورلد بيشة 🌴</span>
          <button 
            onClick={onClose}
            className="bg-white/20 hover:bg-white/30 text-white px-4 py-1.5 rounded-xl transition cursor-pointer text-xs font-bold"
          >
            العودة للمتجر 🛒
          </button>
        </div>
      </div>

    </div>
  );
};
