export interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
  originalPrice?: number;
  oldPrice?: number;
  category: 'swedish' | 'mystery' | 'sour' | 'imported' | 'drinks' | 'snacks' | string;
  image: string;
  rating: number;
  reviewsCount: number;
  isBestSeller?: boolean;
  isPopular?: boolean;
  isNew?: boolean;
  isComingSoon?: boolean;
  discountPercent?: number;
  originCountry?: string; // Optional origin country
  weightGrams?: number;
  volumeMl?: number;
  weightOrVolume?: number;
  unit?: string;
  weightVolumeText?: string; // e.g., '250 جرام' or '330 مل'
  sourLevel?: number; // 0 to 5
  tags: string[]; // e.g. ['بدون جيلاتين', 'حامض', 'قادماً قريباً']
  badge?: string; // Custom badge text set by admin e.g. "عرض خاص", "توصيل مجاني", "وفر 20%"
  descriptionAr: string;
  inStock: boolean;
  ingredientsAr?: string;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  iconName: string;
  icon?: string;
  badge?: string;
  description: string;
  color: string;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  customNote?: string;
  isPickAndMix?: boolean;
  pickAndMixDetails?: {
    boxSizeGrams: number;
    items: { name: string; percentage: number }[];
  };
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  location?: string;
}

export interface CourierAccount {
  id: string;
  name: string;
  phone: string;
  email?: string;
  password?: string;
  vehicle: string;
  status: 'active' | 'busy' | 'offline';
}

export interface SavedAddress {
  id: string;
  title: string;
  district: string;
  address: string;
  isDefault?: boolean;
}

export interface PromoCode {
  id: string;
  code: string;
  type: 'percentage' | 'fixed'; // 'percentage' (%) or 'fixed' (SAR / ر.س)
  discountValue: number; // percentage (e.g. 15) or fixed amount in SAR (e.g. 25)
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  district: string; // District in Bisha
  addressDetails?: string; // Detailed street / house / landmark address
  mainAddressTitle?: string; // Custom title for main address e.g. 'المنزل 🏠'
  savedAddresses?: SavedAddress[];
  createdAt: string;
  role?: 'customer' | 'admin' | 'courier';
}

export interface PaymentMethodConfig {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  extraFee: number; // extra cost in SAR (e.g., 10 SAR for COD)
  enabled: boolean;
  icon?: string;
}

export interface OrderDetails {
  orderId: string;
  customerName: string;
  phone: string;
  city: string;
  district: string;
  address: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  paymentFee?: number; // extra fee from payment method
  total: number;
  paymentMethod: string;
  status: 'received' | 'preparing' | 'shipped' | 'delivered' | 'failed';
  createdAt: string;
  assignedCourier?: string;
  failureReason?: string;
  notes?: string;
  rating?: number; // 1 to 5 star rating
  ratingComment?: string; // Optional customer review comment
  ratedAt?: string; // Rating timestamp
}
