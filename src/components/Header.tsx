import React, { useState } from 'react';
import { ShoppingBag, Search, Heart, Menu, X, Truck, Phone, User as UserIcon, Package, ShieldCheck, Crown, Sparkles, ChevronDown, LogOut, Settings, ExternalLink } from 'lucide-react';
import { CartItem, User, Category } from '../types';
import { CategoryFilterBar } from './CategoryFilterBar';

interface HeaderProps {
  cartItems: CartItem[];
  wishlistCount: number;
  currentUser: User | null;
  ordersCount?: number;
  freeShippingThreshold?: number;
  onOpenAuth: () => void;
  onOpenAdminPanel?: () => void;
  onOpenCourierPanel?: () => void;
  onOpenAllOrders?: () => void;
  onOpenCart: () => void;
  onOpenWishlist?: () => void;
  onLogout?: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (catId: string) => void;
  categories: Category[];
  sortBy: string;
  setSortBy: (sort: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartItems,
  wishlistCount,
  currentUser,
  ordersCount = 0,
  freeShippingThreshold = 200,
  onOpenAuth,
  onOpenAdminPanel,
  onOpenCourierPanel,
  onOpenAllOrders,
  onOpenCart,
  onOpenWishlist,
  onLogout,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
  sortBy,
  setSortBy,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-xs border-b border-pink-100 transition-all dir-rtl">
      {/* 1. TOP ANNOUNCEMENT BANNER */}
      <div className="bg-gradient-to-r from-pink-600 via-pink-500 to-purple-600 text-white text-[11px] py-1.5 px-3 font-medium">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-center">
          <div className="flex items-center gap-1.5 mx-auto md:mx-0 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full font-extrabold shrink-0 border border-white/20">
              بيشة 🌴
            </span>
            <span className="font-bold truncate">🚚 توصيل سريع ومباشر لجميع أحياء بيشة | مجاني للطلبات +{freeShippingThreshold} ر.س</span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-[11px] text-pink-100">
            <span className="flex items-center gap-1 font-bold">
              <Truck className="w-3.5 h-3.5 text-pink-200" />
              توصيل يومي مباشر
            </span>
            <a 
              href="https://wa.me/966500000000" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-emerald-300 font-extrabold hover:underline"
            >
              <Phone className="w-3 h-3" />
              خدمة العملاء
            </a>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER BAR */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Right Section: Mobile Menu Toggle & Brand Logo */}
          <div className="flex items-center gap-2">
            {/* Mobile Menu Hamburger Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="md:hidden p-2 rounded-xl text-[#4a2c2a] hover:bg-pink-50 focus:outline-none transition cursor-pointer"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-pink-600" /> : <Menu className="w-5 h-5 text-[#4a2c2a]" />}
            </button>

            {/* Logo & Brand */}
            <div 
              className="flex items-center gap-2 cursor-pointer group"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-tr from-pink-600 to-rose-500 rounded-xl flex items-center justify-center shadow-sm shadow-pink-300 shrink-0 group-hover:scale-105 transition-transform">
                <span className="text-xl sm:text-2xl leading-none">🛍️</span>
              </div>
              
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-black text-base sm:text-lg tracking-tight text-[#4a2c2a]">
                    كاندي وورلد
                  </span>
                  <span className="text-[9px] bg-pink-100 text-pink-800 px-1.5 py-0.2 rounded-md font-bold hidden sm:inline-block border border-pink-200">
                    بيشة
                  </span>
                </div>
                <span className="text-[9px] text-pink-900/60 font-bold hidden sm:block">
                  أغذية • بلاستيكيات • مشروبات • حلويات
                </span>
              </div>
            </div>
          </div>

          {/* Middle Section: Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md mx-2 relative">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="ابحث عن أطباق، نودلز، بلاستيكيات، مشروبات، حلويات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-pink-200/80 rounded-2xl py-2 pr-10 pl-9 text-xs text-[#4a2c2a] placeholder-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:bg-white transition-all"
              />
              <Search className="w-4 h-4 text-pink-500 absolute right-3.5 top-2.5" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 top-2.5 text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Left Section: Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">

            {/* Profile Dropdown Menu Toggle */}
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className={`flex items-center gap-2 py-1.5 px-2.5 sm:px-3 rounded-2xl border transition cursor-pointer ${
                  profileMenuOpen
                    ? 'bg-pink-100/80 border-pink-300 text-pink-900 shadow-xs'
                    : 'bg-slate-50 hover:bg-pink-50 border-gray-200/90 text-[#4a2c2a]'
                }`}
                title={currentUser ? currentUser.name : 'الحساب الشخصي'}
              >
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-pink-600 to-purple-600 text-white font-extrabold flex items-center justify-center text-xs shadow-2xs shrink-0">
                  {currentUser ? (
                    currentUser.name[0].toUpperCase()
                  ) : (
                    <UserIcon className="w-3.5 h-3.5" />
                  )}
                </div>

                <div className="hidden sm:flex flex-col text-right leading-tight">
                  <span className="text-xs font-black text-purple-950 truncate max-w-[90px]">
                    {currentUser ? currentUser.name.split(' ')[0] : 'حسابي'}
                  </span>
                  <span className="text-[10px] text-pink-700 font-bold">
                    {currentUser ? (currentUser.role === 'admin' ? 'مدير المتجر' : currentUser.role === 'courier' ? 'مندوب توصيل' : 'حسابي') : 'دخول / تسجيل'}
                  </span>
                </div>

                <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ${profileMenuOpen ? 'rotate-180 text-pink-600' : ''}`} />
              </button>

              {/* Profile Dropdown Floating Menu */}
              {profileMenuOpen && (
                <>
                  {/* Backdrop overlay to close menu on click outside */}
                  <div 
                    className="fixed inset-0 z-40 bg-black/5" 
                    onClick={() => setProfileMenuOpen(false)} 
                  />

                  <div className="absolute left-0 mt-2 w-72 bg-white rounded-3xl shadow-2xl border border-pink-100 z-50 overflow-hidden animate-fadeIn dir-rtl">
                    
                    {/* User Info Header Box */}
                    <div className="bg-gradient-to-br from-pink-500 via-pink-600 to-purple-700 p-4 text-white">
                      {currentUser ? (
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-lg font-black text-white shadow-inner border border-white/30">
                            {currentUser.name[0].toUpperCase()}
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <h4 className="font-black text-sm text-white truncate">
                              {currentUser.name}
                            </h4>
                            <p className="text-[11px] text-pink-100 font-medium">
                              {currentUser.phone || 'عميل مسجّل'}
                            </p>
                            <span className="inline-block mt-1 text-[9px] bg-white/20 text-white px-2 py-0.5 rounded-full font-bold border border-white/20">
                              {currentUser.role === 'admin' ? '👑 مدير المتجر' : currentUser.role === 'courier' ? '🚚 مندوب توصيل' : '🌟 عميل مميز'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🍬</span>
                            <h4 className="font-black text-sm text-white">
                              أهلاً بك في كاندي وورلد!
                            </h4>
                          </div>
                          <p className="text-[11px] text-pink-100">
                            سجّل دخولك الآن لمتابعة الطلبات، حفظ المفضلة، والاستفادة من عروض بيشة!
                          </p>
                          <button
                            onClick={() => {
                              setProfileMenuOpen(false);
                              onOpenAuth();
                            }}
                            className="w-full bg-white hover:bg-pink-50 text-pink-700 font-extrabold text-xs py-2 px-3 rounded-xl shadow-xs transition cursor-pointer mt-1"
                          >
                            تسجيل الدخول / حساب جديد 🔑
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Menu Navigation Options */}
                    <div className="p-2 space-y-0.5 text-xs font-bold text-gray-700">
                      
                      {currentUser && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenAuth();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl hover:bg-pink-50 text-purple-950 transition cursor-pointer text-right"
                        >
                          <UserIcon className="w-4 h-4 text-pink-600" />
                          <span>بيانات حسابي الشخصي</span>
                        </button>
                      )}

                      {onOpenAllOrders && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenAllOrders();
                          }}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-pink-50 text-purple-950 transition cursor-pointer text-right"
                        >
                          <div className="flex items-center gap-2.5">
                            <Package className="w-4 h-4 text-purple-600" />
                            <span>طلباتي وسجل المشتريات</span>
                          </div>
                          {ordersCount > 0 && (
                            <span className="bg-pink-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                              {ordersCount}
                            </span>
                          )}
                        </button>
                      )}

                      {onOpenWishlist && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenWishlist();
                          }}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-pink-50 text-purple-950 transition cursor-pointer text-right"
                        >
                          <div className="flex items-center gap-2.5">
                            <Heart className="w-4 h-4 text-rose-500 fill-rose-100" />
                            <span>قائمة المنتجات المفضلة</span>
                          </div>
                          {wishlistCount > 0 && (
                            <span className="bg-pink-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                              {wishlistCount}
                            </span>
                          )}
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenCart();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-pink-50 text-purple-950 transition cursor-pointer text-right"
                      >
                        <div className="flex items-center gap-2.5">
                          <ShoppingBag className="w-4 h-4 text-pink-600" />
                          <span>سلة التسوق الحالية</span>
                        </div>
                        {totalCartCount > 0 && (
                          <span className="bg-pink-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                            {totalCartCount}
                          </span>
                        )}
                      </button>

                      {/* Role Specific Shortcuts */}
                      {currentUser?.role === 'admin' && onOpenAdminPanel && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenAdminPanel();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-purple-50 text-purple-900 hover:bg-purple-100 transition cursor-pointer text-right font-black border border-purple-100 my-1"
                        >
                          <Crown className="w-4 h-4 text-amber-500" />
                          <span>لوحة تحكم إدارة المتجر 👑</span>
                        </button>
                      )}

                      {currentUser?.role === 'courier' && onOpenCourierPanel && (
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onOpenCourierPanel();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-emerald-50 text-emerald-900 hover:bg-emerald-100 transition cursor-pointer text-right font-black border border-emerald-100 my-1"
                        >
                          <Truck className="w-4 h-4 text-emerald-600" />
                          <span>لوحة مندوب التوصيل ببيشة 🚚</span>
                        </button>
                      )}

                      <a
                        href="https://wa.me/966500000000"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-emerald-50 text-emerald-800 transition cursor-pointer text-right"
                      >
                        <div className="flex items-center gap-2.5 font-extrabold">
                          <Phone className="w-4 h-4 text-emerald-600" />
                          <span>تواصل معنا (واتساب)</span>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                      </a>
                    </div>

                    {/* Footer Actions (Logout) */}
                    {currentUser && onLogout && (
                      <div className="p-2 border-t border-gray-100 bg-gray-50">
                        <button
                          onClick={() => {
                            setProfileMenuOpen(false);
                            onLogout();
                          }}
                          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-xs transition cursor-pointer border border-rose-200"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>تسجيل الخروج</span>
                        </button>
                      </div>
                    )}

                  </div>
                </>
              )}
            </div>

            {/* Wishlist Icon Button */}
            <button 
              onClick={onOpenWishlist}
              className="p-2 text-[#4a2c2a] hover:text-pink-600 hover:bg-pink-50 rounded-2xl transition relative cursor-pointer border border-transparent hover:border-pink-100"
              aria-label="المفضلة"
              title="المنتجات المفضلة"
            >
              <Heart className="w-5 h-5 text-gray-700 hover:text-pink-600" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-pink-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-1.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white text-xs font-bold py-2 px-3 sm:px-4 rounded-2xl shadow-sm transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline font-extrabold">السلة</span>
              {totalCartCount > 0 && (
                <span className="bg-white text-pink-700 text-xs font-black px-1.5 py-0.2 rounded-full shadow-2xs">
                  {totalCartCount}
                </span>
              )}
              {totalCartPrice > 0 && (
                <span className="hidden lg:inline border-r border-pink-400/80 pr-2 font-mono text-xs">
                  {totalCartPrice} ر.س
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Mobile Search Input */}
        <div className="mt-2.5 md:hidden">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="ابحث عن حلويات، بوبس، شيبس حار، مشروبات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-pink-200/90 rounded-2xl py-2 pr-9 pl-8 text-xs text-[#4a2c2a] placeholder-pink-400/80 focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:bg-white shadow-2xs"
            />
            <Search className="w-4 h-4 text-pink-500 absolute right-3 top-2.5" />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute left-2.5 top-2.5 text-xs text-gray-400 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Integrated Category Filter Bar - Seamless Zero Gap */}
      <CategoryFilterBar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        categories={categories}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      {/* 3. MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-pink-100 bg-white px-4 py-4 space-y-3.5 animate-fadeIn shadow-lg">
          {/* User Welcome Header */}
          <div className="flex items-center justify-between bg-pink-50/80 p-3 rounded-2xl border border-pink-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-pink-600 text-white font-extrabold flex items-center justify-center text-sm shadow-2xs">
                {currentUser ? currentUser.name[0] : <UserIcon className="w-4 h-4" />}
              </div>
              <div>
                <span className="text-xs font-black text-purple-950 block">
                  {currentUser ? currentUser.name : 'أهلاً بك في كاندي وورلد!'}
                </span>
                <span className="text-[10px] text-pink-700 font-medium block">
                  {currentUser ? (currentUser.role === 'admin' ? 'مدير المتجر 👑' : currentUser.role === 'courier' ? 'مندوب توصيل 🚚' : 'عميل مميز 🌟') : 'سجل دخول لاستعراض طلباتك'}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth();
              }}
              className="bg-white hover:bg-pink-100 text-pink-700 font-extrabold text-xs px-3 py-1.5 rounded-xl border border-pink-200 transition cursor-pointer"
            >
              {currentUser ? 'حسابي' : 'تسجيل دخول'}
            </button>
          </div>

          {/* Quick Action Navigation Grid in Mobile Drawer */}
          <div className="grid grid-cols-2 gap-2 text-xs font-extrabold">
            {onOpenAllOrders && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAllOrders();
                }}
                className="flex items-center justify-between bg-white hover:bg-pink-50 text-purple-950 p-3 rounded-2xl border border-gray-200 transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-pink-600" />
                  <span>سجل طلباتي</span>
                </div>
                {ordersCount > 0 && (
                  <span className="bg-pink-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                    {ordersCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCart();
              }}
              className="flex items-center justify-between bg-white hover:bg-pink-50 text-purple-950 p-3 rounded-2xl border border-gray-200 transition cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-pink-600" />
                <span>سلة التسوق</span>
              </div>
              {totalCartCount > 0 && (
                <span className="bg-pink-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                  {totalCartCount}
                </span>
              )}
            </button>

            {onOpenWishlist && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWishlist();
                }}
                className="flex items-center justify-between bg-white hover:bg-pink-50 text-purple-950 p-3 rounded-2xl border border-gray-200 transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-pink-600 fill-pink-100" />
                  <span>المنتجات المفضلة</span>
                </div>
                {wishlistCount > 0 && (
                  <span className="bg-pink-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {currentUser?.role === 'admin' && onOpenAdminPanel && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdminPanel();
                }}
                className="col-span-2 flex items-center justify-between bg-purple-700 hover:bg-purple-800 text-white p-3 rounded-2xl shadow-xs transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-300" />
                  <span>لوحة تحكم إدارة المتجر</span>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90" />
              </button>
            )}

            {currentUser?.role === 'courier' && onOpenCourierPanel && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCourierPanel();
                }}
                className="col-span-2 flex items-center justify-between bg-emerald-700 hover:bg-emerald-800 text-white p-3 rounded-2xl shadow-xs transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-200" />
                  <span>لوحة مندوب التوصيل ببيشة</span>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90" />
              </button>
            )}
          </div>

          {/* WhatsApp Direct Support Banner in Mobile Drawer */}
          <a
            href="https://wa.me/966500000000"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-2.5 rounded-2xl transition cursor-pointer shadow-xs"
          >
            <Phone className="w-4 h-4" />
            <span>تواصل مباشر عبر واتساب بيشة 💬</span>
          </a>
        </div>
      )}
    </header>
  );
};


