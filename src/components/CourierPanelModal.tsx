import React, { useState } from 'react';
import { OrderDetails, CourierAccount, User } from '../types';
import { ConfirmModal } from './ConfirmModal';
import { 
  X, Truck, CheckCircle2, Phone, MapPin, Package, Clock, 
  MessageSquare, ShieldCheck, UserCheck, AlertTriangle, RefreshCw, Send, Lock, ArrowRight
} from 'lucide-react';

interface CourierPanelModalProps {
  isOpen?: boolean;
  onClose: () => void;
  orders: OrderDetails[];
  couriers: CourierAccount[];
  currentUser?: User | null;
  onUpdateOrderStatus: (orderId: string, status: 'received' | 'preparing' | 'shipped' | 'delivered' | 'failed', failureReason?: string) => void;
}

const PREDEFINED_REASONS = [
  '📞 العميل لا يجيب على الاتصالات والرسائل',
  '📍 العنوان غير صحيح أو غير دقيق ببيشة',
  '🚫 رفض العميل استلام الطلب',
  '⏳ تأجيل التوصيل بناءً على طلب العميل',
  '🚗 صعوبة الوصول للموقع / ظروف خاصة',
  '✍️ سبب آخر...'
];

export const CourierPanelModal: React.FC<CourierPanelModalProps> = ({
  isOpen,
  onClose,
  orders,
  couriers,
  currentUser,
  onUpdateOrderStatus
}) => {
  // Lock courier selection if user is a logged-in courier
  const isCourierUser = currentUser?.role === 'courier';
  
  // Find courier name for current logged-in courier or admin selection
  const defaultCourierName = isCourierUser
    ? (currentUser?.name || couriers[0]?.name || 'محمد القحطاني (مندوب الخالدية والمدينة)')
    : (couriers[0]?.name || 'محمد القحطاني (مندوب الخالدية والمدينة)');

  const [selectedCourierName, setSelectedCourierName] = useState<string>(defaultCourierName);

  // Active courier name is locked if logged in as courier
  const activeCourierName = isCourierUser ? (currentUser?.name || selectedCourierName) : selectedCourierName;

  // Tabs: 'all' | 'pending' | 'delivered' | 'failed'
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'delivered' | 'failed'>('all');

  // State for reason modal/inline editor
  const [failingOrderId, setFailingOrderId] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState<string>(PREDEFINED_REASONS[0]);
  const [customReasonText, setCustomReasonText] = useState<string>('');
  const [orderToDeliver, setOrderToDeliver] = useState<OrderDetails | null>(null);

  if (isOpen === false) return null;

  // Filter orders assigned ONLY to this active courier
  const assignedOrders = orders.filter(
    (ord) => ord.assignedCourier === activeCourierName
  );

  const pendingOrders = assignedOrders.filter(ord => ord.status !== 'delivered' && ord.status !== 'failed');
  const deliveredOrders = assignedOrders.filter(ord => ord.status === 'delivered');
  const failedOrders = assignedOrders.filter(ord => ord.status === 'failed');

  const filteredOrders = assignedOrders.filter((ord) => {
    if (activeTab === 'pending') return ord.status !== 'delivered' && ord.status !== 'failed';
    if (activeTab === 'delivered') return ord.status === 'delivered';
    if (activeTab === 'failed') return ord.status === 'failed';
    return true;
  });

  const handleOpenFailModal = (orderId: string) => {
    setFailingOrderId(orderId);
    setSelectedReason(PREDEFINED_REASONS[0]);
    setCustomReasonText('');
  };

  const handleConfirmFail = (orderId: string) => {
    const finalReason = selectedReason === '✍️ سبب آخر...'
      ? (customReasonText.trim() || 'لم يتم تحديد السبب')
      : selectedReason;

    onUpdateOrderStatus(orderId, 'failed', finalReason);
    setFailingOrderId(null);
    setCustomReasonText('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#4a2c2a] dir-rtl pb-16 animate-fadeIn">
      {/* Top Sticky Header Bar */}
      <div className="sticky top-0 z-30 bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white shadow-xl border-b border-emerald-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
              🚚
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-xl text-white">صفحة ومهمات مندوب التوصيل ببيشة</h1>
                <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs">
                  Courier Page
                </span>
              </div>
              <p className="text-xs text-emerald-200 font-medium mt-0.5">
                عرض وإدارة كافة شحنات التوصيل الموكلة إليك حصرياً بمدينة بيشة 🌴
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold px-5 py-2.5 rounded-2xl border border-white/25 transition cursor-pointer shadow-md"
          >
            <ArrowRight className="w-4 h-4 text-emerald-200" />
            <span>العودة لتصفح المتجر 🛒</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* Courier Security Identity Bar */}
        <div className="bg-emerald-50/90 p-3.5 border-b border-emerald-200 text-xs space-y-2 px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-extrabold text-emerald-950">
              <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>المندوب الحالي:</span>
              
              {isCourierUser ? (
                // Locked display for courier account - CANNOT SWITCH
                <span className="bg-emerald-800 text-white font-extrabold px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 shadow-xs">
                  <Lock className="w-3 h-3 text-emerald-300" />
                  <span>{activeCourierName}</span>
                </span>
              ) : (
                // Admin switcher for inspection
                <select
                  value={selectedCourierName}
                  onChange={(e) => setSelectedCourierName(e.target.value)}
                  className="bg-white border border-emerald-300 font-extrabold text-emerald-900 rounded-xl px-3 py-1 text-xs shadow-xs focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                >
                  {couriers.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.vehicle})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <span className="bg-emerald-200 text-emerald-900 font-black px-3 py-1 rounded-full text-[11px]">
              إجمالي شحناتك: {assignedOrders.length}
            </span>
          </div>

          <div className="text-[11px] text-emerald-800 font-medium bg-emerald-100/60 p-2 rounded-xl border border-emerald-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              نظام أمان المندوبين: الحساب مقفل على بياناتك الشخصية فقط، ولا يمكن الاطلاع على شحنات المندوبين الآخرين.
            </span>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="bg-gray-100/80 p-2 border-b border-gray-200 flex items-center gap-1.5 px-6 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-200'
            }`}
          >
            الكل ({assignedOrders.length})
          </button>
          
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'pending'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-200'
            }`}
          >
            قيد التوصيل ({pendingOrders.length})
          </button>

          <button
            onClick={() => setActiveTab('delivered')}
            className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'delivered'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-200'
            }`}
          >
            تم التسليم ✅ ({deliveredOrders.length})
          </button>

          <button
            onClick={() => setActiveTab('failed')}
            className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'failed'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-200'
            }`}
          >
            تعذر التسليم ❌ ({failedOrders.length})
          </button>
        </div>

        {/* Orders List Container */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-2">
              <Package className="w-12 h-12 text-gray-400 mx-auto" />
              <p className="font-extrabold text-sm text-gray-700">لا توجد شحنات في هذا القسم حالياً</p>
              <p className="text-xs text-gray-500">تقوم إدارة المتجر بتعيين الطلبات للمندوبين حسب أحياء مدينة بيشة.</p>
            </div>
          ) : (
            filteredOrders.map((ord) => (
              <div 
                key={ord.orderId}
                className={`bg-white rounded-2xl p-5 border shadow-xs transition space-y-4 text-xs ${
                  ord.status === 'failed' 
                    ? 'border-rose-200 bg-rose-50/20' 
                    : ord.status === 'delivered'
                    ? 'border-emerald-200 bg-emerald-50/10'
                    : 'border-gray-200 hover:shadow-md'
                }`}
              >
                {/* Top Info Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div>
                    <span className="font-black text-emerald-900 text-sm">{ord.orderId}</span>
                    <span className="text-gray-500 text-[11px] mr-2">تاريخ الطلب: {ord.createdAt}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-900 font-bold px-2.5 py-1 rounded-full text-[11px]">
                      المبلغ: {ord.total} ر.س ({ord.paymentMethod === 'cod' ? 'الدفع عند الاستلام 💵' : 'مدفوع إلكترونياً ✅'})
                    </span>

                    {ord.status === 'delivered' && (
                      <span className="bg-emerald-600 text-white font-extrabold px-2.5 py-1 rounded-full text-[10px]">
                        تم التسليم ✅
                      </span>
                    )}

                    {ord.status === 'failed' && (
                      <span className="bg-rose-600 text-white font-extrabold px-2.5 py-1 rounded-full text-[10px]">
                        تعذر التسليم ❌
                      </span>
                    )}
                  </div>
                </div>

                {/* Customer Details */}
                <div className="grid sm:grid-cols-2 gap-3 bg-gray-50 p-3.5 rounded-xl border border-gray-200/80 font-medium text-gray-800">
                  <div className="space-y-1">
                    <p className="font-bold text-[#4a2c2a] flex items-center gap-1.5 text-xs">
                      <span>اسم العميل:</span>
                      <span className="text-emerald-900">{ord.customerName}</span>
                    </p>
                    <p className="flex items-center gap-1 text-gray-600">
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{ord.phone}</span>
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="font-bold text-[#4a2c2a] flex items-center gap-1.5 text-xs">
                      <MapPin className="w-3.5 h-3.5 text-pink-600" />
                      <span>الحي والعنوان:</span>
                      <span className="text-pink-900 font-bold">{ord.district}</span>
                    </p>
                    <p className="text-gray-600">{ord.address}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-1">
                  <span className="font-bold text-gray-700 text-[11px]">المنتجات المطلوبة ({ord.items.length}):</span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {ord.items.map((it) => (
                      <span key={it.id} className="bg-pink-50 text-pink-950 font-medium px-2.5 py-1 rounded-lg border border-pink-100">
                        {it.product.nameAr} × {it.quantity}
                      </span>
                    ))}
                  </div>
                </div>

                {/* FAILURE REASON BANNER (IF FAILED) */}
                {ord.status === 'failed' && (
                  <div className="bg-rose-100/80 border border-rose-300 text-rose-950 p-3 rounded-xl flex items-start gap-2 text-xs">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-black">سبب عدم التسليم المسجل:</p>
                      <p className="font-bold text-rose-900">{ord.failureReason || 'لم يحدد سبب'}</p>
                    </div>
                  </div>
                )}

                {/* INLINE FAIL REASON FORM (WHEN CLICKED COULD NOT DELIVER) */}
                {failingOrderId === ord.orderId && (
                  <div className="bg-amber-50 border border-amber-300 p-4 rounded-2xl space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between text-amber-950 font-black">
                      <span className="flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span>تحديد سبب تعذر التسليم للطلب ({ord.orderId}):</span>
                      </span>
                      <button 
                        onClick={() => setFailingOrderId(null)}
                        className="text-gray-500 hover:text-gray-800 text-xs cursor-pointer font-bold"
                      >
                        إلغاء ✕
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-gray-700 font-bold text-[11px]">اختر السبب المباشر:</label>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {PREDEFINED_REASONS.map((reason) => (
                          <button
                            key={reason}
                            type="button"
                            onClick={() => setSelectedReason(reason)}
                            className={`p-2.5 rounded-xl text-right font-bold text-xs border transition cursor-pointer ${
                              selectedReason === reason
                                ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                                : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {reason}
                          </button>
                        ))}
                      </div>

                      {selectedReason === '✍️ سبب آخر...' && (
                        <div className="pt-2">
                          <input
                            type="text"
                            placeholder="اكتب سبب عدم التسليم بالتفصيل..."
                            value={customReasonText}
                            onChange={(e) => setCustomReasonText(e.target.value)}
                            className="w-full bg-white border border-amber-300 rounded-xl p-2.5 text-xs font-bold text-gray-800 focus:ring-2 focus:ring-amber-500 outline-none"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => setFailingOrderId(null)}
                        className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-bold cursor-pointer text-xs"
                      >
                        تراجع
                      </button>

                      <button
                        onClick={() => handleConfirmFail(ord.orderId)}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black cursor-pointer text-xs flex items-center gap-1.5 shadow-md"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>حفظ وتسجيل تعذر التسليم</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* ACTION BUTTONS BAR */}
                <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/966${ord.phone.replace(/^0/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition text-[11px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>واتساب العميل</span>
                    </a>

                    <a
                      href={`tel:${ord.phone}`}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition text-[11px]"
                    >
                      <Phone className="w-3.5 h-3.5 text-gray-600" />
                      <span>اتصال هاتفي</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* IF ALREADY DELIVERED */}
                    {ord.status === 'delivered' && (
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-100 text-emerald-800 font-extrabold px-4 py-2 rounded-xl border border-emerald-300 flex items-center gap-1.5 text-xs">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>تم التسليم للعميل بنجاح ✅</span>
                        </span>

                        <button
                          onClick={() => onUpdateOrderStatus(ord.orderId, 'shipped')}
                          className="text-gray-500 hover:text-gray-800 text-[11px] underline cursor-pointer font-bold"
                          title="تعديل الحالة إلى قيد التوصيل"
                        >
                          تعديل
                        </button>
                      </div>
                    )}

                    {/* IF ALREADY FAILED */}
                    {ord.status === 'failed' && (
                      <button
                        onClick={() => onUpdateOrderStatus(ord.orderId, 'shipped')}
                        className="bg-amber-500 hover:bg-amber-600 text-white font-extrabold px-4 py-2 rounded-xl shadow-xs transition cursor-pointer text-xs flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>إعادة محاولة التوصيل 🔄</span>
                      </button>
                    )}

                    {/* IF ACTIVE / PENDING */}
                    {ord.status !== 'delivered' && ord.status !== 'failed' && failingOrderId !== ord.orderId && (
                      <>
                        <button
                          onClick={() => handleOpenFailModal(ord.orderId)}
                          className="bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300 font-extrabold px-3.5 py-2 rounded-xl transition cursor-pointer text-xs flex items-center gap-1.5"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          <span>تعذر التسليم ❌</span>
                        </button>

                        <button
                          onClick={() => setOrderToDeliver(ord)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2 rounded-xl shadow-md transition cursor-pointer text-xs flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                          <span>تم التسليم بنجاح ✅</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

              </div>
            ))
          )}
        </div>

      </div>

      {/* Page Bottom Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="bg-emerald-900 text-white p-4 rounded-2xl text-center text-xs font-bold shadow-sm flex flex-wrap items-center justify-between gap-2">
          <span>🛵 صفحة مهمات التوصيل - كاندي وورلد بيشة ({activeCourierName})</span>
          <button 
            onClick={onClose}
            className="bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-xl transition cursor-pointer text-xs font-bold"
          >
            العودة للمتجر 🛒
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Order Delivery */}
      <ConfirmModal
        isOpen={orderToDeliver !== null}
        title="تأكيد تسليم الطلب"
        message={`هل أنت تأكد من تسليم الطلب (${orderToDeliver?.orderId || ''}) للعميل "${orderToDeliver?.customerName || ''}" واستلام مبلغ (${orderToDeliver?.total || 0} ر.س)؟`}
        confirmText="نعم، تم التسليم واستلام المبلغ"
        cancelText="تراجع"
        variant="info"
        onConfirm={() => {
          if (orderToDeliver) {
            onUpdateOrderStatus(orderToDeliver.orderId, 'delivered');
            setOrderToDeliver(null);
          }
        }}
        onCancel={() => setOrderToDeliver(null)}
      />
    </div>
  );
};
