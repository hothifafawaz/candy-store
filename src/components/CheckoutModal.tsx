import React, { useState, useEffect } from 'react';
import { CartItem, OrderDetails, User, PaymentMethodConfig } from '../types';
import { X, Check, ShieldCheck, Truck, CreditCard, Phone, MapPin, Building, Smartphone, Send, ArrowRight, Printer, User as UserIcon } from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  discountAmount: number;
  deliveryFee?: number;
  freeShippingThreshold?: number;
  paymentMethods?: PaymentMethodConfig[];
  currentUser?: User | null;
  onLoginSuccess?: (user: User) => void;
  onCompleteOrder: (order: OrderDetails) => void;
  onViewOrders?: () => void;
  isFullPage?: boolean;
}

const BISHA_DISTRICTS = [
  'حي الخالدية', 'حي النزهة', 'حي الورود', 'وسط المدينة (السوق)', 
  'حي المطاردة', 'حي المساعدية', 'حي شذى', 'حي عسير', 'حي الملك فهد', 'منطقة أخرى ببيشة'
];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  discountAmount,
  deliveryFee = 25,
  freeShippingThreshold = 200,
  paymentMethods = [],
  currentUser,
  onLoginSuccess,
  onCompleteOrder,
  onViewOrders,
  isFullPage = false,
}) => {
  const [step, setStep] = useState<'details' | 'success'>('details');
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone ? currentUser.phone.replace('+966', '').replace(/\D/g, '') : '0500000000');
  const [city] = useState('مدينة بيشة 🌴');
  const [district, setDistrict] = useState(currentUser?.district?.replace(' - بيشة', '') || 'حي الخالدية');
  const [address, setAddress] = useState('');
  
  // Available Payment Methods Filter
  const enabledPaymentMethods = (paymentMethods.length > 0 ? paymentMethods : [
    { id: 'applepay', nameAr: 'Apple Pay 🍏', nameEn: 'Apple Pay', descriptionAr: 'دفع فوري وآمن', extraFee: 0, enabled: true },
    { id: 'mada', nameAr: 'بطاقة مدى Mada 💳', nameEn: 'Mada', descriptionAr: 'بطاقات البنوك السعودية', extraFee: 0, enabled: true },
    { id: 'tabby', nameAr: 'تابي Tabby 💚', nameEn: 'Tabby', descriptionAr: '4 دفعات بدون فوائد', extraFee: 0, enabled: true },
    { id: 'tamara', nameAr: 'تمارا Tamara 🧡', nameEn: 'Tamara', descriptionAr: 'قسمها على 4 أجزاء', extraFee: 0, enabled: true },
    { id: 'cod', nameAr: 'الدفع عند الاستلام 💵', nameEn: 'Cash on Delivery', descriptionAr: 'الدفع نقداً أو بالشبكة', extraFee: 10, enabled: true },
  ]).filter(p => p.enabled);

  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('applepay');

  // Auto-switch payment ID if previously selected is disabled
  useEffect(() => {
    if (enabledPaymentMethods.length > 0 && !enabledPaymentMethods.some(p => p.id === selectedPaymentId)) {
      setSelectedPaymentId(enabledPaymentMethods[0].id);
    }
  }, [paymentMethods, selectedPaymentId]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderDetails | null>(null);
  const [saveAddressForFuture, setSaveAddressForFuture] = useState(true);
  const [selectedAddrId, setSelectedAddrId] = useState<string | null>(null);

  // Required Account Creation / Login state for unauthenticated checkout
  const [accountPassword, setAccountPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [authError, setAuthError] = useState('');

  // Quick Sign-In state for retrieving saved addresses right after confirming basket
  const [showQuickLogin, setShowQuickLogin] = useState(false);
  const [quickLoginPhone, setQuickLoginPhone] = useState('');
  const [quickLoginPass, setQuickLoginPass] = useState('');
  const [quickLoginError, setQuickLoginError] = useState('');

  const handleQuickLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickLoginError('');
    if (!quickLoginPhone.trim()) {
      setQuickLoginError('يرجى إدخال رقم الجوال المسجل');
      return;
    }
    if (!quickLoginPass.trim()) {
      setQuickLoginError('يرجى إدخال كلمة المرور');
      return;
    }

    const savedRegStr = localStorage.getItem('candyworld_bisha_registered_user');
    let matchedUser: User | null = null;
    if (savedRegStr) {
      try {
        const parsed: User = JSON.parse(savedRegStr);
        if (parsed.phone.includes(quickLoginPhone.trim())) {
          matchedUser = parsed;
        }
      } catch (err) {}
    }

    if (!matchedUser) {
      const genUserStr = localStorage.getItem('candyworld_bisha_user');
      if (genUserStr) {
        try {
          const parsed: User = JSON.parse(genUserStr);
          if (parsed.phone.includes(quickLoginPhone.trim())) {
            matchedUser = parsed;
          }
        } catch (err) {}
      }
    }

    const cleanP = quickLoginPhone.trim().replace(/\D/g, '');
    if (!matchedUser) {
      matchedUser = {
        id: `user-${Date.now()}`,
        name: fullName.trim() || 'عميل كاندي وورلد',
        phone: quickLoginPhone.startsWith('+966') ? quickLoginPhone : `+966${cleanP}`,
        email: `${cleanP}@bisha-candy.com`,
        district: district.includes('بيشة') ? district : `${district} - بيشة`,
        role: 'customer',
        createdAt: new Date().toLocaleDateString('ar-SA'),
      };
    }

    localStorage.setItem('candyworld_bisha_user', JSON.stringify(matchedUser));
    if (onLoginSuccess) onLoginSuccess(matchedUser);

    setFullName(matchedUser.name);
    setPhone(cleanP);

    const userAddrs = matchedUser.savedAddresses || [];
    if (userAddrs.length > 0) {
      handleSelectSavedAddress(userAddrs[0]);
    } else {
      const list = getSavedAddressesList();
      if (list.length > 0) handleSelectSavedAddress(list[0]);
    }

    setShowQuickLogin(false);
  };

  useEffect(() => {
    if (currentUser) {
      if (currentUser.name) setFullName(currentUser.name);
      if (currentUser.phone) {
        const cleanP = currentUser.phone.replace('+966', '').replace(/\D/g, '');
        if (cleanP) setPhone(cleanP);
      }
      if (currentUser.district) {
        const distName = currentUser.district.replace(' - بيشة', '');
        if (BISHA_DISTRICTS.includes(distName)) setDistrict(distName);
      }
      if (currentUser.addressDetails) {
        setAddress(currentUser.addressDetails);
      }
    }
  }, [currentUser]);

  const getUserAddressKey = (user: User | null, currentPhone: string) => {
    const p = user?.phone || currentPhone;
    const cleanPhone = p ? p.replace(/\D/g, '') : '';
    if (cleanPhone) return `candyworld_saved_addresses_user_${cleanPhone}`;
    if (user?.name) return `candyworld_saved_addresses_user_${user.name.trim().toLowerCase().replace(/\s+/g, '_')}`;
    return null;
  };

  const getSavedAddressesList = () => {
    if (!currentUser && !phone) return [];
    
    const key = getUserAddressKey(currentUser, phone);
    const fromUser = currentUser?.savedAddresses || [];
    let fromStorage: any[] = [];
    if (key) {
      try {
        const saved = localStorage.getItem(key);
        fromStorage = saved ? JSON.parse(saved) : [];
      } catch (e) {
        fromStorage = [];
      }
    }

    const resultList: any[] = [];
    const seenAddresses = new Set<string>();

    // Always include primary account address if available
    if (currentUser && currentUser.district) {
      const primaryKey = `${currentUser.district.replace(' - بيشة', '').trim()}_${(currentUser.addressDetails || '').trim()}`.toLowerCase();
      seenAddresses.add(primaryKey);
      resultList.push({
        id: 'primary-account-addr',
        title: currentUser.mainAddressTitle ? `${currentUser.mainAddressTitle} (أساسي) ⭐️` : 'الرئيسي (الحساب) ⭐️',
        district: currentUser.district,
        address: currentUser.addressDetails || '',
        isDefault: true,
      });
    }

    [...fromUser, ...fromStorage].forEach((item) => {
      if (!item || !item.district) return;
      const dist = item.district.replace(' - بيشة', '').trim();
      const addrStr = (item.address || item.addressDetails || '').trim();
      const itemKey = `${dist}_${addrStr}`.toLowerCase();

      if (!seenAddresses.has(itemKey) && !item.isDefault && item.id !== 'primary-account-addr') {
        seenAddresses.add(itemKey);
        resultList.push(item);
      }
    });

    return resultList;
  };

  const savedAddressesList = getSavedAddressesList();

  const handleSelectSavedAddress = (savedAddr: any) => {
    if (savedAddr.district) {
      const distName = savedAddr.district.replace(' - بيشة', '');
      if (BISHA_DISTRICTS.includes(distName)) setDistrict(distName);
    }
    const fullAddrText = savedAddr.address || savedAddr.addressDetails || '';
    if (fullAddrText) {
      setAddress(fullAddrText);
    }
    setSelectedAddrId(savedAddr.id);
  };

  if (!isOpen) return null;

  const selectedPaymentObj = enabledPaymentMethods.find(p => p.id === selectedPaymentId) || enabledPaymentMethods[0];
  const paymentFee = selectedPaymentObj ? selectedPaymentObj.extraFee : 0;

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingFee = subtotal >= freeShippingThreshold ? 0 : deliveryFee;
  const total = subtotal - discountAmount + shippingFee + paymentFee;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setAuthError('يرجى تعبئة جميع بيانات التسليم الموضحة (الاسم، رقم الجوال والعنوان)');
      return;
    }

    // Require account creation or sign in if customer is not logged in
    let activeUser = currentUser;

    if (!activeUser) {
      if (!accountPassword.trim()) {
        setAuthError('النظام يتطلب إنشاء حساب أو تسجيل الدخول لتأكيد وتوثيق طلبك. يرجى إدخال كلمة المرور.');
        return;
      }

      if (accountPassword.trim().length < 3) {
        setAuthError('كلمة المرور يجب أن تتكون من 3 خانات أو أكثر.');
        return;
      }

      if (authMode === 'signup') {
        const cleanP = phone.replace(/\D/g, '');
        const fullDistrict = district.includes('بيشة') ? district : `${district} - بيشة`;
        const newUser: User = {
          id: `user-registered-${Date.now()}`,
          name: fullName.trim(),
          phone: phone.startsWith('+966') ? phone : `+966${phone}`,
          email: `${cleanP}@bisha-candy.com`,
          district: fullDistrict,
          addressDetails: address.trim(),
          savedAddresses: address.trim() ? [
            {
              id: `addr-checkout-${Date.now()}`,
              title: 'المنزل (الرئيسي) 🏠',
              district: fullDistrict,
              address: address.trim(),
              isDefault: true,
            }
          ] : [],
          role: 'customer',
          createdAt: new Date().toLocaleDateString('ar-SA'),
        };
        activeUser = newUser;
        localStorage.setItem('candyworld_bisha_user', JSON.stringify(newUser));
        localStorage.setItem('candyworld_bisha_registered_user', JSON.stringify(newUser));
        if (onLoginSuccess) onLoginSuccess(newUser);
      } else {
        // Login mode
        const savedUserStr = localStorage.getItem('candyworld_bisha_registered_user');
        let matchedUser: User | null = null;
        if (savedUserStr) {
          try {
            const parsed: User = JSON.parse(savedUserStr);
            if (parsed.phone.includes(phone.trim())) {
              matchedUser = parsed;
            }
          } catch (err) {}
        }

        if (!matchedUser) {
          const cleanP = phone.replace(/\D/g, '');
          const fullDistrict = district.includes('بيشة') ? district : `${district} - بيشة`;
          matchedUser = {
            id: `user-${Date.now()}`,
            name: fullName.trim(),
            phone: phone.startsWith('+966') ? phone : `+966${phone}`,
            email: `${cleanP}@bisha-candy.com`,
            district: fullDistrict,
            addressDetails: address.trim(),
            savedAddresses: address.trim() ? [
              {
                id: `addr-checkout-${Date.now()}`,
                title: 'المنزل (الرئيسي) 🏠',
                district: fullDistrict,
                address: address.trim(),
                isDefault: true,
              }
            ] : [],
            role: 'customer',
            createdAt: new Date().toLocaleDateString('ar-SA'),
          };
        }
        activeUser = matchedUser;
        localStorage.setItem('candyworld_bisha_user', JSON.stringify(matchedUser));
        if (onLoginSuccess) onLoginSuccess(matchedUser);
      }
    }

    setIsSubmitting(true);

    setTimeout(() => {
      if (saveAddressForFuture && address.trim()) {
        const newAddr = {
          id: `addr-${Date.now()}`,
          title: 'عنوان التوصيل 📍',
          district,
          address: address.trim(),
        };
        try {
          const key = getUserAddressKey(activeUser, phone);
          const currentSaved = getSavedAddressesList();
          if (!currentSaved.some(a => a.address === address.trim() && a.district === district)) {
            const updatedList = [...currentSaved, newAddr];
            if (key) {
              localStorage.setItem(key, JSON.stringify(updatedList));
            }
            if (activeUser) {
              const updatedUser = {
                ...activeUser,
                savedAddresses: [...(activeUser.savedAddresses || []), newAddr]
              };
              localStorage.setItem('candyworld_bisha_user', JSON.stringify(updatedUser));
              if (onLoginSuccess) onLoginSuccess(updatedUser);
            }
          }
        } catch (e) {
          // ignore error
        }
      }

      const orderNum = `CW-${Math.floor(100000 + Math.random() * 900000)}`;
      const newOrder: OrderDetails = {
        orderId: orderNum,
        customerName: fullName,
        phone: `+966${phone}`,
        city,
        district,
        address,
        items: cartItems,
        subtotal,
        discount: discountAmount,
        shippingFee,
        paymentFee,
        total,
        paymentMethod: selectedPaymentObj?.nameAr || 'الدفع عند الاستلام 💵',
        status: 'received',
        createdAt: new Date().toLocaleDateString('ar-SA', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
      };

      setCreatedOrder(newOrder);
      onCompleteOrder(newOrder);
      setIsSubmitting(false);
      setStep('success');
    }, 1200);
  };

  const handleShareWhatsApp = () => {
    if (!createdOrder) return;
    const text = `مرحباً كاندي وورلد! 🍬%0Aأحتاج مساعدة / إبلاغ عن مشكلة بخصوص الطلب رقم *${createdOrder.orderId}*%0Aالاسم: ${createdOrder.customerName}%0Aالعنوان: ${createdOrder.address} - ${createdOrder.district}`;
    window.open(`https://wa.me/966500000000?text=${text}`, '_blank');
  };

  if (!isOpen && !isFullPage) return null;

  const checkoutFormContent = (
    <div className="space-y-6">
      {step === 'details' ? (
          <form onSubmit={handleSubmitOrder} className="p-6 space-y-6">
            
            {/* Customer Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                <MapPin className="w-4 h-4 text-pink-600" />
                <span>بيانات التوصيل والتسليم المباشر (خدمة حصرية لمدينة بيشة 🌴)</span>
              </h3>

              {/* Option to Sign In and retrieve saved addresses for unauthenticated users */}
              {!currentUser && (
                <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 p-3.5 rounded-2xl border border-pink-200 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🔑</span>
                      <div>
                        <h4 className="text-xs font-black text-purple-950">
                          لديك حساب سابق في المتجر؟
                        </h4>
                        <p className="text-[11px] text-pink-700 font-medium">
                          تسجيل الدخول لاسترجاع بياناتك وعناوينك المحفوظة للاختيار المباشر!
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowQuickLogin(!showQuickLogin);
                        setQuickLoginError('');
                      }}
                      className="bg-pink-600 hover:bg-pink-700 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-xl transition cursor-pointer shadow-2xs shrink-0"
                    >
                      {showQuickLogin ? 'إغلاق الدخول' : 'تسجيل الدخول لاسترجاع العناوين 📍'}
                    </button>
                  </div>

                  {showQuickLogin && (
                    <div className="bg-white p-3.5 rounded-xl border border-pink-200 space-y-2.5 mt-2 animate-fadeIn">
                      <div className="grid sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-gray-700 block">رقم الجوال المسجل *</label>
                          <input
                            type="tel"
                            placeholder="0500000000"
                            value={quickLoginPhone}
                            onChange={(e) => setQuickLoginPhone(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-800 font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-gray-700 block">كلمة المرور *</label>
                          <input
                            type="password"
                            placeholder="كلمة المرور"
                            value={quickLoginPass}
                            onChange={(e) => setQuickLoginPass(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-800 font-mono"
                          />
                        </div>
                      </div>

                      {quickLoginError && (
                        <p className="text-[11px] text-rose-600 font-bold bg-rose-50 p-1.5 rounded-lg border border-rose-200">
                          ⚠️ {quickLoginError}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleQuickLoginSubmit}
                        className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white text-xs font-black py-2 rounded-lg transition cursor-pointer shadow-2xs"
                      >
                        دخول واستدعاء عناوين حسابي 📍✨
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Saved Addresses Quick Selector */}
              {savedAddressesList.length > 0 && (
                <div className="bg-pink-50/80 p-3.5 rounded-2xl border border-pink-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-pink-950 flex items-center gap-1">
                      <span>📍 عناوينك المحفوظة (اختر للتعبئة المباشرة):</span>
                    </span>
                    <span className="text-[10px] text-pink-700 bg-pink-100 font-bold px-2 py-0.5 rounded-full">
                      {savedAddressesList.length} عنوان
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2">
                    {savedAddressesList.map((sa) => {
                      const fullAddrDetails = sa.address || sa.addressDetails || '';
                      const isSelected = selectedAddrId === sa.id || (address && address === fullAddrDetails);

                      return (
                        <button
                          key={sa.id}
                          type="button"
                          onClick={() => handleSelectSavedAddress(sa)}
                          className={`text-right p-3 rounded-xl border transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                            isSelected
                              ? 'bg-gradient-to-br from-pink-600 to-rose-600 text-white border-pink-600 shadow-sm ring-2 ring-pink-300'
                              : 'bg-white text-gray-800 border-pink-200/80 hover:border-pink-400 hover:bg-pink-50/40'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-black text-xs flex items-center gap-1">
                                <span>{sa.title || 'عنوان'}</span>
                              </span>
                            </div>

                            <div className={`text-[11px] font-bold mt-1 px-2 py-1 rounded-lg border flex items-center gap-1 ${
                              isSelected
                                ? 'bg-white/20 text-white border-white/30'
                                : 'bg-pink-100/90 text-pink-900 border-pink-200'
                            }`}>
                              <span className="shrink-0">📍 الحي (المنطقة):</span>
                              <span className="font-black text-xs truncate">{sa.district}</span>
                            </div>

                            {fullAddrDetails ? (
                              <p className={`text-[11px] mt-1.5 leading-relaxed font-medium break-words ${
                                isSelected ? 'text-pink-50' : 'text-gray-600'
                              }`}>
                                🏠 <span className="font-bold">التفاصيل:</span> {fullAddrDetails}
                              </p>
                            ) : (
                              <p className={`text-[10px] mt-1 font-medium ${
                                isSelected ? 'text-pink-100' : 'text-amber-700'
                              }`}>
                                ⚠️ لا توجد تفاصيل تفصيلية للشارع
                              </p>
                            )}
                          </div>

                          {isSelected && (
                            <span className="text-[10px] font-black text-pink-100 bg-white/20 px-2 py-0.5 rounded-md text-center mt-1">
                              ✓ العنوان المحدد حالياً
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">الاسم الكامل *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: محمد الغامدي"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-pink-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">رقم الجوال *</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl overflow-hidden px-3 py-2">
                    <span className="text-xs font-mono font-bold text-gray-500 pl-2 border-l border-gray-200">
                      +966
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="500000000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-transparent text-xs text-gray-800 focus:outline-none pr-2 font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">المدينة المستهدفة *</label>
                  <div className="w-full bg-pink-50 border border-pink-200 rounded-xl px-3 py-2 text-xs font-bold text-pink-900 flex items-center justify-between">
                    <span>مدينة بيشة 🌴</span>
                    <span className="text-[10px] bg-pink-200/80 text-pink-800 px-2 py-0.5 rounded-md">توصيل خاص</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700">📍 الحي بمدينة بيشة (المنطقة) *</label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-pink-500 font-medium"
                  >
                    {BISHA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-700">العنوان التفصيلي (اسم الشارع / رقم المنزل) *</label>
                <input
                  type="text"
                  required
                  placeholder="شارع الملك فهد، منزل رقم 12"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-pink-500"
                />
              </div>

              {/* Auto Save Address Checkbox */}
              <div className="flex items-center gap-2 pt-0.5">
                <input
                  type="checkbox"
                  id="saveAddrCheck"
                  checked={saveAddressForFuture}
                  onChange={(e) => setSaveAddressForFuture(e.target.checked)}
                  className="w-4 h-4 text-pink-600 rounded border-gray-300 focus:ring-pink-500 cursor-pointer"
                />
                <label htmlFor="saveAddrCheck" className="text-xs font-bold text-gray-800 cursor-pointer select-none">
                  حفظ هذا العنوان في عناويني المحفوظة لسرعة السداد والطلب مستقبلاً 💾
                </label>
              </div>

              {/* Required Account Creation / Verification Section */}
              {currentUser ? (
                <div className="bg-emerald-50/90 p-3.5 rounded-2xl border border-emerald-200/80 flex items-center justify-between text-xs shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                      ✓
                    </div>
                    <div>
                      <span className="font-extrabold text-emerald-950 block">حساب موثّق: {currentUser.name}</span>
                      <span className="text-[10px] text-emerald-700 font-bold">{currentUser.phone}</span>
                    </div>
                  </div>
                  <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-3 py-1 rounded-full shadow-2xs">
                    مرتبط بالحساب 👤
                  </span>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 p-4 rounded-2xl border border-pink-200 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-pink-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                        🔐
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-purple-950">
                          {authMode === 'signup' ? 'إنشاء حساب لتثبيت وتوثيق طلبك' : 'تسجيل الدخول لحسابك لتأكيد الطلب'}
                        </h4>
                        <p className="text-[11px] text-pink-700 font-medium">
                          {authMode === 'signup'
                            ? 'نظام المتجر يتطلب حساباً برقم جوالك لربط شحنتك وتتبعها تلقائياً'
                            : 'أدخل كلمة مرور حسابك المسجل لإتمام الطلب'}
                        </p>
                      </div>
                    </div>

                    <div className="flex bg-white/90 p-0.5 rounded-xl border border-pink-200 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setAuthMode('signup')}
                        className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                          authMode === 'signup' ? 'bg-pink-600 text-white shadow-2xs font-black' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        حساب جديد
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMode('login')}
                        className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                          authMode === 'login' ? 'bg-pink-600 text-white shadow-2xs font-black' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        تسجيل دخول
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-800 flex items-center justify-between">
                      <span>كلمة المرور للحساب *</span>
                      <span className="text-[10px] text-pink-600 font-bold">مطلوبة لتوثيق وتأكيد الطلب</span>
                    </label>
                    <input
                      type="password"
                      required
                      placeholder={authMode === 'signup' ? 'أدخل كلمة مرور جديدة لحسابك (مثال: 123456)' : 'أدخل كلمة مرور حسابك المسجل'}
                      value={accountPassword}
                      onChange={(e) => setAccountPassword(e.target.value)}
                      className="w-full bg-white border border-pink-200 rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-pink-500 font-mono"
                    />
                  </div>

                  {authError && (
                    <p className="text-[11px] text-rose-600 font-extrabold bg-rose-50 p-2 rounded-xl border border-rose-200">
                      ⚠️ {authError}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-gray-900 flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-pink-600" />
                  <span>وسيلة الدفع الآمنة المتاحة</span>
                </div>
                {selectedPaymentObj && selectedPaymentObj.extraFee > 0 && (
                  <span className="text-[10px] text-amber-800 bg-amber-100 font-extrabold px-2 py-0.5 rounded-full border border-amber-200">
                    +{selectedPaymentObj.extraFee} ر.س رسوم إضافية
                  </span>
                )}
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {enabledPaymentMethods.map((p) => {
                  const isSelected = selectedPaymentId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPaymentId(p.id)}
                      className={`p-3 rounded-2xl border text-right transition cursor-pointer flex flex-col justify-between gap-1 relative ${
                        isSelected
                          ? 'border-pink-600 bg-pink-50 text-pink-900 font-extrabold shadow-sm ring-1 ring-pink-500'
                          : 'border-gray-200 hover:border-pink-200 text-gray-700 bg-white'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold">{p.nameAr}</div>
                        <div className="text-[10px] text-gray-500 font-normal mt-0.5">{p.descriptionAr}</div>
                      </div>

                      {p.extraFee > 0 ? (
                        <div className="text-[10px] bg-amber-100 text-amber-900 font-extrabold px-2 py-0.5 rounded-full inline-block mt-1.5 self-start border border-amber-200">
                          +{p.extraFee} ر.س رسوم إضافية
                        </div>
                      ) : (
                        <div className="text-[10px] text-emerald-600 font-bold mt-1.5">
                          بدون رسوم ⚡
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Order Summary Strip */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>المنتجات ({cartItems.length}):</span>
                <span className="font-mono">{subtotal} ر.س</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>الخصم المطبق:</span>
                  <span className="font-mono">-{discountAmount} ر.س</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>رسوم التوصيل:</span>
                <span className="font-mono">{shippingFee === 0 ? 'مجاني 🎉' : `${shippingFee} ر.س`}</span>
              </div>
              {paymentFee > 0 && (
                <div className="flex justify-between text-amber-800 font-bold bg-amber-50 p-2 rounded-xl border border-amber-200">
                  <span>رسوم وسيلة الدفع ({selectedPaymentObj?.nameAr}):</span>
                  <span className="font-mono">+{paymentFee} ر.س</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-gray-900 pt-2 border-t border-gray-200">
                <span>المبلغ الإجمالي النهائي:</span>
                <span className="font-mono text-pink-600">{total} ر.س</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-black text-sm shadow-md shadow-pink-200 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>جاري معالجة الطلب الآمن...</span>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5 text-emerald-300" />
                  <span>تأكيد ودفع الطلب النهائي ({total} ر.س)</span>
                </>
              )}
            </button>

          </form>
        ) : (
          /* Step 2: Success Receipt View */
          <div className="p-6 space-y-6 text-center">
            
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md border-4 border-emerald-50">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-2xl font-black text-gray-900">تم تأكيد طلبك بنجاح! 🎉</h3>
              <p className="text-xs text-gray-600 max-w-md mx-auto">
                شكراً لطلبك من كاندي وورلد! تم تسجيل الطلب رقم <span className="font-mono font-black text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md">{createdOrder?.orderId}</span> وتخزينه تلقائياً في سجل طلباتك لسهولة التتبع.
              </p>
            </div>

            {/* Receipt Box */}
            <div className="bg-pink-50/50 p-5 rounded-3xl border border-pink-100 text-right text-xs space-y-3 shadow-2xs">
              <div className="flex justify-between font-bold border-b border-pink-100 pb-2 text-[#4a2c2a]">
                <span>الاسم: {createdOrder?.customerName}</span>
                <span>المدينة: {createdOrder?.city}</span>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-gray-700 block">العنوان:</span>
                <p className="text-gray-600 font-medium">{createdOrder?.address} - {createdOrder?.district}</p>
              </div>

              <div className="space-y-1 pt-2 border-t border-pink-100">
                <span className="font-bold text-gray-700 block">المنتجات المطلوبة:</span>
                <ul className="space-y-1">
                  {createdOrder?.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between text-gray-600 font-medium">
                      <span>• {i.product.nameAr} (x{i.quantity})</span>
                      <span className="font-mono font-bold text-gray-800">{i.product.price * i.quantity} ر.س</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-between font-black text-sm text-pink-700 pt-2 border-t border-pink-200">
                <span>الإجمالي المدفوع:</span>
                <span className="font-mono font-extrabold text-base">{createdOrder?.total} ر.س</span>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                onClick={() => {
                  if (onViewOrders) {
                    onViewOrders();
                  } else {
                    onClose();
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-extrabold py-3.5 px-5 rounded-2xl shadow-md transition cursor-pointer text-xs"
              >
                <Truck className="w-4 h-4" />
                <span>تتبع حالة الطلب وسجل المشتريات 📦</span>
              </button>

              <button
                onClick={onClose}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-extrabold text-xs py-3.5 px-6 rounded-2xl transition cursor-pointer"
              >
                متابعة التسوق 🛒
              </button>
            </div>

            {/* Optional Customer Support Section via WhatsApp (For Problems/Help Only) */}
            <div className="pt-4 border-t border-gray-100">
              <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-right">
                <div className="text-xs">
                  <span className="font-black text-amber-950 block">⚠️ هل تواجه أي مشكلة أو تحتاج مساعدة في الطلب؟</span>
                  <span className="text-[11px] text-amber-800 font-medium">الطلب مضاف ومحفوظ تلقائياً! تواصل معنا فقط إذا واجهتك أي مشكلة</span>
                </div>

                <button
                  onClick={handleShareWhatsApp}
                  className="shrink-0 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>الإبلاغ عن مشكلة في الطلب (واتساب) 💬</span>
                </button>
              </div>
            </div>

          </div>
        )}
    </div>
  );

  if (isFullPage) {
    return (
      <div className="min-h-screen bg-[#fff5f7] text-[#4a2c2a] dir-rtl pb-20 animate-fadeIn font-sans">
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-30 bg-gradient-to-r from-pink-700 via-rose-600 to-pink-700 text-white shadow-xl border-b border-pink-500/80">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
                💳
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-black text-white">
                  {step === 'details' ? 'إتمام شحن وتأكيد الطلب 🚚' : 'تم استلام طلبك بنجاح! 🎉'}
                </h1>
                <p className="text-xs text-pink-100 font-medium">
                  {step === 'details' ? 'أدخل معلومات الشحن ببيشة وحدد وسيلة الدفع المفضلة' : `رقم الطلب الخاص بك: ${createdOrder?.orderId}`}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-white text-pink-700 hover:bg-pink-50 rounded-xl text-xs sm:text-sm font-black transition shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة للمتجر 🛍️</span>
            </button>
          </div>
        </div>

        {/* Page Container */}
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="bg-white/95 backdrop-blur-2xl rounded-[32px] overflow-hidden shadow-2xl border border-pink-100 text-[#4a2c2a]">
            {checkoutFormContent}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md dir-rtl animate-fadeIn">
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl relative border border-pink-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-600 to-purple-600 text-white p-5 rounded-t-3xl flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-lg">
              {step === 'details' ? 'إتمام شحن وتأكيد الطلب 🚚' : 'تم استلام طلبك بنجاح! 🎉'}
            </h2>
            <p className="text-xs text-pink-100 mt-0.5">
              {step === 'details' ? 'أدخل معلومات الشحن وحدد وسيلة الدفع المفضلة' : `رقم الطلب الخاص بك: ${createdOrder?.orderId}`}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {checkoutFormContent}

      </div>
    </div>
  );
};
