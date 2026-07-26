import React, { useState, useMemo, useEffect } from 'react';
import { PRODUCTS, CATEGORIES } from './data/products';
import { Product, CartItem, OrderDetails, User, CourierAccount, Category, PromoCode, PaymentMethodConfig } from './types';
import { Header } from './components/Header';

const INITIAL_PAYMENT_METHODS: PaymentMethodConfig[] = [
  { id: 'applepay', nameAr: 'Apple Pay 🍏', nameEn: 'Apple Pay', descriptionAr: 'دفع فوري وآمن عبر آبل باي', extraFee: 0, enabled: true, icon: '🍏' },
  { id: 'mada', nameAr: 'بطاقة مدى Mada 💳', nameEn: 'Mada', descriptionAr: 'بطاقات البنوك السعودية مدى', extraFee: 0, enabled: true, icon: '💳' },
  { id: 'tabby', nameAr: 'تابي Tabby 💚', nameEn: 'Tabby', descriptionAr: 'قسمها على 4 دفعات بدون فوائد', extraFee: 0, enabled: true, icon: '💚' },
  { id: 'tamara', nameAr: 'تمارا Tamara 🧡', nameEn: 'Tamara', descriptionAr: 'قسمها على 4 أجزاء بدون رسوم', extraFee: 0, enabled: true, icon: '🧡' },
  { id: 'cod', nameAr: 'الدفع عند الاستلام 💵', nameEn: 'Cash on Delivery', descriptionAr: 'الدفع نقداً أو بالشبكة للمندوب عند التسليم', extraFee: 10, enabled: true, icon: '💵' },
  { id: 'stcpay', nameAr: 'إس تي سي باي STC Pay 📲', nameEn: 'STC Pay', descriptionAr: 'دفع مباشر وتلقائي عبر محفظة STC Pay', extraFee: 0, enabled: true, icon: '📲' },
];
import { CategoryFilterBar } from './components/CategoryFilterBar';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CustomerOrdersSection } from './components/CustomerOrdersSection';
import { CustomerOrdersPage } from './components/CustomerOrdersPage';
import { AuthModal } from './components/AuthModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { CourierPanelModal } from './components/CourierPanelModal';
import { WishlistModal } from './components/WishlistModal';
import { Footer } from './components/Footer';
import { Sparkles, ShoppingBag, Heart, Frown, Gift, Flame } from 'lucide-react';

const INITIAL_COURIERS: CourierAccount[] = [
  { id: 'courier-1', name: 'محمد القحطاني (مندوب الخالدية والمدينة)', phone: '0566666666', email: 'courier@bisha-candy.com', password: '123', vehicle: 'تويوتا كامري', status: 'active' },
  { id: 'courier-2', name: 'سعد الشهراني (مندوب النزهة ورغدان)', phone: '0577777777', email: 'saad@bisha-candy.com', password: '123', vehicle: 'هيونداي H1', status: 'active' },
  { id: 'courier-3', name: 'خالد البيشي (مندوب نجد والسوق)', phone: '0588888888', email: 'khalid@bisha-candy.com', password: '123', vehicle: 'نيسان ددسن', status: 'active' }
];

const INITIAL_BISHA_ORDERS: OrderDetails[] = [
  {
    orderId: 'ORD-BSH-8821',
    customerName: 'فهد الشهراني',
    phone: '0501234567',
    city: 'مدينة بيشة',
    district: 'حي الخالدية - بيشة',
    address: 'شارع الملك فيصل - بجوار مدرسة الخالدية',
    items: [
      { id: 'item-1', product: PRODUCTS[0], quantity: 2 },
      { id: 'item-2', product: PRODUCTS[2], quantity: 1 }
    ],
    subtotal: 100,
    discount: 10,
    shippingFee: 0,
    total: 90,
    paymentMethod: 'applepay',
    status: 'preparing',
    createdAt: new Date().toLocaleDateString('ar-SA'),
    assignedCourier: 'محمد القحطاني (مندوب الخالدية والمدينة)'
  },
  {
    orderId: 'ORD-BSH-8822',
    customerName: 'سارة أكلبي',
    phone: '0559876543',
    city: 'مدينة بيشة',
    district: 'حي النزهة - بيشة',
    address: 'حي النزهة - الشارع العام',
    items: [
      { id: 'item-3', product: PRODUCTS[1], quantity: 1 }
    ],
    subtotal: 150,
    discount: 0,
    shippingFee: 0,
    total: 150,
    paymentMethod: 'cod',
    status: 'received',
    createdAt: new Date().toLocaleDateString('ar-SA'),
    assignedCourier: 'سعد الشهراني (مندوب النزهة ورغدان)'
  }
];

