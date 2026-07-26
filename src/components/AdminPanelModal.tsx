import React, { useState } from 'react';
import { Product, OrderDetails, CourierAccount, Category, PromoCode, PaymentMethodConfig } from '../types';
import { AdminStatsView } from './AdminStatsView';
import { downloadSampleProductsTemplate, exportProductsToExcel, parseExcelProducts, ExcelImportResult } from '../utils/excelUtils';
import { calculateDiscountRate, getEffectiveOriginalPrice } from '../utils/discountUtils';
import { ConfirmModal } from './ConfirmModal';
import { X, ShieldCheck, Package, DollarSign, Tag, ShoppingBag, Plus, Check, Edit, Edit3, Trash2, ToggleLeft, ToggleRight, Sparkles, TrendingUp, Users, Truck, UserCheck, ArrowRight, Layers, Bookmark, Zap, Candy, Gift, Cookie, CupSoda, Flame, Clock, CheckCircle2, XCircle, AlertCircle, Search, ChevronDown, ChevronUp, MapPin, Phone, User, CreditCard, FileText, SlidersHorizontal, FileSpreadsheet, Upload, Download, FileCheck, AlertTriangle, Info, ListPlus, RefreshCw } from 'lucide-react';

interface AdminPanelModalProps {
  isOpen?: boolean;
  onClose: () => void;
  products: Product[];
  orders: OrderDetails[];
  couriers: CourierAccount[];
  categories: Category[];
  presetTags: string[];
  presetBadges?: string[];
  promos?: PromoCode[];
  paymentMethods?: PaymentMethodConfig[];
  onUpdateProductStock: (productId: string, inStock: boolean) => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct?: (product: Product) => void;
  onDeleteProduct?: (productId: string) => void;
  onBulkImportProducts?: (importedProducts: Product[], newCategories?: Category[], newTags?: string[]) => void;
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onAddPresetTag: (tag: string) => void;
  onDeletePresetTag: (tag: string) => void;
  onAddPresetBadge?: (badge: string) => void;
  onDeletePresetBadge?: (badge: string) => void;
  onUpdateOrderStatus: (orderId: string, status: 'received' | 'preparing' | 'shipped' | 'delivered' | 'failed', failureReason?: string) => void;
  onAssignCourier: (orderId: string, courierName: string) => void;
  onAddCourier: (courier: CourierAccount) => void;
  onDeleteCourier: (courierId: string) => void;
  onAddPromo?: (code: string, type: 'percentage' | 'fixed', discountValue: number) => void;
  onTogglePromo?: (promoId: string) => void;
  onDeletePromo?: (promoId: string) => void;
  deliveryFee?: number;
  freeShippingThreshold?: number;
  onUpdateDeliverySettings?: (fee: number, threshold: number) => void;
  onUpdatePaymentMethod?: (id: string, updates: Partial<PaymentMethodConfig>) => void;
  onAddPaymentMethod?: (method: PaymentMethodConfig) => void;
  onDeletePaymentMethod?: (id: string) => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  products,
  orders,
  couriers,
  categories,
  presetTags,
  presetBadges = ['عرض خاص 🔥', 'توصيل مجاني 🚚', 'الأكثر مبيعاً ⭐', 'طعم حامض 🍋', 'عرض حصري 🎁', 'خصم ممتاز ⚡', 'جديد ✨'],
  promos = [],
  paymentMethods = [],
  onUpdateProductStock,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onBulkImportProducts,
  onAddCategory,
  onDeleteCategory,
  onAddPresetTag,
  onDeletePresetTag,
  onAddPresetBadge,
  onDeletePresetBadge,
  onUpdateOrderStatus,
  onAssignCourier,
  onAddCourier,
  onDeleteCourier,
  onAddPromo,
  onTogglePromo,
  onDeletePromo,
  deliveryFee = 25,
  freeShippingThreshold = 200,
  onUpdateDeliverySettings,
  onUpdatePaymentMethod,
  onAddPaymentMethod,
  onDeletePaymentMethod,
}) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'categories' | 'features' | 'orders' | 'couriers' | 'promos' | 'shipping' | 'payments'>('stats');

  // Delivery settings form
  const [currentDeliveryFee, setCurrentDeliveryFee] = useState<number | ''>(deliveryFee);
  const [currentFreeThreshold, setCurrentFreeThreshold] = useState<number | ''>(freeShippingThreshold);
  const [deliverySavedNotice, setDeliverySavedNotice] = useState(false);

  // Add Courier form
  const [showAddCourier, setShowAddCourier] = useState(false);
  const [courierName, setCourierName] = useState('');
  const [courierPhone, setCourierPhone] = useState('');
  const [courierEmail, setCourierEmail] = useState('');
  const [courierPassword, setCourierPassword] = useState('123');
  const [courierVehicle, setCourierVehicle] = useState('سيارة مبردة - بيشة');

  // Add product form
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProdNameAr, setNewProdNameAr] = useState('');
  const [newProdPrice, setNewProdPrice] = useState<number | ''>(25);
  const [newProdOldPrice, setNewProdOldPrice] = useState<number | ''>('');
  const [newProdWeightOrVolume, setNewProdWeightOrVolume] = useState<number | ''>(250);
  const [newProdUnit, setNewProdUnit] = useState<'gram' | 'ml' | 'litr' | 'kg' | 'piece' | 'box'>('gram');
  const [newProdCategory, setNewProdCategory] = useState<string>('swedish');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1582058091505-f87aede55a60?w=600&auto=format&fit=crop&q=80');
  const [newProdDesc, setNewProdDesc] = useState('');
  
  // Manager Feature Badges & Tags
  const [newProdBadge, setNewProdBadge] = useState('');
  const [newProdIsPopular, setNewProdIsPopular] = useState(false);
  const [newProdIsNew, setNewProdIsNew] = useState(true);
  const [newProdTags, setNewProdTags] = useState<string[]>(['طازج']);
  const [customTagInput, setCustomTagInput] = useState('');

  // Excel Import / Export & Product Management State
  const [showExcelManager, setShowExcelManager] = useState(false);
  const [isImportingExcel, setIsImportingExcel] = useState(false);
  const [importResult, setImportResult] = useState<ExcelImportResult | null>(null);

  // Product Search & Category Filter inside Admin
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');

  // Individual Product Editing State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Direct Badges & Tags Management Page State
  const [badgeSearchQuery, setBadgeSearchQuery] = useState('');
  const [badgeFilterMode, setBadgeFilterMode] = useState<'all' | 'with-badge' | 'without-badge'>('all');

  // Deletion Confirmation States
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [courierToDelete, setCourierToDelete] = useState<CourierAccount | null>(null);
  const [promoToDelete, setPromoToDelete] = useState<PromoCode | null>(null);
  const [paymentMethodToDelete, setPaymentMethodToDelete] = useState<PaymentMethodConfig | null>(null);

  const handleExcelFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImportingExcel(true);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const buffer = evt.target?.result as ArrayBuffer;
        const result = parseExcelProducts(buffer, categories, presetTags);
        setImportResult(result);

        if (result.addedProducts.length > 0 && onBulkImportProducts) {
          onBulkImportProducts(result.addedProducts, result.newCategoriesAdded, result.newTagsAdded);
        }
      } catch (err: any) {
        setImportResult({
          success: false,
          totalRowsProcessed: 0,
          successCount: 0,
          failCount: 1,
          addedProducts: [],
          newCategoriesAdded: [],
          newTagsAdded: [],
          errors: [{ rowNumber: 1, productName: 'الملف', reason: `خطأ في قراءة ملف الاكسل: ${err?.message || 'تأكد من اختيار ملف اكسل (.xlsx, .xls, .csv)'}` }],
        });
      } finally {
        setIsImportingExcel(false);
        e.target.value = '';
      }
    };

    reader.onerror = () => {
      setIsImportingExcel(false);
      alert('حدث خطأ أثناء قراءة الملف. يرجى إعادة المحاولة.');
    };

    reader.readAsArrayBuffer(file);
  };

  // Action Success Toast Notification State
  const [actionToast, setActionToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => {
      setActionToast(null);
    }, 3500);
  };

  // Category Creation Form State
  const [newCatNameAr, setNewCatNameAr] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('🍬');

  // Feature Tag Creation Form State
  const [newGlobalTag, setNewGlobalTag] = useState('');

  // Preset Badge Creation Form State
  const [newGlobalBadge, setNewGlobalBadge] = useState('');

  // Orders Sublists & Filtering State
  const [orderSubTab, setOrderSubTab] = useState<'all' | 'waited' | 'preparing' | 'shipped' | 'completed' | 'failed'>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Promos form state
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoType, setNewPromoType] = useState<'percentage' | 'fixed'>('percentage');
  const [newPromoValue, setNewPromoValue] = useState<number | ''>(15);

  // Custom Payment Method Form State
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [newPayNameAr, setNewPayNameAr] = useState('');
  const [newPayDescAr, setNewPayDescAr] = useState('');
  const [newPayExtraFee, setNewPayExtraFee] = useState<number | ''>(0);
  const [newPayIcon, setNewPayIcon] = useState('💳');

  const handleAddPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayNameAr.trim()) return;
    if (onAddPaymentMethod) {
      onAddPaymentMethod({
        id: `pay-${Date.now()}`,
        nameAr: newPayNameAr.trim(),
        nameEn: newPayNameAr.trim(),
        descriptionAr: newPayDescAr.trim() || 'وسيلة دفع آمنة وسريعة',
        extraFee: newPayExtraFee === '' ? 0 : Number(newPayExtraFee),
        enabled: true,
        icon: newPayIcon || '💳'
      });
    }
    setNewPayNameAr('');
    setNewPayDescAr('');
    setNewPayExtraFee(0);
    setShowAddPaymentModal(false);
  };

  if (!isOpen) return null;

  const totalSales = orders.reduce((sum, o) => sum + o.total, 0);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdNameAr.trim() || newProdPrice === '' || !newProdCategory) {
      triggerToast('يرجى تعبئة الحقول الأساسية الإجبارية: اسم المنتج، السعر، والتصنيف! ⚠️');
      return;
    }

    const getUnitLabel = (u: string) => {
      switch (u) {
        case 'litr': return 'لتر';
        case 'ml': return 'مل';
        case 'kg': return 'كيلو';
        case 'piece': return 'قطعة';
        case 'box': return 'علبة';
        case 'gram':
        default: return 'جرام';
      }
    };
    const unitLabel = getUnitLabel(newProdUnit);
    const weightVolumeText = newProdWeightOrVolume !== '' ? `${newProdWeightOrVolume} ${unitLabel}` : undefined;

    const numericPrice = Number(newProdPrice);
    const numericOldPrice = newProdOldPrice !== '' ? Number(newProdOldPrice) : undefined;

    let finalSellingPrice = numericPrice;
    let finalOldPrice = numericOldPrice;
    if (numericOldPrice && numericOldPrice > 0 && numericPrice > 0 && numericOldPrice !== numericPrice) {
      finalSellingPrice = Math.min(numericPrice, numericOldPrice);
      finalOldPrice = Math.max(numericPrice, numericOldPrice);
    }

    const prod: Product = {
      id: `prod-${Date.now()}`,
      nameAr: newProdNameAr.trim(),
      nameEn: newProdNameAr.trim(),
      price: finalSellingPrice,
      originalPrice: finalOldPrice,
      oldPrice: finalOldPrice,
      discountPercent: (finalOldPrice && finalSellingPrice && finalOldPrice > finalSellingPrice) ? Math.round(((finalOldPrice - finalSellingPrice) / finalOldPrice) * 100) : undefined,
      weightGrams: (newProdUnit === 'gram' || newProdUnit === 'kg') && newProdWeightOrVolume !== '' ? (newProdUnit === 'kg' ? Number(newProdWeightOrVolume) * 1000 : Number(newProdWeightOrVolume)) : undefined,
      volumeMl: (newProdUnit === 'ml' || newProdUnit === 'litr') && newProdWeightOrVolume !== '' ? (newProdUnit === 'litr' ? Number(newProdWeightOrVolume) * 1000 : Number(newProdWeightOrVolume)) : undefined,
      weightVolumeText,
      unit: newProdUnit,
      weightOrVolume: newProdWeightOrVolume !== '' ? Number(newProdWeightOrVolume) : undefined,
      category: newProdCategory,
      image: newProdImage || 'https://images.unsplash.com/photo-1582058091505-f87aede55a60?w=600&auto=format&fit=crop&q=80',
      rating: 5,
      reviewsCount: 1,
      isBestSeller: newProdIsPopular,
      isNew: newProdIsNew,
      badge: newProdBadge.trim() || undefined,
      tags: newProdTags,
      descriptionAr: newProdDesc || 'منتج طازج من عالم الحلويات.',
      inStock: true
    };

    onAddProduct(prod);
    setShowAddProductModal(false);
    triggerToast('تمت إضافة المنتج الجديد للمتجر بنجاح! 🛍️');

    // Reset Form
    setNewProdNameAr('');
    setNewProdPrice(25);
    setNewProdOldPrice('');
    setNewProdWeightOrVolume(250);
    setNewProdUnit('gram');
    setNewProdDesc('');
    setNewProdBadge('');
    setNewProdIsPopular(false);
    setNewProdIsNew(true);
    setNewProdTags(['طازج']);
  };

  const handleCreateCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatNameAr.trim()) return;

    const categorySlug = `cat-${Date.now()}`;
    onAddCategory({
      id: categorySlug,
      nameAr: newCatNameAr.trim(),
      nameEn: newCatNameAr.trim(),
      iconName: newCatIcon.trim() || '🏷️',
      color: 'from-pink-500 to-purple-500'
    });

    setNewCatNameAr('');
    setNewCatIcon('🍬');
    triggerToast('تمت إضافة التصنيف الجديد بنجاح! 🏷️');
  };

  const handleCreateTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGlobalTag.trim()) return;

    onAddPresetTag(newGlobalTag.trim());
    setNewGlobalTag('');
    triggerToast('تمت إضافة الوسم الجديد لقائمة الوسوم المعتمدة! 🔖');
  };

  const handleCreateBadgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGlobalBadge.trim()) return;

    if (onAddPresetBadge) {
      onAddPresetBadge(newGlobalBadge.trim());
    }
    setNewGlobalBadge('');
    triggerToast('تمت إضافة الشارة الجديدة لقائمة الشارات المعتمدة! ✨');
  };

  const handleCreateCourier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courierName.trim() || !courierPhone.trim() || !courierPassword.trim()) return;

    const newC: CourierAccount = {
      id: `courier-${Date.now()}`,
      name: courierName.trim(),
      phone: courierPhone.trim(),
      email: courierEmail.trim() || `${courierPhone.trim()}@bisha-candy.com`,
      password: courierPassword.trim(),
      vehicle: courierVehicle.trim() || 'سيارة مبردة - بيشة',
      status: 'active'
    };

    onAddCourier(newC);
    setShowAddCourier(false);
    setCourierName('');
    setCourierPhone('');
    setCourierEmail('');
    setCourierPassword('123');
  };

  const handleAddPromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoCode.trim() || newPromoValue === '') return;
    if (onAddPromo) {
      onAddPromo(newPromoCode.trim().toUpperCase(), newPromoType, Number(newPromoValue));
    }
    setNewPromoCode('');
    setNewPromoValue(15);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#4a2c2a] dir-rtl pb-16 animate-fadeIn relative">
      {/* Floating Action Toast Notification */}
      {actionToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white font-black text-xs px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2.5 border border-emerald-300/40 animate-bounce">
          <Check className="w-4 h-4 text-emerald-200 shrink-0" />
          <span>{actionToast}</span>
        </div>
      )}

      {/* Top Header Navigation Bar */}
      <div className="sticky top-0 z-30 bg-gradient-to-r from-purple-950 via-purple-900 to-indigo-950 text-white shadow-xl border-b border-purple-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
              👑
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-xl text-white">صفحة إدارة كاندي وورلد بيشة</h1>
                <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-xs">
                  Admin Page
                </span>
              </div>
              <p className="text-xs text-purple-200 font-medium mt-0.5">
                إدارة شاملة لمنتجات، مبيعات، مخزون، وتوزيع الشحنات على المندوبين بمدينة بيشة 🌴
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold px-5 py-2.5 rounded-2xl border border-white/25 transition cursor-pointer shadow-md"
          >
            <ArrowRight className="w-4 h-4 text-purple-200" />
            <span>العودة لتصفح المتجر 🛒</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">

        {/* Tab Navigation */}
        <div className="flex bg-white p-2 rounded-2xl border border-gray-200 shadow-xs text-xs font-bold gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>الإحصائيات والملخص</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'products'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>إدارة المنتجات ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'categories'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>إدارة التصنيفات والوسوم</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>جميع الطلبات ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('couriers')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer ${
              activeTab === 'couriers'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>إدارة المندوبين ({couriers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('promos')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer ${
              activeTab === 'promos'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>كوبونات الخصم والعرُوض</span>
          </button>

          <button
            onClick={() => setActiveTab('shipping')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'shipping'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>إعدادات سعر التوصيل 🚚</span>
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'payments'
                ? 'bg-purple-700 text-white shadow-md'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>وسائل الدفع والرسوم 💳</span>
          </button>
        </div>

          {/* TAB 1: OVERVIEW & STATS */}
          {activeTab === 'stats' && (
            <AdminStatsView
              orders={orders}
              products={products}
              couriers={couriers}
              categories={categories}
              deliveryFee={deliveryFee}
            />
          )}

          {/* TAB 2: PRODUCTS MANAGEMENT & EXCEL IMPORT/EXPORT */}
          {activeTab === 'products' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Product Management Header & Quick Actions */}
              <div className="bg-white p-5 rounded-3xl border border-purple-100 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div>
                    <h3 className="font-extrabold text-base text-purple-950 flex items-center gap-2">
                      <Package className="w-5 h-5 text-purple-600" />
                      <span>إدارة واستيراد المنتجات (Excel Import & Export)</span>
                    </h3>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">
                      يمكنك رفع ملف Excel لإضافة أو تحديث المنتجات، وسيتم إنشاء التصنيفات والوسوم الجديدة تلقائياً 🚀
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    {/* Toggle Excel Manager */}
                    <button
                      onClick={() => setShowExcelManager(!showExcelManager)}
                      className={`py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer ${
                        showExcelManager
                          ? 'bg-emerald-700 text-white shadow-md'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      <span>{showExcelManager ? 'إغلاق لوحة Excel' : 'استيراد/تصدير Excel 📊'}</span>
                    </button>

                    {/* Download Template */}
                    <button
                      onClick={() => downloadSampleProductsTemplate(products, categories)}
                      className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                      title="تحميل ملف Excel نموذجي لتعرف الحقول المطلوبة"
                    >
                      <Download className="w-4 h-4 text-amber-600" />
                      <span>تحميل النموذج التجريبي 📄</span>
                    </button>

                    {/* Export Current Products to Excel */}
                    <button
                      onClick={() => exportProductsToExcel(products, categories)}
                      className="bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-purple-600" />
                      <span>تصدير المنتجات الحالية ({products.length})</span>
                    </button>

                    {/* Add Product Manual Button */}
                    <button
                      onClick={() => setShowAddProductModal(!showAddProductModal)}
                      className="bg-purple-700 hover:bg-purple-800 text-white py-2 px-4 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة منتج يدوي</span>
                    </button>
                  </div>
                </div>

                {/* EXCEL IMPORT & EXPORT PANEL */}
                {showExcelManager && (
                  <div className="bg-gradient-to-br from-purple-50/50 via-emerald-50/30 to-indigo-50/50 p-5 rounded-2xl border-2 border-dashed border-emerald-300 space-y-5 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-md">
                          📊
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-gray-900">رفع واستيراد شيت المنتجات (Excel File)</h4>
                          <p className="text-xs text-gray-600 font-medium">
                            ارفع ملف اكسل بتنسيق <code className="bg-white px-1.5 py-0.5 rounded text-emerald-800 font-mono font-bold">.xlsx</code> أو <code className="bg-white px-1.5 py-0.5 rounded text-emerald-800 font-mono font-bold">.csv</code>
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => downloadSampleProductsTemplate(products, categories)}
                        className="text-xs bg-white hover:bg-emerald-50 text-emerald-800 font-bold px-3.5 py-1.5 rounded-xl border border-emerald-300 transition cursor-pointer flex items-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>معاينة وتنزيل شيت أمثلة (Sample)</span>
                      </button>
                    </div>

                    {/* Guidance Notes Box */}
                    <div className="bg-white/80 p-3.5 rounded-xl border border-emerald-100 text-xs text-slate-700 space-y-1">
                      <div className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-emerald-600" />
                        <span>تعليمات هامة قبل رفع الملف:</span>
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-slate-600 pr-2">
                        <li>تأكد من وجود عمود <strong className="text-gray-900">اسم المنتج بالعربي</strong> و <strong className="text-gray-900">السعر (ر.س)</strong> لكل سطر.</li>
                        <li>إذا كان عمود <strong className="text-gray-900">القسم</strong> يحتوي أسماء أقسام جديدة، سيقوم النظام بإنشائها تلقائياً!</li>
                        <li>إذا كان عمود <strong className="text-gray-900">الوسوم (Tags)</strong> يحتوي وسوماً جديدة (مثل: حامض، طازج، بدون جيلاتين)، ستضاف تلقائياً.</li>
                        <li>بعد الاستيراد، ستظهر لك حصيلة العمليات بالتفصيل مع تحديد الأسطر الفاشلة في حال وجود أخطاء.</li>
                      </ul>
                    </div>

                    {/* Drag and Drop File Input Area */}
                    <div className="relative border-2 border-dashed border-purple-300 hover:border-purple-600 bg-white rounded-2xl p-6 text-center transition cursor-pointer group">
                      <input
                        type="file"
                        accept=".xlsx, .xls, .csv"
                        onChange={handleExcelFileUpload}
                        disabled={isImportingExcel}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-12 h-12 bg-purple-100 group-hover:bg-purple-200 text-purple-700 rounded-2xl flex items-center justify-center transition shadow-inner">
                          {isImportingExcel ? (
                            <RefreshCw className="w-6 h-6 animate-spin text-purple-700" />
                          ) : (
                            <Upload className="w-6 h-6 text-purple-700" />
                          )}
                        </div>
                        <div>
                          <p className="font-extrabold text-sm text-purple-950">
                            {isImportingExcel ? 'جاري قراءة واستيراد ملف Excel...' : 'اضغط هنا لاختيار ملف Excel أو قم بسحبه وإفلاته هنا'}
                          </p>
                          <p className="text-xs text-gray-500 font-medium mt-0.5">
                            يدعم ملفات .XLSX و .XLS و .CSV
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* IMPORT SUMMARY REPORT (POST-UPLOAD RESULT) */}
                    {importResult && (
                      <div className="bg-white p-5 rounded-2xl border border-purple-200 shadow-md space-y-4 animate-fadeIn">
                        {/* Status Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            {importResult.failCount === 0 ? (
                              <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center">
                                <CheckCircle2 className="w-5 h-5" />
                              </div>
                            ) : (
                              <div className="w-8 h-8 bg-amber-100 text-amber-700 rounded-lg flex items-center justify-center">
                                <AlertTriangle className="w-5 h-5" />
                              </div>
                            )}
                            <div>
                              <h5 className="font-extrabold text-sm text-gray-900">
                                {importResult.failCount === 0
                                  ? 'اكتمل استيراد البيانات بنجاح تام! 🎉'
                                  : 'اكتمل الاستيراد مع وجود بعض الأخطاء في أسطر معينة ⚠️'}
                              </h5>
                              <p className="text-xs text-gray-500">
                                ملخص معالجة الملف السريعة
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => setImportResult(null)}
                            className="text-xs text-gray-400 hover:text-gray-700 font-bold px-2 py-1 rounded"
                          >
                            إغلاق التقرير ✕
                          </button>
                        </div>

                        {/* Metric Cards Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-bold">
                          <div className="bg-slate-50 p-3 rounded-xl border border-gray-200 text-center">
                            <span className="block text-gray-500 text-[10px] mb-0.5">إجمالي الأسطر</span>
                            <span className="text-base text-gray-900 font-mono font-black">{importResult.totalRowsProcessed}</span>
                          </div>

                          <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-center">
                            <span className="block text-emerald-700 text-[10px] mb-0.5">تمت إضافتها بنجاح</span>
                            <span className="text-base text-emerald-800 font-mono font-black">{importResult.successCount} منتج</span>
                          </div>

                          <div className="bg-purple-50 p-3 rounded-xl border border-purple-200 text-center">
                            <span className="block text-purple-700 text-[10px] mb-0.5">أقسام جديدة أضيفت</span>
                            <span className="text-base text-purple-900 font-mono font-black">{importResult.newCategoriesAdded.length} قسم</span>
                          </div>

                          <div className={`p-3 rounded-xl border text-center ${
                            importResult.failCount > 0 ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-slate-50 border-gray-200 text-gray-600'
                          }`}>
                            <span className="block text-[10px] mb-0.5">أسطر لم تنجح</span>
                            <span className="text-base font-mono font-black">{importResult.failCount} صفوف</span>
                          </div>
                        </div>

                        {/* Automatic Categories & Tags Info Badges */}
                        {(importResult.newCategoriesAdded.length > 0 || importResult.newTagsAdded.length > 0) && (
                          <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-100 space-y-2 text-xs">
                            {importResult.newCategoriesAdded.length > 0 && (
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-purple-950">🏷️ التصنيفات الجديدة المنشأة تلقائياً:</span>
                                {importResult.newCategoriesAdded.map((cat) => (
                                  <span key={cat.id} className="bg-purple-200 text-purple-900 text-[11px] font-bold px-2.5 py-0.5 rounded-lg">
                                    {cat.iconName} {cat.nameAr}
                                  </span>
                                ))}
                              </div>
                            )}

                            {importResult.newTagsAdded.length > 0 && (
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-purple-950">🔖 الوسوم والتاجز الجديدة المنشأة تلقائياً:</span>
                                {importResult.newTagsAdded.map((tag, idx) => (
                                  <span key={idx} className="bg-emerald-100 text-emerald-900 text-[11px] font-bold px-2 py-0.5 rounded-lg">
                                    ✓ {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* DETAILED ERRORS TABLE FOR UNSUCCESSFUL ROWS */}
                        {importResult.errors.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-gray-100">
                            <div className="flex items-center gap-2 text-rose-700 font-extrabold text-xs">
                              <AlertCircle className="w-4 h-4" />
                              <span>بيان الأسطر غير الناجحة وأسباب المشكلة (Determined Unsuccessful Rows):</span>
                            </div>

                            <div className="overflow-x-auto border border-rose-200 rounded-xl bg-rose-50/30">
                              <table className="w-full text-right text-xs">
                                <thead className="bg-rose-100/80 text-rose-950 font-bold border-b border-rose-200">
                                  <tr>
                                    <th className="p-2.5 w-24">رقم السطر</th>
                                    <th className="p-2.5 w-48">اسم المنتج بالمستند</th>
                                    <th className="p-2.5">سبب عدم الاستيراد والملاحظة</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-rose-100 text-gray-800">
                                  {importResult.errors.map((err, idx) => (
                                    <tr key={idx} className="hover:bg-rose-100/40">
                                      <td className="p-2.5 font-mono font-bold text-rose-900">
                                        سطر {err.rowNumber}
                                      </td>
                                      <td className="p-2.5 font-bold text-gray-900">
                                        {err.productName || 'غير محدد'}
                                      </td>
                                      <td className="p-2.5 text-rose-800 font-medium">
                                        {err.reason}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            <p className="text-[11px] text-gray-500 font-medium">
                              💡 نصيحة: يمكنك تعديل القيم المذكورة في ملف Excel وإعادة رفعه مرة أخرى ليتم استيرادها فوراً.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Add Product Form Collapse */}
              {showAddProductModal && (
                <form onSubmit={handleCreateProduct} className="bg-white p-6 rounded-3xl border border-purple-200 shadow-md space-y-5 animate-fadeIn">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-600" />
                      <h4 className="font-extrabold text-sm text-purple-950">إضافة منتج جديد للمتجر</h4>
                    </div>
                    <span className="text-xs bg-purple-100 text-purple-800 font-bold px-2.5 py-0.5 rounded-full">
                      نموذج إضافة المبيعات والمنتجات
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
                    {/* 1. Item Name */}
                    <div className="space-y-1.5">
                      <label className="text-gray-700 block">اسم المنتج (Item Name) <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: بوبس فاكهة التنين الحامض"
                        value={newProdNameAr}
                        onChange={(e) => setNewProdNameAr(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-medium outline-none transition"
                      />
                    </div>

                    {/* 2. Category */}
                    <div className="space-y-1.5">
                      <label className="text-gray-700 block">القسم / التصنيف (Category) <span className="text-rose-500">*</span></label>
                      <select
                        value={newProdCategory}
                        onChange={(e) => setNewProdCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-medium outline-none transition"
                      >
                        {categories.filter(c => c.id !== 'all').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.nameAr}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* 3. Selling Price */}
                    <div className="space-y-1.5">
                      <label className="text-gray-700 block">سعر البيع الحالي (Price) <span className="text-rose-500">*</span></label>
                      <div className="relative">
                        <input
                          type="number"
                          required
                          min="1"
                          placeholder="مثال: 25"
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-mono outline-none transition pl-12"
                        />
                        <span className="absolute left-3 top-2.5 text-gray-500 text-xs font-bold">ر.س</span>
                      </div>
                    </div>

                    {/* 4. Old Price before Premium Price */}
                    <div className="space-y-1.5">
                      <label className="text-gray-700 block">السعر الأصلي قبل الخصم (Old Price) <span className="text-gray-400 font-normal">(اختياري)</span></label>
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          placeholder="مثال: 35 (سيظهر مشطوباً قبل السعر الحالي)"
                          value={newProdOldPrice}
                          onChange={(e) => setNewProdOldPrice(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-mono outline-none transition pl-12"
                        />
                        <span className="absolute left-3 top-2.5 text-gray-500 text-xs font-bold">ر.س</span>
                      </div>
                      {newProdOldPrice && newProdPrice && Number(newProdOldPrice) > Number(newProdPrice) && (
                        <div className="text-[11px] text-rose-700 font-bold bg-rose-50 border border-rose-200 p-2 rounded-xl flex items-center justify-between">
                          <span>🔥 نسبة الخصم المحسوبة: {Math.round(((Number(newProdOldPrice) - Number(newProdPrice)) / Number(newProdOldPrice)) * 100)}%</span>
                          <span>توفير: {Number(newProdOldPrice) - Number(newProdPrice)} ر.س</span>
                        </div>
                      )}
                    </div>

                    {/* Custom Badge Control */}
                    <div className="space-y-2 md:col-span-2 bg-purple-50/70 p-3.5 rounded-2xl border border-purple-200">
                      <label className="text-xs font-bold text-purple-950 block flex items-center justify-between">
                        <span>🏷️ شارة / وسم بارز مخصص للمنتج (Custom Badge):</span>
                        {newProdBadge && (
                          <span className="text-[10px] bg-rose-600 text-white font-black px-2 py-0.5 rounded-full shadow-2xs">
                            الشارة الحالية: {newProdBadge}
                          </span>
                        )}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="اكتب شارة مخصصة مثل: عرض خاص 🔥 أو توصيل مجاني 🚚 أو طعم حامض 🍋"
                          value={newProdBadge}
                          onChange={(e) => setNewProdBadge(e.target.value)}
                          className="flex-1 bg-white border border-gray-300 focus:border-purple-600 rounded-xl px-3.5 py-2 text-xs text-gray-900 font-bold outline-none"
                        />
                        {newProdBadge && (
                          <button
                            type="button"
                            onClick={() => setNewProdBadge('')}
                            className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold rounded-xl cursor-pointer"
                          >
                            مسح ✕
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="text-[11px] text-purple-900 font-bold block w-full">اختيار من الشارات المعتمدة بالمتجر:</span>
                        {presetBadges.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setNewProdBadge(preset)}
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                              newProdBadge === preset
                                ? 'bg-purple-700 text-white border-purple-800 shadow-xs'
                                : 'bg-white hover:bg-purple-100 text-purple-950 border-purple-200'
                            }`}
                          >
                            + {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 5. Weight or Volume (Gram or ML) */}
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-gray-700 block">الوزن أو الحجم (Gram or ML) <span className="text-gray-400 font-normal">(اختياري)</span></label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder="مثال: 250 أو 330"
                          value={newProdWeightOrVolume}
                          onChange={(e) => setNewProdWeightOrVolume(e.target.value === '' ? '' : Number(e.target.value))}
                          className="flex-1 bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-mono outline-none transition"
                        />
                        <select
                          value={newProdUnit}
                          onChange={(e) => setNewProdUnit(e.target.value as any)}
                          className="bg-slate-100 border border-gray-300 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-800"
                        >
                          <option value="gram">جرام (g)</option>
                          <option value="ml">مل (ml)</option>
                          <option value="litr">لتر (L)</option>
                          <option value="kg">كيلو (kg)</option>
                          <option value="piece">قطعة / حبة</option>
                          <option value="box">علبة / صندوق</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* 7. Product Explanation / Description */}
                  <div className="space-y-1.5 text-xs font-bold">
                    <label className="text-gray-700 block">شرح ووصف المنتج (Product Explanation) <span className="text-gray-400 font-normal">(اختياري)</span></label>
                    <textarea
                      rows={3}
                      placeholder="اكتب شرحاً مفصلاً ومميزاً عن طعم المنتج، القوام، المكونات العطرية أو طريقة التقديم..."
                      value={newProdDesc}
                      onChange={(e) => setNewProdDesc(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-2xl p-3 text-xs text-gray-900 font-medium outline-none transition resize-none"
                    ></textarea>
                  </div>

                  {/* 8. Manager Features & Badges (Coming Soon, Popular, New) */}
                  <div className="space-y-3 pt-2 border-t border-gray-100">
                    <label className="text-xs font-bold text-gray-900 block">
                      ميزات وشارات المدير (Manager Special Features & Badges):
                    </label>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Badge: Popular / Bestseller */}
                      <label className={`flex items-center gap-2.5 p-3 rounded-2xl border cursor-pointer transition ${
                        newProdIsPopular ? 'bg-amber-50 border-amber-400 text-amber-950 font-bold shadow-xs' : 'bg-slate-50 border-gray-200 text-gray-700'
                      }`}>
                        <input
                          type="checkbox"
                          checked={newProdIsPopular}
                          onChange={(e) => setNewProdIsPopular(e.target.checked)}
                          className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                        />
                        <div className="text-xs">
                          <span className="block font-bold">الأكثر شعبية 🔥</span>
                          <span className="text-[10px] text-gray-500 font-normal">Popular / Bestseller</span>
                        </div>
                      </label>

                      {/* Badge: New Arrival */}
                      <label className={`flex items-center gap-2.5 p-3 rounded-2xl border cursor-pointer transition ${
                        newProdIsNew ? 'bg-indigo-50 border-indigo-400 text-indigo-950 font-bold shadow-xs' : 'bg-slate-50 border-gray-200 text-gray-700'
                      }`}>
                        <input
                          type="checkbox"
                          checked={newProdIsNew}
                          onChange={(e) => setNewProdIsNew(e.target.checked)}
                          className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                        />
                        <div className="text-xs">
                          <span className="block font-bold">وصول جديد ✨</span>
                          <span className="text-[10px] text-gray-500 font-normal">New Arrival</span>
                        </div>
                      </label>
                    </div>

                    {/* Custom Tags & Presets */}
                    <div className="space-y-2 pt-2">
                      <span className="text-xs font-bold text-gray-700 block">وسوم وميزات إضافية للمنتج (Product Tags):</span>
                      
                      {/* Preset Tags Clickable */}
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {presetTags.map((preset) => {
                          const isSelected = newProdTags.includes(preset);
                          return (
                            <button
                              type="button"
                              key={preset}
                              onClick={() => {
                                if (isSelected) {
                                  setNewProdTags(newProdTags.filter(t => t !== preset));
                                } else {
                                  setNewProdTags([...newProdTags, preset]);
                                }
                              }}
                              className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                                isSelected
                                  ? 'bg-purple-700 text-white shadow-xs'
                                  : 'bg-slate-100 hover:bg-slate-200 text-gray-700 border border-gray-200'
                              }`}
                            >
                              {isSelected ? `✓ ${preset}` : `+ ${preset}`}
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Tag Input */}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="أضف ميزة أو وسم خاص واضغط إضافة..."
                          value={customTagInput}
                          onChange={(e) => setCustomTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (customTagInput.trim() && !newProdTags.includes(customTagInput.trim())) {
                                setNewProdTags([...newProdTags, customTagInput.trim()]);
                                setCustomTagInput('');
                              }
                            }
                          }}
                          className="flex-1 bg-slate-50 border border-gray-300 rounded-xl px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (customTagInput.trim() && !newProdTags.includes(customTagInput.trim())) {
                              setNewProdTags([...newProdTags, customTagInput.trim()]);
                              setCustomTagInput('');
                            }
                          }}
                          className="bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-bold px-3.5 py-1.5 rounded-xl transition cursor-pointer"
                        >
                          إضافة ميزة
                        </button>
                      </div>

                      {/* Display Selected Tags */}
                      {newProdTags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {newProdTags.map((tag, idx) => (
                            <span key={idx} className="bg-purple-100 text-purple-900 text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                              <span>{tag}</span>
                              <button
                                type="button"
                                onClick={() => setNewProdTags(newProdTags.filter(t => t !== tag))}
                                className="hover:text-rose-600 font-extrabold cursor-pointer text-sm"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Image URL / Selector */}
                  <div className="space-y-1.5 text-xs font-bold pt-2 border-t border-gray-100">
                    <label className="text-gray-700 block">رابط صورة المنتج (Image URL):</label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="url"
                        placeholder="https://..."
                        value={newProdImage}
                        onChange={(e) => setNewProdImage(e.target.value)}
                        className="flex-1 bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono"
                      />
                      {newProdImage && (
                        <img src={newProdImage} alt="preview" className="w-10 h-10 rounded-xl object-cover border border-gray-200 shrink-0 shadow-xs" />
                      )}
                    </div>
                  </div>

                  {/* Form Buttons */}
                  <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setShowAddProductModal(false)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-extrabold py-2.5 px-5 rounded-2xl cursor-pointer transition"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 text-white text-xs font-extrabold py-2.5 px-6 rounded-2xl shadow-lg cursor-pointer transition flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>حفظ ونشر المنتج الجديد</span>
                    </button>
                  </div>
                </form>
              )}

              {/* SEARCH & FILTER CONTROLS FOR PRODUCTS */}
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
                <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="بحث باسم المنتج، القسم، أو الوسم..."
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-1.5 outline-none focus:border-purple-600 transition"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-gray-500 whitespace-nowrap">تصفية حسب القسم:</span>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="bg-slate-50 border border-gray-200 rounded-xl px-3 py-1.5 outline-none font-bold text-gray-800"
                  >
                    <option value="all">جميع الأقسام ({products.length})</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Products Table */}
              {(() => {
                const filteredProducts = products.filter((p) => {
                  const matchesCategory = productCategoryFilter === 'all' || p.category === productCategoryFilter;
                  const query = productSearchQuery.trim().toLowerCase();
                  if (!query) return matchesCategory;
                  const matchesName = p.nameAr?.toLowerCase().includes(query) || p.nameEn?.toLowerCase().includes(query);
                  const matchesTags = p.tags?.some(t => t.toLowerCase().includes(query));
                  return matchesCategory && (matchesName || matchesTags);
                });

                return (
                  <div className="overflow-x-auto border border-gray-200 rounded-2xl bg-white shadow-xs">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-100 text-gray-700 border-b border-gray-200 font-bold">
                        <tr>
                          <th className="p-3">المنتج والاسم</th>
                          <th className="p-3">الوزن / الحجم</th>
                          <th className="p-3">السعر الحالي / الأصلي</th>
                          <th className="p-3">الميزات والشارات</th>
                          <th className="p-3">حالة التوفر (بيشة)</th>
                          <th className="p-3">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredProducts.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-gray-500 font-bold">
                              لا توجد منتجات مطابقة للبحث أو التصفية الحالية.
                            </td>
                          </tr>
                        ) : (
                          filteredProducts.map((p) => (
                            <tr key={p.id} className="hover:bg-purple-50/30 transition">
                              <td className="p-3 font-bold">
                                <div className="flex items-center gap-2.5">
                                  <img src={p.image} alt={p.nameAr} className="w-10 h-10 rounded-xl object-cover shrink-0 border border-gray-200" />
                                  <div>
                                    <span className="block text-gray-900 font-extrabold">{p.nameAr}</span>
                                    <span className="text-[10px] text-purple-700 font-bold bg-purple-50 px-1.5 py-0.5 rounded border border-purple-100">
                                      {categories.find(c => c.id === p.category)?.nameAr || p.category}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3">
                                <span className="bg-slate-100 text-slate-800 font-mono font-bold px-2 py-0.5 rounded-md">
                                  {p.weightVolumeText || (p.weightGrams ? `${p.weightGrams} جرام` : p.volumeMl ? `${p.volumeMl} مل` : 'غير محدد')}
                                </span>
                              </td>
                              <td className="p-3 font-bold">
                                {(() => {
                                  const discRate = calculateDiscountRate(p);
                                  const effOrig = getEffectiveOriginalPrice(p);
                                  return (
                                    <div className="flex flex-col gap-0.5">
                                      <span className="text-pink-700 font-black font-mono">{p.price} ر.س</span>
                                      {effOrig && (
                                        <span className="text-[10px] text-gray-400 line-through font-mono">{effOrig} ر.س</span>
                                      )}
                                      {discRate !== null && (
                                        <span className="text-[10px] text-rose-600 font-black bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded w-fit">
                                          خصم {discRate}%
                                        </span>
                                      )}
                                    </div>
                                  );
                                })()}
                              </td>
                              <td className="p-3">
                                <div className="flex flex-wrap gap-1">
                                  {p.badge && (
                                    <span className="bg-rose-100 text-rose-950 text-[10px] font-black px-2 py-0.5 rounded-md border border-rose-200">
                                      🏷️ {p.badge}
                                    </span>
                                  )}
                                  {p.isBestSeller && (
                                    <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-md">
                                      🔥 الأكثر شعبية
                                    </span>
                                  )}
                                  {p.isNew && (
                                    <span className="bg-indigo-100 text-indigo-900 text-[10px] font-bold px-2 py-0.5 rounded-md">
                                      ✨ جديد
                                    </span>
                                  )}
                                  {p.tags && p.tags.slice(0, 2).map((t, idx) => (
                                    <span key={idx} className="bg-slate-100 text-gray-700 text-[10px] font-medium px-1.5 py-0.5 rounded-md">
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="p-3">
                                <button
                                  onClick={() => onUpdateProductStock(p.id, !p.inStock)}
                                  className={`flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full cursor-pointer transition ${
                                    p.inStock ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                                  }`}
                                >
                                  {p.inStock ? 'متوفر بالمستودع ✅' : 'غير متوفر ❌'}
                                </button>
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-2">
                                  {/* Edit Button */}
                                  <button
                                    onClick={() => setEditingProduct({ ...p })}
                                    className="p-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 rounded-lg transition cursor-pointer"
                                    title="تعديل المنتج"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>

                                  {/* Delete Button */}
                                  {onDeleteProduct && (
                                    <button
                                      onClick={() => setProductToDelete(p)}
                                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition cursor-pointer"
                                      title="حذف المنتج"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              })()}

              {/* PRODUCT EDIT MODAL */}
              {editingProduct && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-purple-100 max-h-[90vh] overflow-y-auto space-y-4 animate-fadeIn dir-rtl">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <h3 className="font-extrabold text-base text-purple-950 flex items-center gap-2">
                        <Edit3 className="w-5 h-5 text-purple-600" />
                        <span>تعديل بيانيات المنتج: {editingProduct.nameAr}</span>
                      </h3>
                      <button
                        onClick={() => setEditingProduct(null)}
                        className="text-gray-400 hover:text-gray-700 p-1 rounded-full cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (onUpdateProduct && editingProduct) {
                          const numPrice = Number(editingProduct.price);
                          const rawOld = editingProduct.originalPrice ?? editingProduct.oldPrice;
                          const numOld = rawOld !== undefined && rawOld !== null && (rawOld as any) !== '' ? Number(rawOld) : undefined;
                          
                          let finalSellingPrice = numPrice;
                          let finalOldPrice = numOld;
                          if (numOld && numOld > 0 && numPrice > 0 && numOld !== numPrice) {
                            finalSellingPrice = Math.min(numPrice, numOld);
                            finalOldPrice = Math.max(numPrice, numOld);
                          }

                          const finalProduct: Product = { 
                            ...editingProduct,
                            price: finalSellingPrice,
                            originalPrice: finalOldPrice,
                            oldPrice: finalOldPrice,
                            discountPercent: (finalOldPrice && finalSellingPrice && finalOldPrice > finalSellingPrice) 
                              ? Math.round(((finalOldPrice - finalSellingPrice) / finalOldPrice) * 100) 
                              : undefined
                          };
                          onUpdateProduct(finalProduct);
                          triggerToast('تم حفظ تعديلات المنتج وتطبيقها فوراً في المتجر! ✨');
                        }
                        setEditingProduct(null);
                      }}
                      className="space-y-4 text-xs font-bold"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-gray-700 block">اسم المنتج بالعربي:</label>
                          <input
                            type="text"
                            required
                            value={editingProduct.nameAr}
                            onChange={(e) => setEditingProduct({ ...editingProduct, nameAr: e.target.value })}
                            className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-gray-700 block">القسم / التصنيف:</label>
                          <select
                            value={editingProduct.category}
                            onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                            className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs"
                          >
                            {categories.filter(c => c.id !== 'all').map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.nameAr}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-gray-700 block">سعر البيع الحالي (ر.س):</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={editingProduct.price}
                            onChange={(e) => {
                              const newPrice = Number(e.target.value);
                              const currentOld = editingProduct.originalPrice ?? editingProduct.oldPrice;
                              const newDiscount = currentOld && currentOld > newPrice 
                                ? Math.round(((currentOld - newPrice) / currentOld) * 100) 
                                : undefined;
                              setEditingProduct({ 
                                ...editingProduct, 
                                price: newPrice,
                                discountPercent: newDiscount
                              });
                            }}
                            className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono font-black"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-gray-700 block">السعر الأصلي قبل الخصم (ر.س):</label>
                          <input
                            type="number"
                            placeholder="اتركه فارغاً إذا لا يوجد خصم"
                            value={editingProduct.originalPrice ?? editingProduct.oldPrice ?? ''}
                            onChange={(e) => {
                              const val = e.target.value !== '' ? Number(e.target.value) : undefined;
                              const priceVal = editingProduct.price;
                              const newDiscount = val && val > priceVal 
                                ? Math.round(((val - priceVal) / val) * 100) 
                                : undefined;
                              setEditingProduct({ 
                                ...editingProduct, 
                                originalPrice: val,
                                oldPrice: val,
                                discountPercent: newDiscount
                              });
                            }}
                            className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono font-black text-rose-600"
                          />
                          {(() => {
                            const effectiveOld = editingProduct.originalPrice ?? editingProduct.oldPrice;
                            if (effectiveOld && editingProduct.price && effectiveOld > editingProduct.price) {
                              const disc = Math.round(((effectiveOld - editingProduct.price) / effectiveOld) * 100);
                              return (
                                <div className="text-[11px] text-rose-700 font-bold bg-rose-50 border border-rose-200 p-2 rounded-xl flex items-center justify-between mt-1">
                                  <span>🔥 نسبة الخصم: {disc}%</span>
                                  <span>توفير: {effectiveOld - editingProduct.price} ر.س</span>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>

                        {/* Custom Badge Input in Edit Modal */}
                        <div className="space-y-2 md:col-span-2 bg-purple-50/70 p-3.5 rounded-2xl border border-purple-200">
                          <label className="text-xs font-bold text-purple-950 block flex items-center justify-between">
                            <span>🏷️ الشارة / الوسم البارز على كرت المنتج (Custom Badge):</span>
                            {editingProduct.badge && (
                              <span className="text-[10px] bg-rose-600 text-white font-black px-2 py-0.5 rounded-full shadow-2xs">
                                الشارة الحالية: {editingProduct.badge}
                              </span>
                            )}
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="مثال: عرض خاص 🔥 أو توصيل مجاني 🚚 أو طعم حامض 🍋"
                              value={editingProduct.badge || ''}
                              onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value || undefined })}
                              className="flex-1 bg-white border border-gray-300 focus:border-purple-600 rounded-xl px-3 py-2 text-xs text-gray-900 font-bold outline-none"
                            />
                            {editingProduct.badge && (
                              <button
                                type="button"
                                onClick={() => setEditingProduct({ ...editingProduct, badge: undefined })}
                                className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold rounded-xl cursor-pointer"
                              >
                                حذف الشارة ✕
                              </button>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <span className="text-[11px] text-purple-900 font-bold block w-full">اختيار من الشارات المعتمدة بالمتجر:</span>
                            {presetBadges.map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setEditingProduct({ ...editingProduct, badge: preset })}
                                className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                                  editingProduct.badge === preset
                                    ? 'bg-purple-700 text-white border-purple-800 shadow-xs'
                                    : 'bg-white hover:bg-purple-100 text-purple-950 border-purple-200'
                                }`}
                              >
                                + {preset}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1 md:col-span-2">
                          <label className="text-gray-700 block">الوزن / الحجم وتحديد نوع الوحدة (غرام، مل، لتر...):</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={editingProduct.weightVolumeText || ''}
                              onChange={(e) => setEditingProduct({ ...editingProduct, weightVolumeText: e.target.value })}
                              className="flex-1 bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs"
                              placeholder="مثال: 250 جرام أو 1 لتر"
                            />
                            <select
                              value={editingProduct.unit || 'gram'}
                              onChange={(e) => {
                                const newU = e.target.value;
                                setEditingProduct({ ...editingProduct, unit: newU });
                              }}
                              className="bg-slate-100 border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-800"
                            >
                              <option value="gram">غرام (g)</option>
                              <option value="ml">مل (ml)</option>
                              <option value="litr">لتر (L)</option>
                              <option value="kg">كيلو (kg)</option>
                              <option value="piece">قطعة / حبة</option>
                              <option value="box">علبة / صندوق</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-gray-700 block">الوصف والشرح:</label>
                        <textarea
                          rows={3}
                          value={editingProduct.descriptionAr}
                          onChange={(e) => setEditingProduct({ ...editingProduct, descriptionAr: e.target.value })}
                          className="w-full bg-slate-50 border border-gray-300 rounded-xl p-2.5 text-xs font-medium"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-gray-700 block">رابط صورة المنتج:</label>
                        <input
                          type="url"
                          value={editingProduct.image}
                          onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                          className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-extrabold py-2 px-4 rounded-xl cursor-pointer"
                        >
                          إلغاء
                        </button>
                        <button
                          type="submit"
                          className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-extrabold py-2 px-5 rounded-xl cursor-pointer"
                        >
                          حفظ التعديلات
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: CATEGORIES AND TAGS MANAGEMENT */}
          {activeTab === 'categories' && (
            <div className="space-y-8 animate-fadeIn">
              {/* SECTION 1: CATEGORY MANAGEMENT */}
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <Layers className="w-5 h-5 text-purple-600" />
                      <h3 className="font-extrabold text-sm text-[#4a2c2a]">1. إدارة تصنيفات المتجر</h3>
                    </div>
                    <span className="text-xs bg-purple-100 text-purple-800 font-bold px-2.5 py-0.5 rounded-full">
                      {categories.length} تصنيف متاح
                    </span>
                  </div>

                  <form onSubmit={handleCreateCategorySubmit} className="space-y-4 text-xs font-bold">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Category Name */}
                      <div className="space-y-1.5">
                        <label className="text-gray-700 block">اسم التصنيف <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          placeholder="مثال: حلويات كورية أو شبسات حارة"
                          value={newCatNameAr}
                          onChange={(e) => setNewCatNameAr(e.target.value)}
                          className="w-full bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-medium outline-none"
                        />
                      </div>

                      {/* Category Icon / Emoji */}
                      <div className="space-y-1.5">
                        <label className="text-gray-700 block">رمز أو أيقونة التصنيف (Custom Icon / Emoji) <span className="text-rose-500">*</span></label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="text"
                            required
                            placeholder="اكتب رمزاً أو إيموجي (مثال: 🍬, 🍿, 🥤, 🔥, ⚡)"
                            value={newCatIcon}
                            onChange={(e) => setNewCatIcon(e.target.value)}
                            className="flex-1 bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-medium outline-none"
                          />
                          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-lg shrink-0 shadow-2xs">
                            {newCatIcon || '🏷️'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Quick Emoji Suggestions */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] text-gray-500 font-medium block">اختيارات سريعة للإيموجي والأيقونات:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {['🍬', '🍿', '🥤', '🔥', '⚡', '🎁', '✨', '🍪', '🇯🇵', '🇺🇸', '🇸🇪', '👑', '🍋', '🍭', '🍦', '🍩'].map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setNewCatIcon(emoji)}
                            className={`w-8 h-8 rounded-lg border text-base flex items-center justify-center transition cursor-pointer ${
                              newCatIcon === emoji ? 'bg-purple-600 text-white border-purple-600 scale-110 shadow-xs' : 'bg-slate-50 border-gray-200 hover:bg-slate-100'
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-gray-100">
                      <button
                        type="submit"
                        className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-extrabold py-2.5 px-6 rounded-2xl shadow-md cursor-pointer transition flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>إضافة التصنيف فوراً</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* List of Categories */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs text-gray-800">التصنيفات الحالية بالمتجر:</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categories.map((cat) => (
                      <div key={cat.id} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 font-bold flex items-center justify-center text-lg shrink-0">
                            {cat.iconName.length <= 4 ? cat.iconName : '🏷️'}
                          </div>
                          <div>
                            <span className="font-extrabold text-xs text-purple-950 block">{cat.nameAr}</span>
                            <span className="text-[10px] text-purple-700 font-bold bg-purple-50 px-1.5 py-0.2 rounded border border-purple-100 inline-block mt-0.5">
                              {cat.id === 'all' ? `${products.length} منتج` : `${products.filter(p => p.category === cat.id).length} منتج`}
                            </span>
                          </div>
                        </div>

                        {cat.id !== 'all' ? (
                          <button
                            type="button"
                            onClick={() => setCategoryToDelete(cat)}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 p-2 rounded-xl border border-rose-200 transition cursor-pointer shrink-0"
                            title="حذف التصنيف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-1 rounded-lg shrink-0">
                            أساسي
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <hr className="border-gray-200" />

              {/* SECTION 2: TAGS & FEATURES MANAGEMENT */}
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <Bookmark className="w-5 h-5 text-purple-600" />
                      <h3 className="font-extrabold text-sm text-[#4a2c2a]">2. إدارة وسوم وميزات المنتجات (Tags)</h3>
                    </div>
                    <span className="text-xs bg-purple-100 text-purple-800 font-bold px-2.5 py-0.5 rounded-full">
                      {presetTags.length} ميزة معتمدة
                    </span>
                  </div>

                  <form onSubmit={handleCreateTagSubmit} className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="اكتب اسم ميزة جديدة (مثال: خالي من الجلوتين، شحن مبرد، حلال ✅)..."
                      value={newGlobalTag}
                      onChange={(e) => setNewGlobalTag(e.target.value)}
                      className="flex-1 bg-slate-50 border border-gray-300 focus:border-purple-600 rounded-2xl px-4 py-2.5 text-xs text-gray-900 font-medium outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-extrabold py-2.5 px-6 rounded-2xl shadow-md cursor-pointer transition flex items-center gap-2 shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة الميزة</span>
                    </button>
                  </form>
                </div>

                {/* List of Feature Tags */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs text-gray-800">قائمة وسوم وميزات المنتجات المتاحة:</h4>
                  <div className="flex flex-wrap gap-2.5 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
                    {presetTags.map((tag) => (
                      <div
                        key={tag}
                        className="bg-purple-50 border border-purple-200 text-purple-950 font-bold text-xs px-3.5 py-2 rounded-2xl flex items-center gap-2 shadow-2xs hover:bg-purple-100 transition"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => onDeletePresetTag(tag)}
                          className="text-gray-400 hover:text-rose-600 font-extrabold cursor-pointer text-sm p-0.5 transition"
                          title="حذف هذه الميزة"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <hr className="border-gray-200" />

              {/* SECTION 3: BADGES MANAGEMENT */}
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-rose-600" />
                      <h3 className="font-extrabold text-sm text-[#4a2c2a]">3. إدارة الشارات البارزة المتاحة (Badges)</h3>
                    </div>
                    <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2.5 py-0.5 rounded-full">
                      {presetBadges.length} شارة معتمدة
                    </span>
                  </div>

                  <form onSubmit={handleCreateBadgeSubmit} className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="اكتب اسم شارة جديدة (مثال: عرض خاص 🔥، توصيل مجاني 🚚، خصم 20% 💥)..."
                      value={newGlobalBadge}
                      onChange={(e) => setNewGlobalBadge(e.target.value)}
                      className="flex-1 bg-slate-50 border border-gray-300 focus:border-rose-600 rounded-2xl px-4 py-2.5 text-xs text-gray-900 font-medium outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold py-2.5 px-6 rounded-2xl shadow-md cursor-pointer transition flex items-center gap-2 shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة الشارة</span>
                    </button>
                  </form>
                </div>

                {/* List of Feature Badges */}
                <div className="space-y-3">
                  <h4 className="font-extrabold text-xs text-gray-800">قائمة الشارات البارزة المعتمدة بالمتجر:</h4>
                  <div className="flex flex-wrap gap-2.5 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
                    {presetBadges.map((badge) => (
                      <div
                        key={badge}
                        className="bg-rose-50 border border-rose-200 text-rose-950 font-extrabold text-xs px-3.5 py-2 rounded-2xl flex items-center gap-2 shadow-2xs hover:bg-rose-100 transition"
                      >
                        <span>{badge}</span>
                        {onDeletePresetBadge && (
                          <button
                            type="button"
                            onClick={() => onDeletePresetBadge(badge)}
                            className="text-gray-400 hover:text-rose-600 font-extrabold cursor-pointer text-sm p-0.5 transition"
                            title="حذف هذه الشارة"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <hr className="border-gray-200" />

              {/* SECTION 4: DIRECT PRODUCT BADGES & TAGS CONTROL HUB */}
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-purple-900 via-pink-900 to-rose-900 text-white p-5 rounded-3xl shadow-lg space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shadow-inner border border-white/30 shrink-0">
                        🏷️
                      </div>
                      <div>
                        <h3 className="font-black text-base text-white">4. التحكم المباشر بشارات ووسوم جميع المنتجات</h3>
                        <p className="text-xs text-purple-200">
                          إسناد الشارات المعتمدة والوسوم لكل منتج بضغطة زر مباشرة!
                        </p>
                      </div>
                    </div>
                    <span className="text-xs bg-rose-500 text-white font-extrabold px-3.5 py-1 rounded-full shadow-xs border border-rose-300/40">
                      {products.filter(p => p.badge).length} منتج به شارة بارزة
                    </span>
                  </div>

                  {/* Search and Filters for Badge Management */}
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <input
                        type="text"
                        placeholder="ابحث باسم المنتج أو الشارة..."
                        value={badgeSearchQuery}
                        onChange={(e) => setBadgeSearchQuery(e.target.value)}
                        className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl py-2 pr-9 pl-4 text-xs text-white placeholder-purple-200 focus:outline-none focus:bg-white/20 font-bold"
                      />
                      <Search className="w-4 h-4 text-purple-200 absolute right-3 top-2.5" />
                    </div>

                    <div className="flex items-center bg-white/10 backdrop-blur-md p-1 rounded-2xl border border-white/20 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setBadgeFilterMode('all')}
                        className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${badgeFilterMode === 'all' ? 'bg-white text-purple-950 font-black shadow-xs' : 'text-purple-100 hover:text-white'}`}
                      >
                        الكل ({products.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setBadgeFilterMode('with-badge')}
                        className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${badgeFilterMode === 'with-badge' ? 'bg-rose-500 text-white font-black shadow-xs' : 'text-purple-100 hover:text-white'}`}
                      >
                        مع شارة ({products.filter(p => p.badge).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setBadgeFilterMode('without-badge')}
                        className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${badgeFilterMode === 'without-badge' ? 'bg-white text-purple-950 font-black shadow-xs' : 'text-purple-100 hover:text-white'}`}
                      >
                        بدون شارة ({products.filter(p => !p.badge).length})
                      </button>
                    </div>
                  </div>
                </div>

                {/* Product Cards List for Inline Badge & Tag Control */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products
                    .filter(p => {
                      if (badgeFilterMode === 'with-badge' && !p.badge) return false;
                      if (badgeFilterMode === 'without-badge' && p.badge) return false;
                      if (badgeSearchQuery.trim()) {
                        const q = badgeSearchQuery.toLowerCase().trim();
                        const matchName = p.nameAr.toLowerCase().includes(q);
                        const matchBadge = p.badge && p.badge.toLowerCase().includes(q);
                        const matchTag = p.tags && p.tags.some(t => t.toLowerCase().includes(q));
                        return matchName || matchBadge || matchTag;
                      }
                      return true;
                    })
                    .map((p) => (
                      <div key={p.id} className="bg-white p-4 rounded-3xl border border-gray-200 shadow-2xs space-y-3 hover:border-purple-300 transition">
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.nameAr} className="w-14 h-14 rounded-2xl object-cover border border-gray-100 shrink-0" />
                          <div className="flex-1 overflow-hidden">
                            <h4 className="font-extrabold text-xs text-purple-950 truncate">{p.nameAr}</h4>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-pink-600 font-mono font-black text-xs">{p.price} ر.س</span>
                              {(p.originalPrice || p.oldPrice) && (
                                <span className="text-gray-400 line-through font-mono text-[10px]">
                                  {p.originalPrice ?? p.oldPrice} ر.س
                                </span>
                              )}
                              {p.badge && (
                                <span className="bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-2xs">
                                  {p.badge} ✨
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Direct Price & Old Price Editor */}
                        <div className="space-y-1.5 bg-pink-50/60 p-2.5 rounded-2xl border border-pink-100">
                          <span className="text-[11px] text-pink-950 font-extrabold block">تعديل الأسعار والخصم المباشر:</span>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-gray-600 font-bold block mb-0.5">سعر البيع الحالي (ر.س):</label>
                              <input
                                type="number"
                                value={p.price}
                                onChange={(e) => {
                                  const newPrice = Number(e.target.value);
                                  const oldVal = p.originalPrice ?? p.oldPrice;
                                  let finalSelling = newPrice;
                                  let finalOld = oldVal;
                                  if (oldVal && oldVal > 0 && newPrice > 0 && oldVal !== newPrice) {
                                    finalSelling = Math.min(newPrice, oldVal);
                                    finalOld = Math.max(newPrice, oldVal);
                                  }
                                  const updated = {
                                    ...p,
                                    price: finalSelling,
                                    originalPrice: finalOld,
                                    oldPrice: finalOld,
                                    discountPercent: (finalOld && finalSelling && finalOld > finalSelling) ? Math.round(((finalOld - finalSelling) / finalOld) * 100) : undefined
                                  };
                                  onUpdateProduct(updated);
                                }}
                                className="w-full bg-white border border-gray-300 focus:border-pink-600 rounded-xl px-2.5 py-1 text-xs font-bold font-mono text-gray-900"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-gray-600 font-bold block mb-0.5">السعر الأصلي قبل الخصم:</label>
                              <input
                                type="number"
                                placeholder="بدون خصم"
                                value={p.originalPrice ?? p.oldPrice ?? ''}
                                onChange={(e) => {
                                  const val = e.target.value !== '' ? Number(e.target.value) : undefined;
                                  let finalSelling = p.price;
                                  let finalOld = val;
                                  if (val && val > 0 && p.price > 0 && val !== p.price) {
                                    finalSelling = Math.min(p.price, val);
                                    finalOld = Math.max(p.price, val);
                                  }
                                  const updated = {
                                    ...p,
                                    price: finalSelling,
                                    originalPrice: finalOld,
                                    oldPrice: finalOld,
                                    discountPercent: (finalOld && finalSelling && finalOld > finalSelling) ? Math.round(((finalOld - finalSelling) / finalOld) * 100) : undefined
                                  };
                                  onUpdateProduct(updated);
                                }}
                                className="w-full bg-white border border-gray-300 focus:border-pink-600 rounded-xl px-2.5 py-1 text-xs font-bold font-mono text-rose-600"
                              />
                            </div>
                          </div>
                          {(() => {
                            const effOld = p.originalPrice ?? p.oldPrice;
                            if (effOld && effOld > p.price) {
                              const disc = Math.round(((effOld - p.price) / effOld) * 100);
                              return (
                                <div className="text-[10px] text-rose-700 font-extrabold bg-rose-100/70 p-1.5 rounded-xl flex items-center justify-between mt-1">
                                  <span>خصم محتسب تلقائياً: {disc}% 🔥</span>
                                  <span>توفير العميل: {effOld - p.price} ر.س</span>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>

                        {/* Inline Badge Editor */}
                        <div className="space-y-1.5 bg-purple-50/60 p-2.5 rounded-2xl border border-purple-100">
                          <span className="text-[11px] text-purple-900 font-extrabold block">تعديل الشارة (Badge):</span>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              placeholder="مثال: عرض خاص 🔥"
                              value={p.badge || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                onUpdateProduct({ ...p, badge: val || undefined });
                              }}
                              className="flex-1 bg-white border border-gray-300 focus:border-purple-600 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-900"
                            />
                            {p.badge && (
                              <button
                                type="button"
                                onClick={() => onUpdateProduct({ ...p, badge: undefined })}
                                className="bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-bold px-2.5 py-1.5 rounded-xl cursor-pointer transition shrink-0"
                              >
                                إزالة
                              </button>
                            )}
                          </div>
                          
                          {/* Quick Presets */}
                          <div className="flex flex-wrap gap-1 pt-1">
                            {presetBadges.map(preset => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => onUpdateProduct({ ...p, badge: preset })}
                                className={`text-[9px] font-bold px-2 py-0.5 rounded-lg border cursor-pointer transition ${
                                  p.badge === preset ? 'bg-purple-700 text-white border-purple-800' : 'bg-white hover:bg-purple-100 text-purple-900 border-purple-200'
                                }`}
                              >
                                + {preset}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Product Tags */}
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-500 font-bold block">الوسوم والميزات المسندة للمنتج:</span>
                          <div className="flex flex-wrap gap-1">
                            {p.tags.map(t => (
                              <span key={t} className="bg-slate-100 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                                {t}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updatedTags = p.tags.filter(tag => tag !== t);
                                    onUpdateProduct({ ...p, tags: updatedTags });
                                  }}
                                  className="text-gray-400 hover:text-rose-600 font-black cursor-pointer px-0.5"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                            {presetTags.filter(pt => !p.tags.includes(pt)).slice(0, 4).map(pt => (
                              <button
                                key={pt}
                                type="button"
                                onClick={() => {
                                  onUpdateProduct({ ...p, tags: [...p.tags, pt] });
                                }}
                                className="text-[9px] bg-purple-50 text-purple-700 hover:bg-purple-100 font-bold px-2 py-0.5 rounded-md border border-purple-200 cursor-pointer"
                              >
                                + {pt}
                              </button>
                            ))}
                          </div>
                        </div>

                      </div>
                    ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: ORDERS MANAGEMENT REDESIGNED */}
          {activeTab === 'orders' && (() => {
            const waitedCount = orders.filter(o => o.status === 'received').length;
            const preparingCount = orders.filter(o => o.status === 'preparing').length;
            const shippedCount = orders.filter(o => o.status === 'shipped').length;
            const completedCount = orders.filter(o => o.status === 'delivered').length;
            const failedCount = orders.filter(o => o.status === 'failed').length;
            const totalRevenue = orders.filter(o => o.status !== 'failed').reduce((sum, o) => sum + o.total, 0);

            const filteredOrders = orders.filter((ord) => {
              if (orderSubTab === 'waited' && ord.status !== 'received') return false;
              if (orderSubTab === 'preparing' && ord.status !== 'preparing') return false;
              if (orderSubTab === 'shipped' && ord.status !== 'shipped') return false;
              if (orderSubTab === 'completed' && ord.status !== 'delivered') return false;
              if (orderSubTab === 'failed' && ord.status !== 'failed') return false;

              if (orderSearchQuery.trim()) {
                const q = orderSearchQuery.toLowerCase().trim();
                const matchId = ord.orderId.toLowerCase().includes(q);
                const matchName = ord.customerName.toLowerCase().includes(q);
                const matchPhone = ord.phone.includes(q);
                const matchDistrict = ord.district.toLowerCase().includes(q);
                const matchAddress = ord.address.toLowerCase().includes(q);
                const matchCourier = ord.assignedCourier && ord.assignedCourier.toLowerCase().includes(q);
                return matchId || matchName || matchPhone || matchDistrict || matchAddress || matchCourier;
              }

              return true;
            });

            return (
              <div className="space-y-6 animate-fadeIn">
                {/* 1. TOP METRICS SUMMARY BAR */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="bg-purple-50/80 border border-purple-100 p-3 rounded-2xl flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-purple-900 font-bold block">إجمالي الطلبات</span>
                      <span className="text-sm font-black text-purple-950">{orders.length} طلب</span>
                    </div>
                  </div>

                  <div className="bg-amber-50/80 border border-amber-200/80 p-3 rounded-2xl flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-amber-900 font-bold block">بانتظار التجهيز</span>
                      <span className="text-sm font-black text-amber-950">{waitedCount} طلب</span>
                    </div>
                  </div>

                  <div className="bg-blue-50/80 border border-blue-100 p-3 rounded-2xl flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Package className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-blue-900 font-bold block">جاري التجهيز</span>
                      <span className="text-sm font-black text-blue-950">{preparingCount} طلب</span>
                    </div>
                  </div>

                  <div className="bg-purple-50/80 border border-purple-200 p-3 rounded-2xl flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-purple-900 font-bold block">جاري التوصيل</span>
                      <span className="text-sm font-black text-purple-950">{shippedCount} طلب</span>
                    </div>
                  </div>

                  <div className="bg-emerald-50/80 border border-emerald-100 p-3 rounded-2xl flex items-center gap-2.5 col-span-2 sm:col-span-1">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-900 font-bold block">المبيعات المعتمدة</span>
                      <span className="text-sm font-black text-emerald-950">{totalRevenue} ر.س</span>
                    </div>
                  </div>
                </div>

                {/* 2. SUBLISTS FILTER TABS */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-gray-200 pb-3">
                    <h3 className="font-extrabold text-sm text-[#4a2c2a] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-600" />
                      <span>إدارة وسجل الطلبات بمدينة بيشة</span>
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    <button
                      type="button"
                      onClick={() => setOrderSubTab('all')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                        orderSubTab === 'all'
                          ? 'bg-purple-900 text-white shadow-xs'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                      }`}
                    >
                      <span>الكل</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${orderSubTab === 'all' ? 'bg-purple-700 text-white' : 'bg-gray-100 text-gray-700'}`}>
                        {orders.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderSubTab('waited')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                        orderSubTab === 'waited'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-amber-900 hover:bg-amber-50 border border-amber-200'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>طلبات الانتظار (الجديدة)</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${orderSubTab === 'waited' ? 'bg-amber-800 text-white' : 'bg-amber-100 text-amber-900'}`}>
                        {waitedCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderSubTab('preparing')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                        orderSubTab === 'preparing'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-white text-blue-900 hover:bg-blue-50 border border-blue-200'
                      }`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>جاري التجهيز 📦</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${orderSubTab === 'preparing' ? 'bg-blue-800 text-white' : 'bg-blue-100 text-blue-900'}`}>
                        {preparingCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderSubTab('shipped')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                        orderSubTab === 'shipped'
                          ? 'bg-purple-700 text-white shadow-xs'
                          : 'bg-white text-purple-900 hover:bg-purple-50 border border-purple-200'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>جاري التوصيل 🚚</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${orderSubTab === 'shipped' ? 'bg-purple-900 text-white' : 'bg-purple-100 text-purple-900'}`}>
                        {shippedCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderSubTab('completed')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                        orderSubTab === 'completed'
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>المكتملة</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${orderSubTab === 'completed' ? 'bg-emerald-900 text-white' : 'bg-emerald-100 text-emerald-900'}`}>
                        {completedCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderSubTab('failed')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                        orderSubTab === 'failed'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'bg-white text-rose-900 hover:bg-rose-50 border border-rose-200'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>تعذر التسليم / ملغاة</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${orderSubTab === 'failed' ? 'bg-rose-800 text-white' : 'bg-rose-100 text-rose-900'}`}>
                        {failedCount}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 3. SEARCH & CONTROLS */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="ابحث برقم الطلب، اسم العميل، الجوال، الحي ببيشة، المندوب..."
                      value={orderSearchQuery}
                      onChange={(e) => setOrderSearchQuery(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-200 focus:border-purple-600 rounded-xl pr-9 pl-4 py-2 text-xs text-gray-900 font-medium outline-none"
                    />
                    {orderSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setOrderSearchQuery('')}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold"
                      >
                        مسح
                      </button>
                    )}
                  </div>

                  <div className="text-xs text-gray-500 font-bold shrink-0">
                    عرض <strong className="text-purple-900">{filteredOrders.length}</strong> من أصل {orders.length} طلب
                  </div>
                </div>

                {/* 4. ORDERS LIST */}
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-2">
                    <p className="text-xs text-gray-500 font-bold">لا توجد طلبات تطابق هذا التصنيف أو نتيجة البحث</p>
                    {orderSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setOrderSearchQuery('')}
                        className="text-xs text-purple-700 font-extrabold hover:underline"
                      >
                        إلغاء تصفية البحث
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => {
                      const isExpanded = expandedOrderId === ord.orderId;

                      return (
                        <div key={ord.orderId} className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden text-xs transition hover:border-purple-300">
                          {/* ORDER HEADER */}
                          <div className="bg-slate-50 p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono font-black text-purple-950 text-sm bg-purple-100 px-2.5 py-1 rounded-xl border border-purple-200">
                                {ord.orderId}
                              </span>
                              <span className="text-gray-500 text-[11px] font-medium flex items-center gap-1">
                                <Clock className="w-3 h-3 text-gray-400" />
                                {ord.createdAt}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {/* Payment Method Badge */}
                              <span className="bg-slate-200/80 text-slate-800 font-extrabold text-[10px] px-2.5 py-1 rounded-lg uppercase flex items-center gap-1">
                                <CreditCard className="w-3 h-3 text-slate-600" />
                                {ord.paymentMethod === 'applepay' && 'Apple Pay 🍎'}
                                {ord.paymentMethod === 'mada' && 'مدى 💳'}
                                {ord.paymentMethod === 'cod' && 'الدفع عند الاستلام 💵'}
                                {ord.paymentMethod === 'tabby' && 'تابي 🛍️'}
                                {ord.paymentMethod === 'tamara' && 'تمارا 📦'}
                              </span>

                              {/* Order Status Badge */}
                              <span className={`font-extrabold text-[11px] px-3 py-1 rounded-xl flex items-center gap-1.5 shadow-2xs ${
                                ord.status === 'received' ? 'bg-amber-100 text-amber-950 border border-amber-300' :
                                ord.status === 'preparing' ? 'bg-blue-100 text-blue-950 border border-blue-300' :
                                ord.status === 'shipped' ? 'bg-purple-100 text-purple-950 border border-purple-300' :
                                ord.status === 'delivered' ? 'bg-emerald-100 text-emerald-950 border border-emerald-300' :
                                'bg-rose-100 text-rose-950 border border-rose-300'
                              }`}>
                                {ord.status === 'received' && <Clock className="w-3.5 h-3.5 text-amber-700" />}
                                {ord.status === 'preparing' && <Package className="w-3.5 h-3.5 text-blue-700" />}
                                {ord.status === 'shipped' && <Truck className="w-3.5 h-3.5 text-purple-700" />}
                                {ord.status === 'delivered' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
                                {ord.status === 'failed' && <XCircle className="w-3.5 h-3.5 text-rose-700" />}

                                <span>
                                  {ord.status === 'received' && 'بانتظار التجهيز ⏳'}
                                  {ord.status === 'preparing' && 'جاري التجهيز 📦'}
                                  {ord.status === 'shipped' && 'جاري التوصيل 🚚'}
                                  {ord.status === 'delivered' && 'تم التسليم ✅'}
                                  {ord.status === 'failed' && 'تعذر التسليم ❌'}
                                </span>
                              </span>
                            </div>
                          </div>

                          {/* ORDER CONTENT BODY */}
                          <div className="p-4 space-y-4">
                            {/* Grid of Customer & Delivery Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/60 p-3.5 rounded-xl border border-gray-100">
                              {/* Customer Information */}
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5 text-gray-500 font-bold text-[11px]">
                                  <User className="w-3.5 h-3.5 text-purple-600" />
                                  <span>بيانات العميل:</span>
                                </div>
                                <p className="font-extrabold text-sm text-[#4a2c2a]">{ord.customerName}</p>
                                <div className="flex items-center gap-2 pt-0.5">
                                  <a
                                    href={`tel:${ord.phone}`}
                                    className="text-purple-700 hover:underline font-bold dir-ltr flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-100"
                                  >
                                    <Phone className="w-3 h-3" />
                                    <span>{ord.phone}</span>
                                  </a>
                                  <a
                                    href={`https://wa.me/966${ord.phone.replace(/^0/, '')}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-emerald-700 font-extrabold text-[10px] bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-200 transition"
                                  >
                                    واتساب 💬
                                  </a>
                                </div>
                              </div>

                              {/* Delivery Location in Bisha */}
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5 text-gray-500 font-bold text-[11px]">
                                  <MapPin className="w-3.5 h-3.5 text-purple-600" />
                                  <span>عنوان التوصيل بمدينة بيشة:</span>
                                </div>
                                <p className="font-extrabold text-xs text-gray-900">
                                  حي {ord.district}
                                </p>
                                <p className="text-gray-600 text-[11px] font-medium leading-relaxed">
                                  {ord.address}
                                </p>
                              </div>
                            </div>

                            {/* Courier Assignment Bar */}
                            <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/80 p-3 rounded-xl border border-amber-200">
                              <div className="flex items-center gap-2">
                                <Truck className="w-4 h-4 text-amber-700" />
                                <div>
                                  <span className="font-extrabold text-amber-950 block text-xs">تعيين مندوب التوصيل ببيشة:</span>
                                  {ord.assignedCourier ? (
                                    <span className="text-[11px] text-amber-800 font-medium">
                                      المندوب الحالي: <strong className="font-extrabold text-purple-900">{ord.assignedCourier}</strong>
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-rose-700 font-bold">⚠️ لم يتم تعيين مندوب لهذا الطلب بعد</span>
                                  )}
                                </div>
                              </div>

                              <select
                                value={ord.assignedCourier || ''}
                                onChange={(e) => onAssignCourier(ord.orderId, e.target.value)}
                                className="bg-white border border-amber-300 font-bold text-xs rounded-xl px-3 py-1.5 text-gray-800 shadow-2xs focus:ring-2 focus:ring-amber-500 outline-none cursor-pointer"
                              >
                                <option value="">-- اختر المندوب --</option>
                                {couriers.map((c) => (
                                  <option key={c.id} value={c.name}>
                                    {c.name} ({c.vehicle})
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Failure Reason if Failed */}
                            {ord.status === 'failed' && (
                              <div className="bg-rose-50 border border-rose-200 text-rose-950 p-3 rounded-xl text-xs font-bold space-y-1">
                                <div className="flex items-center gap-1.5 text-rose-800">
                                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                  <span>سبب تعذر التسليم الموثق:</span>
                                </div>
                                <p className="font-medium text-rose-900 pr-5">
                                  {ord.failureReason || 'لم يحدد السبب من قبل مندوب التوصيل'}
                                </p>
                              </div>
                            )}

                            {/* ITEMS ACCORDION TOGGLE */}
                            <div className="border-t border-gray-100 pt-2">
                              <button
                                type="button"
                                onClick={() => setExpandedOrderId(isExpanded ? null : ord.orderId)}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-purple-50 text-purple-950 transition cursor-pointer font-bold"
                              >
                                <div className="flex items-center gap-2">
                                  <ShoppingBag className="w-4 h-4 text-purple-600" />
                                  <span>تفاصيل محتويات الشحنة ({ord.items ? ord.items.length : 0} أصناف)</span>
                                </div>

                                <div className="flex items-center gap-3">
                                  <span className="font-black text-pink-700 text-sm">{ord.total} ر.س</span>
                                  {isExpanded ? <ChevronUp className="w-4 h-4 text-purple-600" /> : <ChevronDown className="w-4 h-4 text-purple-600" />}
                                </div>
                              </button>

                              {/* Expanded Order Items List */}
                              {isExpanded && (
                                <div className="mt-3 bg-slate-50/80 p-3.5 rounded-2xl border border-gray-200 space-y-3 animate-fadeIn">
                                  <div className="space-y-2">
                                    {ord.items && ord.items.map((item, idx) => (
                                      <div key={idx} className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-xl border border-gray-100">
                                        <div className="flex items-center gap-2.5">
                                          <img src={item.product.image} alt={item.product.nameAr} className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0" />
                                          <div>
                                            <span className="font-extrabold text-xs text-gray-900 block">{item.product.nameAr}</span>
                                            <span className="text-[10px] text-gray-500 font-medium">
                                              الكمية: <strong className="text-purple-700">{item.quantity}</strong> × {item.product.price} ر.س
                                            </span>
                                          </div>
                                        </div>

                                        <span className="font-extrabold text-xs text-purple-950">
                                          {item.quantity * item.product.price} ر.س
                                        </span>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Price Summary */}
                                  <div className="border-t border-gray-200 pt-2 space-y-1 text-[11px] font-bold text-gray-700">
                                    <div className="flex justify-between">
                                      <span>المجموع الفرعي:</span>
                                      <span>{ord.subtotal} ر.س</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>رسوم التوصيل ببيشة:</span>
                                      <span>{ord.shippingFee} ر.س</span>
                                    </div>
                                    {ord.discount > 0 && (
                                      <div className="flex justify-between text-emerald-700">
                                        <span>الخصم المطبق:</span>
                                        <span>-{ord.discount} ر.س</span>
                                      </div>
                                    )}
                                    <div className="flex justify-between text-sm font-black text-purple-950 pt-1 border-t border-gray-200">
                                      <span>المبلغ الإجمالي المكتمل:</span>
                                      <span className="text-pink-700">{ord.total} ر.س</span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* WORKFLOW STATUS CHANGER BAR */}
                            <div className="bg-purple-50/70 p-3 rounded-xl border border-purple-100 space-y-2">
                              <span className="font-extrabold text-purple-950 text-[11px] block">تحديث مرحلة وسير الطلب:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {(['received', 'preparing', 'shipped', 'delivered', 'failed'] as const).map((st) => {
                                  const isActive = ord.status === st;
                                  return (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() => onUpdateOrderStatus(ord.orderId, st)}
                                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1 ${
                                        isActive
                                          ? st === 'failed'
                                            ? 'bg-rose-600 text-white shadow-xs'
                                            : st === 'delivered'
                                            ? 'bg-emerald-600 text-white shadow-xs'
                                            : 'bg-purple-700 text-white shadow-xs'
                                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                                      }`}
                                    >
                                      {st === 'received' && '1. بانتظار التجهيز ⏳'}
                                      {st === 'preparing' && '2. جاري التجهيز 📦'}
                                      {st === 'shipped' && '3. جاري التوصيل 🚚'}
                                      {st === 'delivered' && '4. تم التسليم ✅'}
                                      {st === 'failed' && 'إلغاء / تعذر التسليم ❌'}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 4: COURIERS MANAGEMENT */}
          {activeTab === 'couriers' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
                <div>
                  <h3 className="font-extrabold text-sm text-[#4a2c2a]">
                    إدارة مندوبي وحسابات التوصيل المعتمدة ببيشة
                  </h3>
                  <p className="text-xs text-gray-500">
                    يمكن للمدير إضافة المندوبين وتخصيص الشحنات لكل مندوب بشكل منفصل.
                  </p>
                </div>

                <button
                  onClick={() => setShowAddCourier(!showAddCourier)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-md transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة مندوب توصيل جديد</span>
                </button>
              </div>

              {/* Add Courier Modal / Inline Form */}
              {showAddCourier && (
                <form onSubmit={handleCreateCourier} className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-3 text-xs animate-fadeIn">
                  <h4 className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-700" />
                    <span>بيانات المندوب الجديد</span>
                  </h4>
                  <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-gray-700 font-bold mb-1">اسم المندوب والحي:</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: علي الأكلبي (حي النزهة)"
                        value={courierName}
                        onChange={(e) => setCourierName(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl p-2 font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-bold mb-1">رقم الجوال:</label>
                      <input
                        type="text"
                        required
                        placeholder="05xxxxxxxx"
                        value={courierPhone}
                        onChange={(e) => setCourierPhone(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl p-2 font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-bold mb-1">كلمة مرور المندوب *</label>
                      <input
                        type="text"
                        required
                        placeholder="كلمة المرور"
                        value={courierPassword}
                        onChange={(e) => setCourierPassword(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl p-2 font-bold font-mono text-pink-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-bold mb-1">نوع المركبة:</label>
                      <input
                        type="text"
                        placeholder="سيارة مبردة - بيك آب"
                        value={courierVehicle}
                        onChange={(e) => setCourierVehicle(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl p-2 font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddCourier(false)}
                      className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-bold cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-extrabold shadow-sm cursor-pointer"
                    >
                      حفظ المندوب
                    </button>
                  </div>
                </form>
              )}

              {/* Courier List */}
              <div className="grid sm:grid-cols-2 gap-3">
                {couriers.map((c) => {
                  const assignedCount = orders.filter(o => o.assignedCourier === c.name).length;
                  return (
                    <div key={c.id} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs space-y-2 text-xs relative">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                            🚚
                          </div>
                          <div>
                            <p className="font-extrabold text-[#4a2c2a] text-sm">{c.name}</p>
                            <p className="text-[10px] text-gray-500">{c.phone}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setCourierToDelete(c)}
                          className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition cursor-pointer"
                          title="حذف حساب المندوب"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-gray-600 font-medium pt-1">
                        <span>المركبة: <strong className="text-gray-800">{c.vehicle}</strong></span>
                        <span className="bg-pink-100 text-pink-900 font-extrabold px-2 py-0.5 rounded-full text-[10px]">
                          كلمة المرور: {c.password || '123'}
                        </span>
                        <span className="bg-amber-100 text-amber-900 font-extrabold px-2 py-0.5 rounded-full text-[10px]">
                          الطلبات الموكلة: {assignedCount}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: PROMOS */}
          {activeTab === 'promos' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 text-white p-5 rounded-3xl shadow-md border border-purple-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-white/20">
                    🎟️
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-white">إدارة أكواد الخصم والكوبونات</h3>
                    <p className="text-xs text-purple-200">
                      يمكن للمدير إنشاء الكوبونات والتحكم في تفعيلها أو إيقافها فوراً لمنع الأكواد غير النشطة من العمل.
                    </p>
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-white/20 text-xs font-bold text-purple-100 flex items-center gap-2">
                  <span>الأكواد المفتوحة حالياً:</span>
                  <span className="bg-emerald-400 text-emerald-950 font-black px-2 py-0.5 rounded-full text-[11px]">
                    {promos.filter(p => p.isActive).length} من {promos.length}
                  </span>
                </div>
              </div>

              {/* Form to add new coupon */}
              <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-xs">
                <h4 className="font-extrabold text-xs text-purple-950 mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-purple-700" />
                    <span>إضافة كوبون خصم جديد</span>
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    حدد نوع الخصم: نسبة مئوية (%) أو مبلغ ثابت (ر.س)
                  </div>
                </h4>

                <form onSubmit={handleAddPromoSubmit} className="flex flex-wrap sm:flex-nowrap items-center gap-3">
                  {/* Code Input */}
                  <div className="flex-1 min-w-[160px]">
                    <input
                      type="text"
                      required
                      placeholder="كود الكوبون (مثال: BISHA20)"
                      value={newPromoCode}
                      onChange={(e) => setNewPromoCode(e.target.value)}
                      className="w-full bg-slate-50 border border-gray-300 rounded-2xl px-4 py-2.5 text-xs font-mono font-bold text-purple-950 uppercase focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
                    />
                  </div>

                  {/* Type Selector */}
                  <div className="flex bg-slate-100 p-1 rounded-2xl border border-gray-200 shrink-0">
                    <button
                      type="button"
                      onClick={() => setNewPromoType('percentage')}
                      className={`px-3 py-1.5 text-xs font-black rounded-xl transition cursor-pointer ${
                        newPromoType === 'percentage'
                          ? 'bg-purple-700 text-white shadow-2xs'
                          : 'text-gray-600 hover:text-purple-900'
                      }`}
                    >
                      نسبة مئوية (%)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewPromoType('fixed')}
                      className={`px-3 py-1.5 text-xs font-black rounded-xl transition cursor-pointer ${
                        newPromoType === 'fixed'
                          ? 'bg-purple-700 text-white shadow-2xs'
                          : 'text-gray-600 hover:text-purple-900'
                      }`}
                    >
                      مبلغ ثابت (ر.س)
                    </button>
                  </div>

                  {/* Value Input */}
                  <div className="w-36 relative shrink-0">
                    <input
                      type="number"
                      required
                      min="1"
                      max={newPromoType === 'percentage' ? 100 : 1000}
                      placeholder={newPromoType === 'percentage' ? 'نسبة الخصم' : 'مبلغ الخصم'}
                      value={newPromoValue}
                      onChange={(e) => setNewPromoValue(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full bg-slate-50 border border-gray-300 rounded-2xl px-4 py-2.5 text-xs font-bold text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
                    />
                    <span className="absolute left-3 top-2.5 text-xs text-gray-500 font-black">
                      {newPromoType === 'percentage' ? '%' : 'ر.س'}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-extrabold py-2.5 px-6 rounded-2xl shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة الكوبون</span>
                  </button>
                </form>
              </div>

              {/* Coupons Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {promos.length === 0 ? (
                  <div className="col-span-full text-center py-8 bg-white rounded-3xl border border-dashed border-gray-300 text-gray-500 text-xs">
                    لا يوجد أكواد خصم مضافة حالياً. أنشئ كودك الأول من النماذج أعلاه!
                  </div>
                ) : (
                  promos.map((pr) => {
                    const isPercentage = pr.type === 'percentage' || (!pr.type && (pr as any).discountPercent !== undefined);
                    const val = pr.discountValue ?? (pr as any).discountPercent ?? 0;

                    return (
                      <div
                        key={pr.id}
                        className={`p-4 rounded-3xl border transition shadow-xs flex flex-col justify-between gap-3 relative ${
                          pr.isActive
                            ? 'bg-white border-purple-200 hover:border-purple-300'
                            : 'bg-slate-50 border-gray-200 opacity-80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-purple-950 text-base tracking-wider">
                                {pr.code}
                              </span>
                              <span
                                className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                  pr.isActive
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}
                              >
                                {pr.isActive ? '⚡ نشط ومتاح' : '⛔ موقوف مغلق'}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-xs text-pink-600 font-black">
                                خصم بقيمة {val} {isPercentage ? '%' : 'ر.س'}
                              </span>
                              <span className="text-[10px] bg-purple-50 text-purple-800 px-2 py-0.5 rounded-md font-bold border border-purple-100">
                                {isPercentage ? 'نسبة مئوية' : 'مبلغ ثابت'}
                              </span>
                            </div>
                          </div>

                          {onDeletePromo && (
                            <button
                              type="button"
                              onClick={() => setPromoToDelete(pr)}
                              className="text-gray-400 hover:text-rose-600 p-1.5 rounded-xl hover:bg-rose-50 transition cursor-pointer"
                              title="حذف الكوبون نهائياً"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* Controls for manager */}
                        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                          <span className="text-[11px] text-gray-500 font-medium">
                            حالة الكوبون للعملاء:
                          </span>

                          {onTogglePromo && (
                            <button
                              type="button"
                              onClick={() => onTogglePromo(pr.id)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                                pr.isActive
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                              }`}
                            >
                              {pr.isActive ? (
                                <>
                                  <ToggleRight className="w-4 h-4 text-white" />
                                  <span>تعطيل الآن</span>
                                </>
                              ) : (
                                <>
                                  <ToggleLeft className="w-4 h-4 text-gray-600" />
                                  <span>تفعيل الآن</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 5: SHIPPING & DELIVERY SETTINGS */}
          {activeTab === 'shipping' && (
            <div className="space-y-6 max-w-3xl animate-fadeIn">
              <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white p-6 rounded-3xl shadow-lg border border-purple-800 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl shadow-inner">
                    🚚
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-white">إعدادات رسوم الشحن والتوصيل ببيشة</h3>
                    <p className="text-xs text-purple-200">
                      يمكنك تحديد تكلفة التوصيل القياسية والحد الأدنى للحصول على التوصيل المجاني للعملاء.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                {deliverySavedNotice && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-2xl flex items-center gap-2 text-xs font-black animate-fadeIn">
                    <span className="text-base">✅</span>
                    <span>تم حفظ إعدادات التوصيل والشحن الجديدة بنجاح! سيتم تطبيقها فوراً على السلة وصفحة الدفع.</span>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-purple-950">
                      سعر التوصيل القياسي داخل بيشة (ر.س):
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={currentDeliveryFee}
                        onChange={(e) => setCurrentDeliveryFee(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-slate-50 border border-gray-300 rounded-2xl py-3 px-4 text-sm font-black text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
                        placeholder="25"
                      />
                      <span className="absolute left-4 top-3.5 text-xs text-gray-500 font-bold">ر.س</span>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      الرسوم الثابتة التي يتحملها العميل عند الطلب إذا لم يبلغ الحد الأدنى للشحن المجاني.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-black text-purple-950">
                      الحد الأدنى للطلب للحصول على شحن مجاني (ر.س):
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="5"
                        value={currentFreeThreshold}
                        onChange={(e) => setCurrentFreeThreshold(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-slate-50 border border-gray-300 rounded-2xl py-3 px-4 text-sm font-black text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
                        placeholder="200"
                      />
                      <span className="absolute left-4 top-3.5 text-xs text-gray-500 font-bold">ر.س</span>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      الحد الذي إذا تجاوزه العميل يصبح سعر التوصيل 0 ر.س تلقائياً.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
                  <div className="text-xs text-purple-900 bg-purple-50 px-3.5 py-2 rounded-xl font-bold border border-purple-100">
                    💡 الوضع الحالي: الشحن بـ <span className="text-pink-600 font-black">{currentDeliveryFee || 0} ر.س</span> | مجاني للطلبات <span className="text-emerald-700 font-black">+{currentFreeThreshold || 0} ر.س</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const fee = currentDeliveryFee === '' ? 0 : Number(currentDeliveryFee);
                      const threshold = currentFreeThreshold === '' ? 0 : Number(currentFreeThreshold);
                      if (onUpdateDeliverySettings) {
                        onUpdateDeliverySettings(fee, threshold);
                      }
                      setDeliverySavedNotice(true);
                      setTimeout(() => setDeliverySavedNotice(false), 4000);
                    }}
                    className="bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-xs py-3 px-6 rounded-2xl shadow-md transition cursor-pointer flex items-center gap-2"
                  >
                    <span>حفظ التغييرات الآن 💾</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: PAYMENT METHODS & EXTRA COSTS */}
          {activeTab === 'payments' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 text-white p-6 rounded-3xl shadow-lg border border-purple-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/20">
                    💳
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-white">إدارة وسائل الدفع والرسوم الإضافية</h3>
                    <p className="text-xs text-purple-200 mt-0.5">
                      تحديد وسائل الدفع المتاحة للعملاء في بيشة، تفعيلها أو تعطيلها، وتخصيص الرسوم الإضافية (مثل رسوم الدفع عند الاستلام).
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddPaymentModal(!showAddPaymentModal)}
                  className="bg-white hover:bg-purple-50 text-purple-950 font-black text-xs py-2.5 px-5 rounded-2xl shadow-md transition cursor-pointer flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 text-purple-700" />
                  <span>إضافة طريقة دفع جديدة</span>
                </button>
              </div>

              {/* Add Custom Payment Method Form */}
              {showAddPaymentModal && (
                <div className="bg-white p-5 rounded-3xl border border-purple-200 shadow-md animate-fadeIn space-y-4">
                  <h4 className="font-extrabold text-sm text-purple-950 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-purple-600" />
                    <span>إضافة وسيلة دفع إضافية جديدة</span>
                  </h4>

                  <form onSubmit={handleAddPaymentSubmit} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-700">اسم طريقة الدفع بالعربية *</label>
                      <input
                        type="text"
                        required
                        placeholder="مثال: تحويل بنكي مباشر 🏦"
                        value={newPayNameAr}
                        onChange={(e) => setNewPayNameAr(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-700">وصف قصير</label>
                      <input
                        type="text"
                        placeholder="مثال: تحويل لحساب المتجر بالراجحي"
                        value={newPayDescAr}
                        onChange={(e) => setNewPayDescAr(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-medium text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-700">الرسوم الإضافية (ر.س)</label>
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="0"
                          value={newPayExtraFee}
                          onChange={(e) => setNewPayExtraFee(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
                        />
                        <span className="absolute left-3 top-2 text-[10px] text-gray-500 font-bold">ر.س</span>
                      </div>
                    </div>

                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="w-full bg-purple-700 hover:bg-purple-800 text-white text-xs font-extrabold py-2.5 px-4 rounded-xl shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>حفظ وسيلة الدفع</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Payment Methods Cards Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paymentMethods.map((pm) => (
                  <div
                    key={pm.id}
                    className={`p-5 rounded-3xl border transition shadow-xs flex flex-col justify-between gap-4 relative ${
                      pm.enabled
                        ? 'bg-white border-purple-200 hover:border-purple-300 shadow-sm'
                        : 'bg-slate-100 border-gray-200 opacity-70'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-900 flex items-center justify-center text-xl font-bold shrink-0 border border-purple-200">
                            {pm.icon || '💳'}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-sm text-purple-950">{pm.nameAr}</h4>
                            <p className="text-[11px] text-gray-500 font-medium">{pm.descriptionAr}</p>
                          </div>
                        </div>

                        {/* Status Tag */}
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full border shrink-0 ${
                            pm.enabled
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {pm.enabled ? '⚡ متاح للعميل' : '⛔ معطّل'}
                        </span>
                      </div>

                      {/* Extra Fee Control Input */}
                      <div className="pt-3 border-t border-gray-100 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-gray-800">
                            الرسوم الإضافية لوسيلة الدفع:
                          </label>
                          {pm.extraFee > 0 ? (
                            <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-black border border-amber-200">
                              +{pm.extraFee} ر.س رسوم إضافية
                            </span>
                          ) : (
                            <span className="text-[10px] bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full font-black border border-emerald-200">
                              مجاني (بدون رسوم)
                            </span>
                          )}
                        </div>

                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={pm.extraFee}
                            onChange={(e) => {
                              const val = e.target.value === '' ? 0 : Number(e.target.value);
                              if (onUpdatePaymentMethod) {
                                onUpdatePaymentMethod(pm.id, { extraFee: val });
                              }
                            }}
                            className="w-full bg-slate-50 border border-gray-300 rounded-xl py-2 px-3 text-xs font-mono font-black text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
                          />
                          <span className="absolute left-3 top-2 text-[10px] text-gray-500 font-bold">ر.س</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (onUpdatePaymentMethod) {
                            onUpdatePaymentMethod(pm.id, { enabled: !pm.enabled });
                          }
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                          pm.enabled
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                        }`}
                      >
                        {pm.enabled ? (
                          <>
                            <ToggleRight className="w-4 h-4 text-white" />
                            <span>مفعل (انقر للتعطيل)</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-4 h-4 text-gray-600" />
                            <span>معطل (انقر للتفعيل)</span>
                          </>
                        )}
                      </button>

                      {/* Delete button if custom method */}
                      {pm.id.startsWith('pay-') && onDeletePaymentMethod && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethodToDelete(pm)}
                          className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-xl transition cursor-pointer"
                          title="حذف طريقة الدفع"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

      </div>

      {/* Page Bottom Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="bg-purple-900 text-white p-4 rounded-2xl text-center text-xs font-bold shadow-sm flex flex-wrap items-center justify-between gap-2">
          <span>👑 أنت الآن تصفح صفحة إدارة كاندي وورلد ببيشة</span>
          <button 
            onClick={onClose}
            className="bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-xl transition cursor-pointer text-xs font-bold"
          >
            العودة للمتجر 🛒
          </button>
        </div>
      </div>

      {/* Product Deletion Confirm Modal */}
      <ConfirmModal
        isOpen={productToDelete !== null}
        title="تأكيد حذف المنتج"
        message={`هل أنت تأكد من حذف المنتج "${productToDelete?.nameAr || ''}" من المتجر نهائياً؟`}
        confirmText="نعم، احذف المنتج"
        cancelText="إلغاء"
        variant="danger"
        onConfirm={() => {
          if (productToDelete && onDeleteProduct) {
            onDeleteProduct(productToDelete.id);
            setProductToDelete(null);
          }
        }}
        onCancel={() => setProductToDelete(null)}
      />

      {/* Category Deletion Confirm Modal */}
      <ConfirmModal
        isOpen={categoryToDelete !== null}
        title="تأكيد حذف القسم"
        message={`هل أنت تأكد من حذف قسم "${categoryToDelete?.nameAr || ''}" من المتجر؟`}
        confirmText="نعم، احذف القسم"
        cancelText="إلغاء"
        variant="danger"
        onConfirm={() => {
          if (categoryToDelete) {
            onDeleteCategory(categoryToDelete.id);
            setCategoryToDelete(null);
          }
        }}
        onCancel={() => setCategoryToDelete(null)}
      />

      {/* Courier Deletion Confirm Modal */}
      <ConfirmModal
        isOpen={courierToDelete !== null}
        title="تأكيد حذف حساب المندوب"
        message={`هل أنت تأكد من حذف حساب المندوب "${courierToDelete?.name || ''}"؟`}
        confirmText="نعم، احذف المندوب"
        cancelText="إلغاء"
        variant="danger"
        onConfirm={() => {
          if (courierToDelete) {
            onDeleteCourier(courierToDelete.id);
            setCourierToDelete(null);
          }
        }}
        onCancel={() => setCourierToDelete(null)}
      />

      {/* Promo Deletion Confirm Modal */}
      <ConfirmModal
        isOpen={promoToDelete !== null}
        title="تأكيد حذف كود الخصم"
        message={`هل أنت تأكد من حذف كود الخصم (${promoToDelete?.code || ''}) نهائياً؟`}
        confirmText="نعم، احذف الكود"
        cancelText="إلغاء"
        variant="danger"
        onConfirm={() => {
          if (promoToDelete && onDeletePromo) {
            onDeletePromo(promoToDelete.id);
            setPromoToDelete(null);
          }
        }}
        onCancel={() => setPromoToDelete(null)}
      />

      {/* Payment Method Deletion Confirm Modal */}
      <ConfirmModal
        isOpen={paymentMethodToDelete !== null}
        title="تأكيد حذف طريقة الدفع"
        message={`هل أنت تأكد من حذف طريقة الدفع "${paymentMethodToDelete?.nameAr || ''}"؟`}
        confirmText="نعم، احذف طريقة الدفع"
        cancelText="إلغاء"
        variant="danger"
        onConfirm={() => {
          if (paymentMethodToDelete && onDeletePaymentMethod) {
            onDeletePaymentMethod(paymentMethodToDelete.id);
            setPaymentMethodToDelete(null);
          }
        }}
        onCancel={() => setPaymentMethodToDelete(null)}
      />
    </div>
  );
};
