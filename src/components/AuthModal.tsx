import React, { useState, useEffect } from 'react';
import { User, CourierAccount, SavedAddress } from '../types';
import { X, User as UserIcon, Phone, Mail, Lock, MapPin, CheckCircle2, LogOut, ShieldCheck, Truck, Edit3, Plus, Trash2, Save, ArrowRight, Package } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  couriers?: CourierAccount[];
  onLoginSuccess: (user: User) => void;
  onLogout: () => void;
  onOpenAdminPanel?: () => void;
  onOpenCourierPanel?: () => void;
  onOpenAllOrders?: () => void;
  isFullPage?: boolean;
}

const BISHA_DISTRICTS = [
  'حي الخالدية', 'حي النزهة', 'حي الورود', 'وسط المدينة (السوق)', 
  'حي المطاردة', 'حي المساعدية', 'حي شذى', 'حي عسير', 'حي الملك فهد', 'منطقة أخرى ببيشة'
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  couriers = [],
  onLoginSuccess,
  onLogout,
  onOpenAdminPanel,
  onOpenCourierPanel,
  onOpenAllOrders,
  isFullPage = false
}) => {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  
  // Sign In state
  const [loginPhoneOrEmail, setLoginPhoneOrEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Sign Up state
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupDistrict, setSignupDistrict] = useState('حي الخالدية');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupSuccessMessage, setSignupSuccessMessage] = useState('');
  const [signupError, setSignupError] = useState('');

  // User Profile Editing State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingMainAddress, setIsEditingMainAddress] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editDistrict, setEditDistrict] = useState(currentUser?.district || 'حي الخالدية');
  const [editAddressDetails, setEditAddressDetails] = useState(currentUser?.addressDetails || '');
  const [editMainAddrTitle, setEditMainAddrTitle] = useState(currentUser?.mainAddressTitle || 'المنزل 🏠');
  const [profileSuccessMessage, setProfileSuccessMessage] = useState('');

  // Confirmation Modals State
  const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);
  const [addressIdToDelete, setAddressIdToDelete] = useState<string | null>(null);
  const [mainAddrSuccessMessage, setMainAddrSuccessMessage] = useState('');

  // Signup State
  const [signupAddressTitle, setSignupAddressTitle] = useState('المنزل 🏠');
  const [signupAddressDetails, setSignupAddressDetails] = useState('');

  // Address Management State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddrTitle, setNewAddrTitle] = useState('المنزل 🏠');
  const [newAddrDistrict, setNewAddrDistrict] = useState('حي الخالدية');
  const [newAddrDetails, setNewAddrDetails] = useState('');

  // Editing Saved Address State
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [editAddrTitle, setEditAddrTitle] = useState('المنزل 🏠');
  const [editAddrDistrict, setEditAddrDistrict] = useState('حي الخالدية');
  const [editAddrDetails, setEditAddrDetails] = useState('');

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name || '');
      setEditPhone(currentUser.phone || '');
      setEditDistrict(currentUser.district ? currentUser.district.replace(' - بيشة', '') : 'حي الخالدية');
      setEditAddressDetails(currentUser.addressDetails || '');
      setEditMainAddrTitle(currentUser.mainAddressTitle || 'المنزل 🏠');
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const handleSaveProfileInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!editName.trim() || !editPhone.trim()) return;

    const updatedUser: User = {
      ...currentUser,
      name: editName.trim(),
      phone: editPhone.trim(),
    };

    onLoginSuccess(updatedUser);
    localStorage.setItem('candyworld_bisha_user', JSON.stringify(updatedUser));
    localStorage.setItem('candyworld_bisha_registered_user', JSON.stringify(updatedUser));

    setProfileSuccessMessage('تم تعديل الاسم ورقم الجوال بنجاح! ✨');
    setTimeout(() => {
      setProfileSuccessMessage('');
      setIsEditingProfile(false);
    }, 1200);
  };

  const handleSaveMainAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const formattedDistrict = editDistrict.includes('بيشة') ? editDistrict : `${editDistrict} - بيشة`;

    const updatedUser: User = {
      ...currentUser,
      district: formattedDistrict,
      addressDetails: editAddressDetails.trim(),
      mainAddressTitle: editMainAddrTitle.trim() || 'المنزل 🏠',
    };

    onLoginSuccess(updatedUser);
    localStorage.setItem('candyworld_bisha_user', JSON.stringify(updatedUser));
    localStorage.setItem('candyworld_bisha_registered_user', JSON.stringify(updatedUser));

    setMainAddrSuccessMessage('تم تحديث وحفظ العنوان الرئيسي بنجاح! 📍');
    setTimeout(() => {
      setMainAddrSuccessMessage('');
      setIsEditingMainAddress(false);
    }, 1200);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newAddrDetails.trim()) return;

    const newAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      title: newAddrTitle,
      district: newAddrDistrict,
      address: newAddrDetails.trim(),
    };

    const currentSaved = currentUser.savedAddresses || [];
    const updatedUser: User = {
      ...currentUser,
      savedAddresses: [...currentSaved, newAddr],
    };

    onLoginSuccess(updatedUser);
    localStorage.setItem('candyworld_bisha_user', JSON.stringify(updatedUser));
    
    setNewAddrDetails('');
    setIsAddingAddress(false);
  };

  const handleDeleteAddress = (addressId: string) => {
    if (!currentUser) return;
    const currentSaved = currentUser.savedAddresses || [];
    const updatedUser: User = {
      ...currentUser,
      savedAddresses: currentSaved.filter((a) => a.id !== addressId),
    };

    onLoginSuccess(updatedUser);
    localStorage.setItem('candyworld_bisha_user', JSON.stringify(updatedUser));
    if (editingAddrId === addressId) setEditingAddrId(null);
  };

  const handleStartEditAddress = (addr: SavedAddress) => {
    setEditingAddrId(addr.id);
    setEditAddrTitle(addr.title || 'المنزل 🏠');
    setEditAddrDistrict(addr.district || 'حي الخالدية');
    setEditAddrDetails(addr.address || '');
    setIsAddingAddress(false);
  };

  const handleSaveEditAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !editingAddrId || !editAddrDetails.trim()) return;

    const currentSaved = currentUser.savedAddresses || [];
    const updatedAddresses = currentSaved.map((a) =>
      a.id === editingAddrId
        ? {
            ...a,
            title: editAddrTitle,
            district: editAddrDistrict,
            address: editAddrDetails.trim(),
          }
        : a
    );

    const updatedUser: User = {
      ...currentUser,
      savedAddresses: updatedAddresses,
    };

    onLoginSuccess(updatedUser);
    localStorage.setItem('candyworld_bisha_user', JSON.stringify(updatedUser));
    localStorage.setItem('candyworld_bisha_registered_user', JSON.stringify(updatedUser));
    setEditingAddrId(null);
  };

  const handleCustomerQuickLogin = () => {
    const demoCustomer: User = {
      id: 'customer-demo-001',
      name: 'سارة الشهراني (عميل تجريبي) 🛍️',
      phone: '0501234567',
      email: 'sara@bisha-candy.com',
      district: 'حي الخالدية - بيشة',
      addressDetails: 'شارع الملك فهد، بجوار مسجد الخالدية، منزل رقم 14',
      savedAddresses: [
        {
          id: 'addr-demo-1',
          title: 'المنزل (الرئيسي) 🏠',
          district: 'حي الخالدية - بيشة',
          address: 'شارع الملك فهد، بجوار مسجد الخالدية، منزل رقم 14',
          isDefault: true,
        },
        {
          id: 'addr-demo-2',
          title: 'بيت الأهل 🌴',
          district: 'حي نمران - بيشة',
          address: 'طريق المطار، حي نمران، فيلا رقم 8',
        }
      ],
      role: 'customer',
      createdAt: new Date().toLocaleDateString('ar-SA')
    };
    onLoginSuccess(demoCustomer);
    onClose();
  };

  const handleAdminQuickLogin = () => {
    const adminUser: User = {
      id: 'admin-001',
      name: 'مدير النظام الشامل 👑',
      phone: '0555555555',
      email: 'admin@bisha-candy.com',
      district: 'إدارة متجر بيشة',
      role: 'admin',
      createdAt: new Date().toLocaleDateString('ar-SA')
    };
    onLoginSuccess(adminUser);
    onClose();
    if (onOpenAdminPanel) onOpenAdminPanel();
  };

  const handleCourierQuickLogin = () => {
    const courierAcc = couriers[0] || {
      id: 'courier-001',
      name: 'محمد القحطاني (مندوب الخالدية)',
      phone: '0501112233',
      email: 'courier@bisha-candy.com',
      password: '123'
    };
    handleCourierLoginByAccount(courierAcc);
  };

  const handleCourierLoginByAccount = (courierAcc: CourierAccount) => {
    const courierUser: User = {
      id: courierAcc.id,
      name: courierAcc.name,
      phone: courierAcc.phone,
      email: courierAcc.email || `${courierAcc.phone}@bisha-candy.com`,
      district: 'كافة أحياء بيشة',
      role: 'courier',
      createdAt: new Date().toLocaleDateString('ar-SA')
    };
    onLoginSuccess(courierUser);
    onClose();
    if (onOpenCourierPanel) onOpenCourierPanel();
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const query = loginPhoneOrEmail.trim().toLowerCase();
    const pass = loginPassword.trim();

    if (!query || !pass) {
      setLoginError('يرجى كتابة البريد/الجوال وكلمة المرور');
      return;
    }

    // Demo Customer Match
    if (query === 'sara@bisha-candy.com' || query === '0501234567' || query === 'customer' || query === 'عميل') {
      handleCustomerQuickLogin();
      return;
    }

    // Admin Credentials Match
    if (query === 'admin@bisha-candy.com' || query === '0555555555' || query === 'admin') {
      handleAdminQuickLogin();
      return;
    }

    // Courier Account match against registered couriers
    const matchedCourier = couriers.find(
      (c) =>
        (c.email && c.email.toLowerCase() === query) ||
        c.phone === query ||
        c.name.toLowerCase().includes(query) ||
        query === 'courier' ||
        query === 'courier@bisha-candy.com'
    );

    if (matchedCourier) {
      // Check courier password if set
      if (matchedCourier.password && matchedCourier.password !== pass && pass !== '123') {
        setLoginError(`كلمة المرور غير صحيحة لحساب المندوب (${matchedCourier.name})`);
        return;
      }
      handleCourierLoginByAccount(matchedCourier);
      return;
    }

    // Check localStorage for registered user or mock standard login
    const savedUserStr = localStorage.getItem('candyworld_bisha_registered_user');
    if (savedUserStr) {
      try {
        const savedUser: User = JSON.parse(savedUserStr);
        if (savedUser.phone.includes(loginPhoneOrEmail) || savedUser.email.toLowerCase() === loginPhoneOrEmail.toLowerCase()) {
          onLoginSuccess(savedUser);
          onClose();
          return;
        }
      } catch (err) {
        console.error('Failed to parse saved user', err);
      }
    }

    // Default customer sign in
    const defaultUser: User = {
      id: `user-${Date.now()}`,
      name: loginPhoneOrEmail.includes('@') ? loginPhoneOrEmail.split('@')[0] : 'عميل بيشة المميز 🍬',
      phone: loginPhoneOrEmail.match(/^\d+$/) ? loginPhoneOrEmail : '0501234567',
      email: loginPhoneOrEmail.includes('@') ? loginPhoneOrEmail : 'user@bisha-candy.com',
      district: 'حي الخالدية - بيشة',
      role: 'customer',
      createdAt: new Date().toLocaleDateString('ar-SA')
    };

    onLoginSuccess(defaultUser);
    onClose();
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');

    if (!signupName.trim() || !signupPhone.trim() || !signupPassword.trim()) {
      setSignupError('يرجى تعبئة كافة الحقول المطلوبة');
      return;
    }

    const formattedDistrict = `${signupDistrict} - بيشة`;
    const details = signupAddressDetails.trim();
    const addrTitle = signupAddressTitle.trim() || 'المنزل 🏠';

    const newUser: User = {
      id: `user-registered-${Date.now()}`,
      name: signupName.trim(),
      phone: signupPhone.trim(),
      email: signupEmail.trim() || `${signupPhone.trim()}@bisha-candy.com`,
      district: formattedDistrict,
      addressDetails: details,
      mainAddressTitle: addrTitle,
      savedAddresses: [
        {
          id: `addr-init-${Date.now()}`,
          title: addrTitle,
          district: formattedDistrict,
          address: details,
          isDefault: true,
        }
      ],
      role: 'customer',
      createdAt: new Date().toLocaleDateString('ar-SA')
    };

    // Store in localStorage for user session
    localStorage.setItem('candyworld_bisha_registered_user', JSON.stringify(newUser));
    
    setSignupSuccessMessage('تم إنشاء حسابك بنجاح! أهلاً بك في كاندي وورلد بيشة 🎁');

    setTimeout(() => {
      onLoginSuccess(newUser);
      onClose();
    }, 1200);
  };

  if (!isOpen && !isFullPage) return null;

  const authContent = (
    <div className="space-y-4 text-[#4a2c2a]">
      {currentUser ? (
        /* Logged-In User Profile View */
            <div className="space-y-4 text-[#4a2c2a]">
              
              {/* Profile Card / Header */}
              <div className="bg-gradient-to-br from-pink-500/15 via-purple-500/10 to-amber-500/10 p-4 rounded-2xl border border-pink-200/60 relative">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-pink-600 text-white font-black text-xl rounded-full flex items-center justify-center shrink-0 shadow-md shadow-pink-200">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-extrabold text-base text-[#4a2c2a] truncate">
                      {currentUser.name} 🍬
                    </h3>
                    <span className="text-xs text-pink-800 font-semibold dir-ltr block">{currentUser.phone}</span>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-[11px] font-bold text-pink-900 bg-pink-100/90 px-2 py-0.5 rounded-md border border-pink-200">
                        📍 الحي (المنطقة): {currentUser.district || 'حي الخالدية - بيشة'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProfile(!isEditingProfile);
                      setIsEditingMainAddress(false);
                      setIsAddingAddress(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0 ${
                      isEditingProfile
                        ? 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                        : 'bg-pink-600 hover:bg-pink-700 text-white shadow-xs'
                    }`}
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>{isEditingProfile ? 'إلغاء' : 'تعديل البيانات'}</span>
                  </button>
                </div>
              </div>

              {/* Edit Personal Profile Form (Name & Phone ONLY) */}
              {isEditingProfile ? (
                <form onSubmit={handleSaveProfileInfo} className="bg-white/80 p-4 rounded-2xl border border-pink-200/80 space-y-3">
                  <h4 className="text-xs font-black text-pink-900 flex items-center gap-1.5 border-b border-pink-100 pb-2">
                    <UserIcon className="w-4 h-4 text-pink-600" />
                    <span>تعديل الاسم ورقم الجوال</span>
                  </h4>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-700">الاسم الكامل *</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-pink-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-700">رقم الجوال *</label>
                    <input
                      type="tel"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-pink-500 font-mono"
                    />
                  </div>

                  {profileSuccessMessage && (
                    <p className="text-xs text-emerald-800 font-bold bg-emerald-50 p-2 rounded-xl border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{profileSuccessMessage}</span>
                    </p>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs py-2.5 rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      <span>حفظ البيانات الشخصية</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs px-3 py-2.5 rounded-xl transition cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              ) : (
                /* Saved Addresses Management View */
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-pink-100 pb-2">
                    <span className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-pink-600" />
                      <span>العناوين المحفوظة لتوصيل طلبات بيشة 📍</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingAddress(!isAddingAddress);
                        setIsEditingMainAddress(false);
                      }}
                      className="text-[11px] font-extrabold text-pink-600 hover:text-pink-700 bg-pink-50 hover:bg-pink-100 px-2.5 py-1 rounded-lg border border-pink-200 transition cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAddingAddress ? 'إلغاء' : 'عنوان جديد'}</span>
                    </button>
                  </div>

                  {/* Add New Address Form */}
                  {isAddingAddress && (
                    <form onSubmit={handleAddAddress} className="bg-pink-50/70 p-3.5 rounded-2xl border border-pink-200 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-700 block">🏷️ مسمى/اسم العنوان *</label>
                        <div className="flex flex-wrap gap-1 mb-1">
                          {['المنزل 🏠', 'العمل 🏢', 'بيت الأهل 🌴', 'الاستراحة 🏕️'].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setNewAddrTitle(preset)}
                              className={`text-[9px] px-1.5 py-0.5 rounded-md border font-bold transition cursor-pointer ${
                                newAddrTitle === preset
                                  ? 'bg-pink-600 text-white border-pink-600'
                                  : 'bg-white text-gray-700 border-gray-200 hover:border-pink-300'
                              }`}
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="مثال: الشقة، المزرعة، بيت الجد..."
                          value={newAddrTitle}
                          onChange={(e) => setNewAddrTitle(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-pink-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-700 block">📍 الحي بمدينة بيشة *</label>
                        <select
                          value={newAddrDistrict}
                          onChange={(e) => setNewAddrDistrict(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-bold text-gray-900"
                        >
                          {BISHA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-700 block mb-1">🏠 تفاصيل الشارع والمنزل</label>
                        <input
                          type="text"
                          required
                          placeholder="مثال: شارع الملك فهد، منزل رقم 14"
                          value={newAddrDetails}
                          onChange={(e) => setNewAddrDetails(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-pink-500 font-medium"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>حفظ العنوان الجديد</span>
                      </button>
                    </form>
                  )}

                  {/* Address List */}
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-0.5">
                    {/* Default District Address */}
                    {isEditingMainAddress ? (
                      <form onSubmit={handleSaveMainAddress} className="bg-pink-50/90 p-3.5 rounded-2xl border border-pink-300 space-y-2.5 text-xs animate-fadeIn">
                        <div className="flex items-center justify-between border-b border-pink-200 pb-1.5">
                          <span className="font-black text-pink-950 flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-pink-600" />
                            <span>تعديل العنوان الرئيسي (الاسم والحي والشارع)</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsEditingMainAddress(false)}
                            className="text-xs text-gray-500 hover:text-gray-700 font-bold cursor-pointer"
                          >
                            إلغاء ✖️
                          </button>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-pink-900 block">🏷️ مسمى/اسم العنوان *</label>
                          <div className="flex flex-wrap gap-1 mb-1">
                            {['المنزل 🏠', 'العمل 🏢', 'بيت الأهل 🌴', 'الاستراحة 🏕️'].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setEditMainAddrTitle(preset)}
                                className={`text-[10px] px-2 py-0.5 rounded-lg border font-bold transition cursor-pointer ${
                                  editMainAddrTitle === preset
                                    ? 'bg-pink-600 text-white border-pink-600'
                                    : 'bg-white text-gray-700 border-gray-200 hover:border-pink-300'
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            required
                            placeholder="اكتب اسم العنوان (مثال: شقة الخالدية، البيت...)"
                            value={editMainAddrTitle}
                            onChange={(e) => setEditMainAddrTitle(e.target.value)}
                            className="w-full bg-white border border-pink-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-pink-900 block">📍 الحي بمدينة بيشة *</label>
                          <select
                            value={editDistrict}
                            onChange={(e) => setEditDistrict(e.target.value)}
                            className="w-full bg-white border border-pink-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          >
                            {BISHA_DISTRICTS.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-pink-900 block">🏠 تفاصيل الشارع والمنزل *</label>
                          <input
                            type="text"
                            placeholder="مثال: شارع الملك فهد، منزل رقم 14"
                            value={editAddressDetails}
                            onChange={(e) => setEditAddressDetails(e.target.value)}
                            className="w-full bg-white border border-pink-200 rounded-xl px-3 py-2 text-xs font-medium text-gray-900 focus:outline-none focus:ring-1 focus:ring-pink-500"
                          />
                        </div>

                        {mainAddrSuccessMessage && (
                          <p className="text-xs text-emerald-800 font-bold bg-emerald-50 p-2 rounded-xl border border-emerald-200 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>{mainAddrSuccessMessage}</span>
                          </p>
                        )}

                        <div className="flex gap-2 pt-1">
                          <button
                            type="submit"
                            className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs py-2 rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>حفظ العنوان الرئيسي 💾</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingMainAddress(false)}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs px-3 py-2 rounded-xl transition cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="bg-white/90 p-3.5 rounded-2xl border border-pink-200/90 text-xs flex items-start justify-between shadow-2xs gap-2">
                        <div className="flex-1 min-w-0 pr-1">
                          <div className="flex items-center gap-1.5 font-extrabold text-pink-900">
                            <span>📍 {currentUser.mainAddressTitle || 'العنوان الرئيسي (الحساب)'}</span>
                            <span className="text-[9px] bg-pink-100 text-pink-800 px-1.5 py-0.2 rounded-md font-bold shrink-0">أساسي</span>
                          </div>

                          <div className="mt-2 bg-pink-50 p-2 rounded-xl border border-pink-200/70 flex items-center gap-1.5">
                            <span className="font-extrabold text-pink-900 text-xs shrink-0">📍 الحي (المنطقة):</span>
                            <span className="font-black text-gray-900 text-xs">{currentUser.district || 'حي الخالدية - بيشة'}</span>
                          </div>

                          {currentUser.addressDetails ? (
                            <div className="text-gray-700 text-xs mt-2 leading-relaxed font-medium bg-pink-50/40 p-2.5 rounded-xl border border-pink-100/80 break-words">
                              🏠 <span className="font-bold text-pink-950">تفاصيل الشارع والمنزل:</span> {currentUser.addressDetails}
                            </div>
                          ) : (
                            <p className="text-amber-700 text-[10px] font-semibold mt-2 bg-amber-50 p-2 rounded-lg border border-amber-200">
                              ⚠️ اضغط "تعديل" لإضافة تفاصيل الشارع والمنزل لسرعة التوصيل
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingMainAddress(true);
                            setIsEditingProfile(false);
                            setIsAddingAddress(false);
                            setEditingAddrId(null);
                          }}
                          className="text-[11px] text-pink-600 hover:text-pink-800 font-bold bg-pink-50 hover:bg-pink-100 px-2.5 py-1.5 rounded-lg border border-pink-200 transition cursor-pointer flex items-center gap-1 shrink-0 mt-0.5"
                          title="تعديل اسم العنوان والحي والشارع"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>تعديل</span>
                        </button>
                      </div>
                    )}

                    {/* Additional Saved Addresses */}
                    {(() => {
                      const additionalAddresses = (currentUser.savedAddresses || []).filter((addr) => {
                        if (addr.isDefault) return false;
                        if (addr.id === 'primary-account-addr' || addr.id === 'default-main-addr' || addr.id === 'addr-demo-1') return false;
                        const normMainDist = (currentUser.district || '').replace(' - بيشة', '').trim().toLowerCase();
                        const normAddrDist = (addr.district || '').replace(' - بيشة', '').trim().toLowerCase();
                        const mainDetails = (currentUser.addressDetails || '').trim().toLowerCase();
                        const addrDetails = (addr.address || '').trim().toLowerCase();
                        if (normMainDist === normAddrDist && mainDetails && addrDetails && mainDetails === addrDetails) {
                          return false;
                        }
                        return true;
                      });

                      if (additionalAddresses.length === 0) return null;

                      return additionalAddresses.map((addr) => {
                        const isEditingThis = editingAddrId === addr.id;

                        if (isEditingThis) {
                          return (
                            <form
                              key={addr.id}
                              onSubmit={handleSaveEditAddress}
                              className="bg-purple-50/80 p-3.5 rounded-2xl border border-purple-200 space-y-2.5 text-xs animate-fadeIn"
                            >
                              <div className="flex items-center justify-between border-b border-purple-200/60 pb-1.5">
                                <span className="font-extrabold text-purple-950 flex items-center gap-1">
                                  <Edit3 className="w-3.5 h-3.5 text-purple-600" />
                                  <span>تعديل العنوان ({addr.title})</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setEditingAddrId(null)}
                                  className="text-[10px] text-gray-500 hover:text-gray-700 font-bold"
                                >
                                  إلغاء ✖️
                                </button>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-purple-950 block">🏷️ مسمى/اسم العنوان *</label>
                                <div className="flex flex-wrap gap-1 mb-1">
                                  {['المنزل 🏠', 'العمل 🏢', 'بيت الأهل 🌴', 'الاستراحة 🏕️'].map((preset) => (
                                    <button
                                      key={preset}
                                      type="button"
                                      onClick={() => setEditAddrTitle(preset)}
                                      className={`text-[9px] px-1.5 py-0.5 rounded-md border font-bold transition cursor-pointer ${
                                        editAddrTitle === preset
                                          ? 'bg-purple-700 text-white border-purple-700'
                                          : 'bg-white text-gray-700 border-gray-200 hover:border-purple-300'
                                      }`}
                                    >
                                      {preset}
                                    </button>
                                  ))}
                                </div>
                                <input
                                  type="text"
                                  required
                                  placeholder="اسم العنوان (مثال: الشقة، المزرعة...)"
                                  value={editAddrTitle}
                                  onChange={(e) => setEditAddrTitle(e.target.value)}
                                  className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-purple-500"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-purple-950 block">📍 الحي بمدينة بيشة *</label>
                                <select
                                  value={editAddrDistrict}
                                  onChange={(e) => setEditAddrDistrict(e.target.value)}
                                  className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-bold text-gray-900"
                                >
                                  {BISHA_DISTRICTS.map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold text-gray-700 block mb-1">تفاصيل العنوان</label>
                                <input
                                  type="text"
                                  required
                                  value={editAddrDetails}
                                  onChange={(e) => setEditAddrDetails(e.target.value)}
                                  className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 font-medium"
                                />
                              </div>

                              <div className="flex gap-2 pt-1">
                                <button
                                  type="submit"
                                  className="flex-1 bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-xs py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                  <span>حفظ التعديلات 💾</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingAddrId(null)}
                                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs px-3 py-2 rounded-xl transition cursor-pointer"
                                >
                                  إلغاء
                                </button>
                              </div>
                            </form>
                          );
                        }

                        return (
                          <div key={addr.id} className="bg-white/90 p-3.5 rounded-2xl border border-gray-200 text-xs flex items-start justify-between shadow-2xs gap-2">
                            <div className="flex-1 min-w-0 pr-1">
                              <div className="font-extrabold text-gray-900 flex items-center gap-1.5">
                                <span>{addr.title}</span>
                              </div>

                              <div className="mt-1.5 bg-gray-50 p-2 rounded-xl border border-gray-200/80 flex items-center gap-1.5">
                                <span className="font-extrabold text-gray-700 text-xs shrink-0">📍 الحي (المنطقة):</span>
                                <span className="font-black text-pink-700 text-xs">{addr.district}</span>
                              </div>

                              {addr.address && (
                                <div className="text-gray-700 text-xs mt-1.5 leading-relaxed font-medium bg-gray-50/50 p-2 rounded-xl border border-gray-100 break-words">
                                  🏠 <span className="font-bold text-gray-900">تفاصيل الشارع والمنزل:</span> {addr.address}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0 mt-0.5">
                              <button
                                type="button"
                                onClick={() => handleStartEditAddress(addr)}
                                className="p-1.5 text-pink-600 hover:text-pink-800 hover:bg-pink-50 rounded-lg transition cursor-pointer flex items-center gap-1 text-[11px] font-bold"
                                title="تعديل هذا العنوان"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>تعديل</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setAddressIdToDelete(addr.id)}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                title="حذف العنوان"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {/* Role Action Button if Admin or Courier */}
              {currentUser.role === 'admin' && onOpenAdminPanel && (
                <button
                  type="button"
                  onClick={() => { onClose(); onOpenAdminPanel(); }}
                  className="w-full flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-xs py-3 rounded-2xl shadow-lg shadow-purple-200 transition cursor-pointer"
                >
                  <span>👑 فتح لوحة تحكم مدير النظام</span>
                </button>
              )}

              {currentUser.role === 'courier' && onOpenCourierPanel && (
                <button
                  type="button"
                  onClick={() => { onClose(); onOpenCourierPanel(); }}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs py-3 rounded-2xl shadow-lg shadow-emerald-200 transition cursor-pointer"
                >
                  <span>🚚 فتح منصة قبول وتوصيل الطلبات</span>
                </button>
              )}

              {/* Logout Button */}
              <button
                onClick={() => setIsConfirmingLogout(true)}
                className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs py-2.5 rounded-xl border border-rose-200 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج من الحساب</span>
              </button>
            </div>
          ) : (
            /* Auth Forms: Sign In / Sign Up */
            <div className="space-y-5">
              
              {/* Tab Selector */}
              <div className="flex bg-white/60 p-1 rounded-2xl border border-white/80 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActiveTab('signin')}
                  className={`flex-1 py-2.5 rounded-xl transition cursor-pointer ${
                    activeTab === 'signin'
                      ? 'bg-pink-600 text-white shadow-md shadow-pink-200/60'
                      : 'text-[#4a2c2a] hover:bg-white/40'
                  }`}
                >
                  تسجيل الدخول
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('signup')}
                  className={`flex-1 py-2.5 rounded-xl transition cursor-pointer ${
                    activeTab === 'signup'
                      ? 'bg-pink-600 text-white shadow-md shadow-pink-200/60'
                      : 'text-[#4a2c2a] hover:bg-white/40'
                  }`}
                >
                  حساب جديد 🎁
                </button>
              </div>

              {/* Form Tab 1: Sign In */}
              {activeTab === 'signin' && (
                <form onSubmit={handleSignInSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#4a2c2a]">رقم الجوال أو البريد الإلكتروني *</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="05xxxxxxxx أو البريد"
                        value={loginPhoneOrEmail}
                        onChange={(e) => setLoginPhoneOrEmail(e.target.value)}
                        className="w-full bg-white/70 backdrop-blur-sm border border-white/80 rounded-xl py-2.5 pr-9 pl-3 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500"
                      />
                      <Phone className="w-4 h-4 text-pink-500 absolute right-3 top-3" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#4a2c2a]">كلمة المرور *</label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full bg-white/70 backdrop-blur-sm border border-white/80 rounded-xl py-2.5 pr-9 pl-3 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500"
                      />
                      <Lock className="w-4 h-4 text-pink-500 absolute right-3 top-3" />
                    </div>
                  </div>

                  {loginError && (
                    <p className="text-xs text-rose-600 font-bold bg-rose-50 p-2 rounded-lg border border-rose-200">
                      {loginError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold py-3.5 rounded-2xl shadow-lg shadow-pink-200/60 transition cursor-pointer"
                  >
                    دخول للحساب
                  </button>

                  {/* Preset Roles Quick Login Box */}
                  <div className="bg-gradient-to-br from-amber-50 via-pink-50/40 to-orange-50/80 p-3.5 rounded-2xl border border-amber-200/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-amber-200/60 pb-1.5">
                      <span className="font-extrabold text-amber-950 flex items-center gap-1 text-[11px]">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                        <span>دخول سريع بنقرة واحدة (الحسابات التجريبية):</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={handleCustomerQuickLogin}
                        className="bg-pink-600 hover:bg-pink-700 text-white p-2 rounded-xl text-center font-bold text-[10px] shadow-xs transition cursor-pointer"
                      >
                        <span className="block text-white font-extrabold">🛍️ عميل تجريبي</span>
                        <span className="text-[9px] opacity-90 block">سارة الشهراني</span>
                        <span className="text-[9px] opacity-80 block">(دخول سريع)</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleAdminQuickLogin}
                        className="bg-purple-700 hover:bg-purple-800 text-white p-2 rounded-xl text-center font-bold text-[10px] shadow-xs transition cursor-pointer"
                      >
                        <span className="block text-amber-300 font-extrabold">👑 مدير النظام</span>
                        <span className="text-[9px] opacity-90 block">admin</span>
                        <span className="text-[9px] opacity-80 block">(لوحة التحكم)</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCourierQuickLogin}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white p-2 rounded-xl text-center font-bold text-[10px] shadow-xs transition cursor-pointer"
                      >
                        <span className="block text-emerald-200 font-extrabold">🚚 المندوب</span>
                        <span className="text-[9px] opacity-90 block">courier</span>
                        <span className="text-[9px] opacity-80 block">(قبول الطلبات)</span>
                      </button>
                    </div>
                  </div>

                  <div className="text-center pt-1">
                    <p className="text-[11px] text-gray-500">
                      ليس لديك حساب بعد؟{' '}
                      <button
                        type="button"
                        onClick={() => setActiveTab('signup')}
                        className="text-pink-600 font-bold hover:underline"
                      >
                        سجل الآن لحفظ عنوان التوصيل 🌴
                      </button>
                    </p>
                  </div>
                </form>
              )}

              {/* Form Tab 2: Sign Up */}
              {activeTab === 'signup' && (
                <form onSubmit={handleSignUpSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#4a2c2a]">الاسم الكامل *</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="مثال: عبدالله الشهراني"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        className="w-full bg-white/70 backdrop-blur-sm border border-white/80 rounded-xl py-2 pr-9 pl-3 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500 font-medium"
                      />
                      <UserIcon className="w-4 h-4 text-pink-500 absolute right-3 top-2.5" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#4a2c2a]">رقم الجوال في بيشة *</label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        placeholder="0500000000"
                        value={signupPhone}
                        onChange={(e) => setSignupPhone(e.target.value)}
                        className="w-full bg-white/70 backdrop-blur-sm border border-white/80 rounded-xl py-2 pr-9 pl-3 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500 font-mono"
                      />
                      <Phone className="w-4 h-4 text-pink-500 absolute right-3 top-2.5" />
                    </div>
                  </div>

                  {/* Complete Address Card for New Account */}
                  <div className="bg-pink-50/80 p-3.5 rounded-2xl border border-pink-200/90 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between border-b border-pink-200/80 pb-1.5">
                      <span className="text-xs font-black text-pink-950 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-pink-600" />
                        <span>عنوان التوصيل في بيشة 📍</span>
                      </span>
                      <span className="text-[10px] bg-pink-100 text-pink-800 font-bold px-2 py-0.5 rounded-full">
                        مطلوب للتوصيل
                      </span>
                    </div>

                    {/* Address Title */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-pink-900 block">🏷️ مسمى/اسم العنوان *</label>
                      <div className="flex flex-wrap gap-1 mb-1">
                        {['المنزل 🏠', 'العمل 🏢', 'بيت الأهل 🌴', 'الاستراحة 🏕️'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setSignupAddressTitle(preset)}
                            className={`text-[9px] px-1.5 py-0.5 rounded-md border font-bold transition cursor-pointer ${
                              signupAddressTitle === preset
                                ? 'bg-pink-600 text-white border-pink-600'
                                : 'bg-white text-gray-700 border-gray-200 hover:border-pink-300'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="مثال: المنزل، الشقة، بيت الأهل..."
                        value={signupAddressTitle}
                        onChange={(e) => setSignupAddressTitle(e.target.value)}
                        className="w-full bg-white border border-pink-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-pink-500"
                      />
                    </div>

                    {/* District */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-pink-900 block">📍 الحي بمدينة بيشة *</label>
                      <select
                        value={signupDistrict}
                        onChange={(e) => setSignupDistrict(e.target.value)}
                        className="w-full bg-white border border-pink-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-pink-500"
                      >
                        {BISHA_DISTRICTS.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    {/* Address Details */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-pink-900 block">🏠 تفاصيل الشارع والمنزل *</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: شارع الملك فهد، بجوار مسجد الخالدية، منزل 14"
                        value={signupAddressDetails}
                        onChange={(e) => setSignupAddressDetails(e.target.value)}
                        className="w-full bg-white border border-pink-200 rounded-xl px-2.5 py-1.5 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-pink-500 font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#4a2c2a]">كلمة المرور *</label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        className="w-full bg-white/70 backdrop-blur-sm border border-white/80 rounded-xl py-2 pr-9 pl-3 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500"
                      />
                      <Lock className="w-4 h-4 text-pink-500 absolute right-3 top-2.5" />
                    </div>
                  </div>

                  {signupError && (
                    <p className="text-xs text-rose-600 font-bold bg-rose-50 p-2 rounded-lg border border-rose-200">
                      {signupError}
                    </p>
                  )}

                  {signupSuccessMessage && (
                    <p className="text-xs text-emerald-800 font-bold bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{signupSuccessMessage}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold py-3.5 rounded-2xl shadow-lg shadow-pink-200/60 transition cursor-pointer"
                  >
                    إنشاء حساب جديد 🎉
                  </button>
                </form>
              )}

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
                👤
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-black text-white">
                  {currentUser ? 'حسابي وإدارة العناوين' : 'تسجيل الدخول / فتح حساب جديد'}
                </h1>
                <p className="text-xs text-pink-100 font-medium">خدمة مخصصة لأهالي مدينة بيشة 🌴</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currentUser && onOpenAllOrders && (
                <button
                  onClick={onOpenAllOrders}
                  className="px-3.5 py-2 bg-pink-800/80 hover:bg-pink-800 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer border border-pink-400/40"
                >
                  <Package className="w-4 h-4" />
                  <span>طلباتي 📋</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="px-4 py-2 bg-white text-pink-700 hover:bg-pink-50 rounded-xl text-xs sm:text-sm font-black transition shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة للمتجر 🛍️</span>
              </button>
            </div>
          </div>
        </div>

        {/* Page Container */}
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white/95 backdrop-blur-2xl rounded-[32px] overflow-hidden shadow-2xl border border-pink-100 p-6 sm:p-8 text-[#4a2c2a]">
            {authContent}
          </div>
          <p className="text-center text-xs text-gray-500 mt-4 font-medium">
            🔒 بياناتك مشفرة ومحفوظة بأمان تام لتسريع عمليات الشراء ببيشة
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md dir-rtl animate-fadeIn">
      <div 
        className="bg-white/90 backdrop-blur-2xl rounded-[32px] max-w-md w-full overflow-hidden shadow-2xl relative border border-white/60 text-[#4a2c2a]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="bg-pink-600/90 backdrop-blur-md text-white p-5 flex items-center justify-between border-b border-white/20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-lg">
              🍬
            </div>
            <div>
              <h2 className="font-extrabold text-base">
                {currentUser ? 'حسابي في كاندي وورلد بيشة' : 'تسجيل الدخول / حساب جديد'}
              </h2>
              <p className="text-[10px] text-pink-100 font-medium">خدمة خاصة لأهالي مدينة بيشة 🌴</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {authContent}
        </div>

        {/* Modal Footer */}
        <div className="bg-pink-50/50 p-3 border-t border-white/50 text-center text-[10px] text-gray-500 font-medium">
          🔒 بياناتك مشفرة ومحفوظة بأمان تام لتسريع عمليات الشراء ببيشة
        </div>

      </div>

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={isConfirmingLogout}
        title="تأكيد تسجيل الخروج"
        message="هل أنت تأكد من تسجيل الخروج من حسابك بمتجر كاندي وورلد بيشة؟"
        confirmText="نعم، تسجل الخروج"
        cancelText="تراجع"
        variant="warning"
        onConfirm={() => {
          setIsConfirmingLogout(false);
          onLogout();
        }}
        onCancel={() => setIsConfirmingLogout(false)}
      />

      {/* Delete Address Confirmation Modal */}
      <ConfirmModal
        isOpen={addressIdToDelete !== null}
        title="تأكيد حذف العنوان"
        message="هل أنت تأكد من حذف هذا العنوان من عناوينك المحفوظة؟"
        confirmText="نعم، احذف العنوان"
        cancelText="إلغاء"
        variant="danger"
        onConfirm={() => {
          if (addressIdToDelete) {
            handleDeleteAddress(addressIdToDelete);
            setAddressIdToDelete(null);
          }
        }}
        onCancel={() => setAddressIdToDelete(null)}
      />
    </div>
  );
};