export default function App() {
  const [productsList, setProductsList] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('candyworld_products');
      return saved ? JSON.parse(saved) : PRODUCTS;
    } catch (e) {
      return PRODUCTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('candyworld_products', JSON.stringify(productsList));
    } catch (e) {
      // ignore
    }
  }, [productsList]);

  const [categoriesList, setCategoriesList] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem('candyworld_categories');
      return saved ? JSON.parse(saved) : CATEGORIES;
    } catch (e) {
      return CATEGORIES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('candyworld_categories', JSON.stringify(categoriesList));
    } catch (e) {
      // ignore
    }
  }, [categoriesList]);

  const [presetTags, setPresetTags] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('candyworld_preset_tags');
      return saved ? JSON.parse(saved) : [
        'بدون جيلاتين',
        'حامض 🔥',
        'نباتي 100%',
        'بدون دهن خنزير',
        'طازج 🌟',
        'حصري 👑',
        'خالي من السكر',
        'توصيل سريع ⚡'
      ];
    } catch (e) {
      return [
        'بدون جيلاتين',
        'حامض 🔥',
        'نباتي 100%',
        'بدون دهن خنزير',
        'طازج 🌟',
        'حصري 👑',
        'خالي من السكر',
        'توصيل سريع ⚡'
      ];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('candyworld_preset_tags', JSON.stringify(presetTags));
    } catch (e) {
      // ignore
    }
  }, [presetTags]);

  const [presetBadges, setPresetBadges] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('candyworld_preset_badges');
      return saved ? JSON.parse(saved) : [
        'عرض خاص 🔥',
        'توصيل مجاني 🚚',
        'الأكثر مبيعاً ⭐',
        'طعم حامض 🍋',
        'عرض حصري 🎁',
        'خصم ممتاز ⚡',
        'جديد ✨'
      ];
    } catch (e) {
      return [
        'عرض خاص 🔥',
        'توصيل مجاني 🚚',
        'الأكثر مبيعاً ⭐',
        'طعم حامض 🍋',
        'عرض حصري 🎁',
        'خصم ممتاز ⚡',
        'جديد ✨'
      ];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('candyworld_preset_badges', JSON.stringify(presetBadges));
    } catch (e) {
      // ignore
    }
  }, [presetBadges]);

  const [ordersList, setOrdersList] = useState<OrderDetails[]>(() => {
    try {
      const saved = localStorage.getItem('candyworld_orders');
      return saved ? JSON.parse(saved) : INITIAL_BISHA_ORDERS;
    } catch (e) {
      return INITIAL_BISHA_ORDERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('candyworld_orders', JSON.stringify(ordersList));
    } catch (e) {
      // ignore
    }
  }, [ordersList]);

  const [couriersList, setCouriersList] = useState<CourierAccount[]>(INITIAL_COURIERS);

  const handleBulkImportProducts = (
    importedProducts: Product[],
    newCategories?: Category[],
    newTags?: string[]
  ) => {
    if (newCategories && newCategories.length > 0) {
      setCategoriesList((prev) => {
        const existingIds = prev.map((c) => c.id);
        const filteredNew = newCategories.filter((c) => !existingIds.includes(c.id));
        return [...prev, ...filteredNew];
      });
    }

    if (newTags && newTags.length > 0) {
      setPresetTags((prev) => {
        const filteredNew = newTags.filter((t) => !prev.includes(t));
        return [...prev, ...filteredNew];
      });
    }

    if (importedProducts && importedProducts.length > 0) {
      setProductsList((prev) => [...importedProducts, ...prev]);
    }
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProductsList((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProductsList((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleAddCategory = (newCat: Category) => {
    setCategoriesList(prev => [...prev, newCat]);
  };

  const handleDeleteCategory = (catId: string) => {
    if (catId === 'all') return;
    setCategoriesList(prev => prev.filter(c => c.id !== catId));
    if (selectedCategory === catId) {
      setSelectedCategory('all');
    }
  };

  const handleAddPresetTag = (tag: string) => {
    if (!presetTags.includes(tag)) {
      setPresetTags(prev => [...prev, tag]);
    }
  };

  const handleDeletePresetTag = (tagToDelete: string) => {
    setPresetTags(prev => prev.filter(t => t !== tagToDelete));
  };

  const handleAddPresetBadge = (badge: string) => {
    const trimmed = badge.trim();
    if (trimmed && !presetBadges.includes(trimmed)) {
      setPresetBadges(prev => [...prev, trimmed]);
    }
  };

  const handleDeletePresetBadge = (badgeToDelete: string) => {
    setPresetBadges(prev => prev.filter(b => b !== badgeToDelete));
  };

  // Delivery settings
  const [deliveryFee, setDeliveryFee] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('candyworld_delivery_fee');
      return saved ? Number(saved) : 25;
    } catch (e) {
      return 25;
    }
  });

  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('candyworld_free_threshold');
      return saved ? Number(saved) : 200;
    } catch (e) {
      return 200;
    }
  });

  const handleUpdateDeliverySettings = (fee: number, threshold: number) => {
    setDeliveryFee(fee);
    setFreeShippingThreshold(threshold);
    try {
      localStorage.setItem('candyworld_delivery_fee', fee.toString());
      localStorage.setItem('candyworld_free_threshold', threshold.toString());
    } catch (e) {
      // ignore
    }
  };

  // Promos / Coupons list state
  const [promosList, setPromosList] = useState<PromoCode[]>(() => {
    try {
      const saved = localStorage.getItem('candyworld_promos');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Normalize legacy format if present
        return parsed.map((p: any) => ({
          id: p.id || `promo-${Math.random()}`,
          code: p.code,
          type: p.type || 'percentage',
          discountValue: p.discountValue ?? p.discountPercent ?? 10,
          isActive: p.isActive ?? true,
        }));
      }
    } catch (e) {
      // ignore
    }
    return [
      { id: 'promo-1', code: 'CANDY10', type: 'percentage', discountValue: 10, isActive: true },
      { id: 'promo-2', code: 'BISHA15', type: 'percentage', discountValue: 15, isActive: true },
      { id: 'promo-3', code: 'SWEET25', type: 'fixed', discountValue: 25, isActive: true },
      { id: 'promo-4', code: 'WELCOME50', type: 'fixed', discountValue: 50, isActive: false },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('candyworld_promos', JSON.stringify(promosList));
    } catch (e) {
      // ignore
    }
  }, [promosList]);

  const handleAddPromo = (code: string, type: 'percentage' | 'fixed', discountValue: number) => {
    const newP: PromoCode = {
      id: `promo-${Date.now()}`,
      code: code.trim().toUpperCase(),
      type,
      discountValue,
      isActive: true,
    };
    setPromosList(prev => [...prev, newP]);
  };

  const handleTogglePromo = (promoId: string) => {
    setPromosList(prev => prev.map(p => p.id === promoId ? { ...p, isActive: !p.isActive } : p));
  };

  const handleDeletePromo = (promoId: string) => {
    setPromosList(prev => prev.filter(p => p.id !== promoId));
  };

  // Payment Methods state (managed by Admin)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodConfig[]>(() => {
    try {
      const saved = localStorage.getItem('candyworld_payment_methods');
      return saved ? JSON.parse(saved) : INITIAL_PAYMENT_METHODS;
    } catch (e) {
      return INITIAL_PAYMENT_METHODS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('candyworld_payment_methods', JSON.stringify(paymentMethods));
    } catch (e) {
      // ignore
    }
  }, [paymentMethods]);

  const handleUpdatePaymentMethod = (id: string, updates: Partial<PaymentMethodConfig>) => {
    setPaymentMethods(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleAddPaymentMethod = (newMethod: PaymentMethodConfig) => {
    setPaymentMethods(prev => [...prev, newMethod]);
  };

  const handleDeletePaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.filter(p => p.id !== id));
  };

  // User & Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('candyworld_bisha_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Account-specific Wishlist Key Generator
  const getWishlistKey = (user: User | null): string => {
    if (!user) return '';
    const cleanPhone = user.phone ? user.phone.replace(/\D/g, '') : '';
    if (cleanPhone) return `candyworld_wishlist_user_${cleanPhone}`;
    if (user.name) return `candyworld_wishlist_user_${user.name.trim().toLowerCase().replace(/\s+/g, '_')}`;
    return `candyworld_wishlist_user_default`;
  };

  const [wishlist, setWishlist] = useState<string[]>(() => {
    if (!currentUser) return [];
    const key = getWishlistKey(currentUser);
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Keep wishlist in sync whenever user account changes (login/logout/switch account)
  useEffect(() => {
    if (!currentUser) {
      setWishlist([]);
      return;
    }
    const key = getWishlistKey(currentUser);
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        setWishlist(JSON.parse(saved));
      } else {
        setWishlist([]);
      }
    } catch (e) {
      setWishlist([]);
    }
  }, [currentUser?.phone, currentUser?.name, currentUser?.createdAt]);

  // Account-specific Cart Key Generator
  const getCartKey = (user: User | null): string => {
    if (!user) return 'candyworld_cart_guest';
    const cleanPhone = user.phone ? user.phone.replace(/\D/g, '') : '';
    if (cleanPhone) return `candyworld_cart_user_${cleanPhone}`;
    if (user.name) return `candyworld_cart_user_${user.name.trim().toLowerCase().replace(/\s+/g, '_')}`;
    return `candyworld_cart_user_default`;
  };

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const key = getCartKey(currentUser);
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Keep cart items in sync whenever user account changes (login/logout/switch account)
  useEffect(() => {
    const key = getCartKey(currentUser);
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        setCartItems(JSON.parse(saved));
      } else {
        setCartItems([]);
      }
    } catch (e) {
      setCartItems([]);
    }
  }, [currentUser?.phone, currentUser?.name, currentUser?.createdAt]);

  // Keep cart items in sync whenever products are edited/updated
  useEffect(() => {
    setCartItems((prev) => {
      let changed = false;
      const updatedList = prev.map((item) => {
        const matchingProd = productsList.find((p) => p.id === item.product.id);
        if (matchingProd && JSON.stringify(matchingProd) !== JSON.stringify(item.product)) {
          changed = true;
          return { ...item, product: matchingProd };
        }
        return item;
      });
      return changed ? updatedList : prev;
    });
  }, [productsList]);

  // Persist cart items to user-specific local storage
  useEffect(() => {
    const key = getCartKey(currentUser);
    try {
      localStorage.setItem(key, JSON.stringify(cartItems));
    } catch (e) {
      // ignore
    }
  }, [cartItems, currentUser?.phone, currentUser?.name]);

  const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeScrollCategory, setActiveScrollCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('name');
  const isManualScrolling = React.useRef<boolean>(false);

  // Page View state: 'store' | 'auth' | 'cart' | 'checkout' | 'wishlist' | 'orders' | 'admin' | 'courier'
  const [currentView, setCurrentView] = useState<'store' | 'auth' | 'cart' | 'checkout' | 'wishlist' | 'orders' | 'admin' | 'courier'>('store');

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Modals state
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);

  // Admin & Courier Management Handlers
  const handleUpdateProductStock = (productId: string, inStock: boolean) => {
    setProductsList((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, inStock } : p))
    );
  };

  const handleAddProduct = (newProduct: Product) => {
    setProductsList((prev) => [newProduct, ...prev]);
  };

  const handleUpdateOrderStatus = (
    orderId: string, 
    status: 'received' | 'preparing' | 'shipped' | 'delivered' | 'failed',
    failureReason?: string
  ) => {
    setOrdersList((prev) =>
      prev.map((ord) => (ord.orderId === orderId ? { ...ord, status, failureReason: failureReason !== undefined ? failureReason : ord.failureReason } : ord))
    );
  };

  const handleRateOrder = (orderId: string, rating: number, comment?: string) => {
    setOrdersList((prev) =>
      prev.map((ord) =>
        ord.orderId === orderId
          ? {
              ...ord,
              rating,
              ratingComment: comment,
              ratedAt: new Date().toLocaleDateString('ar-SA'),
            }
          : ord
      )
    );
  };

  const handleAssignCourier = (orderId: string, courierName: string) => {
    setOrdersList((prev) =>
      prev.map((ord) => (ord.orderId === orderId ? { ...ord, assignedCourier: courierName } : ord))
    );
  };

  const handleAddCourier = (newCourier: CourierAccount) => {
    setCouriersList((prev) => [...prev, newCourier]);
  };

  const handleDeleteCourier = (courierId: string) => {
    setCouriersList((prev) => prev.filter((c) => c.id !== courierId));
  };

  // Auth Handlers
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('candyworld_bisha_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('candyworld_bisha_user');
    setIsAuthModalOpen(false);
  };

  // Filter & Sort logic (only available items shown in store, sorted by name alphabetically)
  const filteredProducts = useMemo(() => {
    return productsList.filter((p) => {
      // Exclude items that are not in stock / unavailable in store
      if (p.inStock === false) {
        return false;
      }
      // Category match
      if (selectedCategory !== 'all' && p.category !== selectedCategory) {
        return false;
      }
      // Search match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchName = p.nameAr.toLowerCase().includes(query);
        const matchEn = p.nameEn.toLowerCase().includes(query);
        const matchDesc = p.descriptionAr.toLowerCase().includes(query);
        const matchTag = p.tags && p.tags.some(t => t.toLowerCase().includes(query));
        const matchBadge = p.badge && p.badge.toLowerCase().includes(query);
        if (!matchName && !matchEn && !matchDesc && !matchTag && !matchBadge) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      // Default & Primary: Name Alphabetically (أ - ي)
      return a.nameAr.localeCompare(b.nameAr, 'ar');
    });
  }, [selectedCategory, searchQuery, sortBy, productsList]);

  // Group products automatically by category according to categoriesList order
  const productsGroupedByCategory = useMemo(() => {
    if (selectedCategory !== 'all') {
      const catObj = categoriesList.find((c) => c.id === selectedCategory) || {
        id: selectedCategory,
        nameAr: 'المنتجات المختارة',
        nameEn: 'Selected Category',
        iconName: 'Sparkles',
      };
      return [{ category: catObj, products: filteredProducts }];
    }

    const map: { category: Category; products: Product[] }[] = [];
    const realCategories = categoriesList.filter((c) => c.id !== 'all');

    for (const cat of realCategories) {
      const catProducts = filteredProducts.filter((p) => p.category === cat.id);
      if (catProducts.length > 0) {
        map.push({ category: cat, products: catProducts });
      }
    }

    const knownCatIds = new Set(realCategories.map((c) => c.id));
    const uncategorized = filteredProducts.filter((p) => !knownCatIds.has(p.category));
    if (uncategorized.length > 0) {
      map.push({
        category: {
          id: 'other',
          nameAr: 'تشكيلة منتجات مميزة 🎁',
          nameEn: 'Special Collection',
          iconName: 'Sparkles',
          description: '',
          color: 'from-pink-500 to-purple-600',
        },
        products: uncategorized,
      });
    }

    return map;
  }, [filteredProducts, selectedCategory, categoriesList]);

  // Scroll spy to automatically update activeScrollCategory when customer scrolls
  useEffect(() => {
    if (selectedCategory !== 'all') {
      setActiveScrollCategory(selectedCategory);
      return;
    }

    const handleScroll = () => {
      if (isManualScrolling.current) return;

      const categorySections = categoriesList
        .filter((c) => c.id !== 'all')
        .map((c) => ({
          id: c.id,
          element: document.getElementById(`category-section-${c.id}`),
        }))
        .filter((item): item is { id: string; element: HTMLElement } => item.element !== null);

      if (categorySections.length === 0) return;

      const headerOffset = 160;
      const currentScrollTop = window.scrollY;

      if (currentScrollTop < categorySections[0].element.offsetTop - 220) {
        setActiveScrollCategory('all');
        return;
      }

      let activeId = categorySections[0].id;
      for (const sec of categorySections) {
        const top = sec.element.offsetTop - headerOffset;
        if (currentScrollTop >= top - 20) {
          activeId = sec.id;
        }
      }

      setActiveScrollCategory(activeId);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [selectedCategory, categoriesList, productsList]);

  // Smooth scroll handler for category selection
  const handleSelectCategory = (catId: string) => {
    if (catId === 'all') {
      setSelectedCategory('all');
      setActiveScrollCategory('all');
      const allSec = document.getElementById('all-products-section');
      if (allSec) {
        const topPos = allSec.getBoundingClientRect().top + window.pageYOffset - 130;
        window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (selectedCategory === 'all') {
      const el = document.getElementById(`category-section-${catId}`);
      if (el) {
        isManualScrolling.current = true;
        setActiveScrollCategory(catId);
        const topPos = el.getBoundingClientRect().top + window.pageYOffset - 130;
        window.scrollTo({ top: topPos, behavior: 'smooth' });

        setTimeout(() => {
          isManualScrolling.current = false;
        }, 800);
        return;
      }
    }

    setSelectedCategory(catId);
    setActiveScrollCategory(catId);
    setTimeout(() => {
      const el = document.getElementById(`category-section-${catId}`);
      if (el) {
        const topPos = el.getBoundingClientRect().top + window.pageYOffset - 130;
        window.scrollTo({ top: topPos, behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 300, behavior: 'smooth' });
      }
    }, 50);
  };

  // Cart operations
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id && !item.isPickAndMix);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && !item.isPickAndMix
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          id: `cart-${Date.now()}-${Math.random()}`,
          product,
          quantity
        }
      ];
    });
  };

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === cartItemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const handleToggleWishlist = (productId: string) => {
    if (!currentUser) {
      setCurrentView('auth');
      return;
    }
    setWishlist((prev) => {
      const updated = prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId];
      const key = getWishlistKey(currentUser);
      try {
        localStorage.setItem(key, JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
      return updated;
    });
  };

  const handleProceedToCheckout = (discount: number) => {
    setAppliedDiscount(discount);
    setIsCartDrawerOpen(false);
    setCurrentView('checkout');
  };

  const handleCompleteOrder = (order: OrderDetails) => {
    try {
      if (order.phone) {
        localStorage.setItem('candyworld_last_order_phone', order.phone);
      }
      const saved = JSON.parse(localStorage.getItem('candyworld_my_order_ids') || '[]');
      if (!saved.includes(order.orderId)) {
        localStorage.setItem('candyworld_my_order_ids', JSON.stringify([order.orderId, ...saved]));
      }
    } catch (e) {
      // ignore
    }
    setOrdersList((prev) => [order, ...prev]);
    setCartItems([]);
    try {
      const key = getCartKey(currentUser);
      localStorage.removeItem(key);
    } catch (e) {
      // ignore
    }
  };

  // Calculate user's specific customer orders count
  const customerOrdersCount = useMemo(() => {
    let savedIds: string[] = [];
    try {
      savedIds = JSON.parse(localStorage.getItem('candyworld_my_order_ids') || '[]');
    } catch (e) {
      savedIds = [];
    }

    return ordersList.filter((ord) => {
      if (currentUser?.phone) {
        const cleanOrdPhone = ord.phone.replace(/\D/g, '').slice(-9);
        const cleanUserPhone = currentUser.phone.replace(/\D/g, '').slice(-9);
        if (cleanOrdPhone && cleanUserPhone && cleanOrdPhone === cleanUserPhone) {
          return true;
        }
        if (currentUser.name && ord.customerName.toLowerCase().includes(currentUser.name.toLowerCase())) {
          return true;
        }
      }
      if (savedIds.includes(ord.orderId)) {
        return true;
      }
      return false;
    }).length;
  }, [ordersList, currentUser]);

  // Render Admin Page View
  if (currentView === 'admin') {
    return (
      <AdminPanelModal
        isOpen={true}
        onClose={() => setCurrentView('store')}
        products={productsList}
        orders={ordersList}
        couriers={couriersList}
        categories={categoriesList}
        presetTags={presetTags}
        presetBadges={presetBadges}
        promos={promosList}
        deliveryFee={deliveryFee}
        freeShippingThreshold={freeShippingThreshold}
        paymentMethods={paymentMethods}
        onUpdateDeliverySettings={handleUpdateDeliverySettings}
        onUpdatePaymentMethod={handleUpdatePaymentMethod}
        onAddPaymentMethod={handleAddPaymentMethod}
        onDeletePaymentMethod={handleDeletePaymentMethod}
        onUpdateProductStock={handleUpdateProductStock}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onBulkImportProducts={handleBulkImportProducts}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onAddPresetTag={handleAddPresetTag}
        onDeletePresetTag={handleDeletePresetTag}
        onAddPresetBadge={handleAddPresetBadge}
        onDeletePresetBadge={handleDeletePresetBadge}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onAssignCourier={handleAssignCourier}
        onAddCourier={handleAddCourier}
        onDeleteCourier={handleDeleteCourier}
        onAddPromo={handleAddPromo}
        onTogglePromo={handleTogglePromo}
        onDeletePromo={handleDeletePromo}
      />
    );
  }

  // Render Auth Page View
  if (currentView === 'auth') {
    return (
      <AuthModal
        isOpen={true}
        isFullPage={true}
        onClose={() => setCurrentView('store')}
        currentUser={currentUser}
        couriers={couriersList}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        onOpenAdminPanel={() => setCurrentView('admin')}
        onOpenCourierPanel={() => setCurrentView('courier')}
        onOpenAllOrders={() => setCurrentView('orders')}
      />
    );
  }

  // Render Checkout Page View
  if (currentView === 'checkout') {
    return (
      <CheckoutModal
        isOpen={true}
        isFullPage={true}
        onClose={() => setCurrentView('store')}
        cartItems={cartItems}
        discountAmount={appliedDiscount}
        deliveryFee={deliveryFee}
        freeShippingThreshold={freeShippingThreshold}
        paymentMethods={paymentMethods}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onCompleteOrder={handleCompleteOrder}
        onViewOrders={() => setCurrentView('orders')}
      />
    );
  }

  // Render Wishlist Page View
  if (currentView === 'wishlist') {
    return (
      <WishlistModal
        isOpen={true}
        isFullPage={true}
        onClose={() => setCurrentView('store')}
        wishlistIds={wishlist}
        products={productsList}
        currentUser={currentUser}
        onOpenAuth={() => setCurrentView('auth')}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenProductModal={setModalProduct}
      />
    );
  }

  // Render Courier Page View
  if (currentView === 'courier') {
    return (
      <CourierPanelModal
        isOpen={true}
        onClose={() => setCurrentView('store')}
        orders={ordersList}
        couriers={couriersList}
        currentUser={currentUser}
        onUpdateOrderStatus={handleUpdateOrderStatus}
      />
    );
  }

  // Render Full Customer Orders Page View
  if (currentView === 'orders') {
    return (
      <CustomerOrdersPage
        orders={ordersList}
        currentUser={currentUser}
        onClose={() => setCurrentView('store')}
        onRateOrder={handleRateOrder}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#fff5f7] text-[#4a2c2a] font-sans selection:bg-pink-500 selection:text-white flex flex-col justify-between relative overflow-x-clip">
      
      {/* Decorative Background Blobs (Mesh Gradient effect for Frosted Glass theme) */}
      <div className="fixed top-[-100px] left-[-100px] w-[500px] h-[500px] bg-pink-200/70 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-yellow-100/80 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-blue-100/40 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Header Bar with Integrated Category & Sort Bar */}
      <Header
        cartItems={cartItems}
        wishlistCount={wishlist.length}
        currentUser={currentUser}
        ordersCount={customerOrdersCount}
        freeShippingThreshold={freeShippingThreshold}
        onOpenAuth={() => setCurrentView('auth')}
        onOpenAdminPanel={() => setCurrentView('admin')}
        onOpenCourierPanel={() => setCurrentView('courier')}
        onOpenAllOrders={() => setCurrentView('orders')}
        onOpenCart={() => setIsCartDrawerOpen(true)}
        onOpenWishlist={() => {
          if (!currentUser) {
            setCurrentView('auth');
            return;
          }
          setCurrentView('wishlist');
        }}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory === 'all' ? activeScrollCategory : selectedCategory}
        setSelectedCategory={handleSelectCategory}
        categories={categoriesList}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16 relative z-10">

        {/* Live Customer Orders Section directly on page - shows last order */}
        <CustomerOrdersSection
          orders={ordersList}
          currentUser={currentUser}
          onOpenAllOrders={() => setCurrentView('orders')}
          onRateOrder={handleRateOrder}
        />

        {/* Products Display Section */}
        <div id="all-products-section" className="max-w-7xl mx-auto px-4 py-8 space-y-8 dir-rtl">
          
          <div className="flex items-center justify-between pb-2 border-b border-pink-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-6 bg-pink-600 rounded-full shadow-xs"></span>
              <h2 className="text-xl sm:text-2xl font-black text-[#4a2c2a]">
                {selectedCategory === 'all'
                  ? ' جميع المنتجات حسب القسم'
                  : categoriesList.find((c) => c.id === selectedCategory)?.nameAr || 'جميع المنتجات'}
              </h2>
              <span className="text-xs bg-pink-500/15 text-pink-700 px-2.5 py-0.5 rounded-full font-bold border border-pink-200/50">
                {filteredProducts.length} منتج
              </span>
            </div>

            {selectedCategory !== 'all' || searchQuery ? (
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setActiveScrollCategory('all');
                  setSearchQuery('');
                }}
                className="text-xs text-pink-600 hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>عرض جميع الأقسام 🛍️</span>
              </button>
            ) : null}
          </div>

          {/* Grid View or Grouped Sections */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white/60 backdrop-blur-xl rounded-[30px] p-12 text-center border border-white/60 shadow-lg shadow-pink-100/30 space-y-3 max-w-md mx-auto my-8">
              <div className="w-16 h-16 bg-pink-100/80 text-pink-500 rounded-full flex items-center justify-center mx-auto text-3xl shadow-inner">
                🍬
              </div>
              <h3 className="font-bold text-[#4a2c2a] text-lg">لم نجد منتجات تطابق البحث</h3>
              <p className="text-xs text-gray-600">جرب البحث بكلمات أخرى مثل "بوبس" أو "أطباق" أو تصفح الأقسام الرئيسية.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setActiveScrollCategory('all');
                  setSearchQuery('');
                }}
                className="bg-pink-600 text-white text-xs font-bold py-2.5 px-6 rounded-2xl shadow-lg shadow-pink-200/60 hover:bg-pink-700 transition cursor-pointer"
              >
                عرض كل المنتجات
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {productsGroupedByCategory.map(({ category, products }) => (
                <div
                  key={category.id}
                  id={`category-section-${category.id}`}
                  className="space-y-4 scroll-mt-36"
                >
                  {/* Category Section Header - Slim */}
                  <div className="flex items-center gap-2.5 pt-2 pb-1 border-b border-pink-200/60">
                    <span className="w-2 h-5 bg-pink-600 rounded-full"></span>
                    <h3 className="text-base sm:text-lg font-black text-[#4a2c2a]">
                      {category.nameAr}
                    </h3>
                    <span className="text-xs bg-pink-100 text-pink-700 font-bold px-2 py-0.5 rounded-full border border-pink-200/50">
                      {products.length}
                    </span>
                  </div>

                  {/* Product Cards Grid - 5 items per line on lg+ screens */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                        onOpenModal={setModalProduct}
                        isWishlisted={wishlist.includes(product.id)}
                        onToggleWishlist={handleToggleWishlist}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Footer />
      </div>

      {/* Modals & Slide-overs */}
      <ProductModal
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onAddToCart={handleAddToCart}
        isWishlisted={modalProduct ? wishlist.includes(modalProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cartItems={cartItems}
        promos={promosList}
        freeShippingThreshold={freeShippingThreshold}
        deliveryFee={deliveryFee}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        cartItems={cartItems}
        discountAmount={appliedDiscount}
        deliveryFee={deliveryFee}
        freeShippingThreshold={freeShippingThreshold}
        paymentMethods={paymentMethods}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onCompleteOrder={handleCompleteOrder}
        onViewOrders={() => {
          setIsCheckoutModalOpen(false);
          setCurrentView('orders');
        }}
      />

      <WishlistModal
        isOpen={isWishlistModalOpen}
        onClose={() => setIsWishlistModalOpen(false)}
        wishlistIds={wishlist}
        products={productsList}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenProductModal={setModalProduct}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        couriers={couriersList}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        onOpenAdminPanel={() => {
          setIsAuthModalOpen(false);
          setCurrentView('admin');
        }}
        onOpenCourierPanel={() => {
          setIsAuthModalOpen(false);
          setCurrentView('courier');
        }}
      />

    </div>
  );
}
