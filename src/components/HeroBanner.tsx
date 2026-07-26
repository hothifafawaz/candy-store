import React from 'react';
import { Sparkles, ArrowLeft, ShieldCheck, Flame, Gift, Star, Truck } from 'lucide-react';

interface HeroBannerProps {
  onSelectCategory: (catId: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onSelectCategory }) => {
  return (
    <div className="relative bg-white/40 backdrop-blur-xl border border-white/50 text-[#4a2c2a] overflow-hidden dir-rtl rounded-[32px] sm:rounded-[40px] mx-4 my-4 shadow-xl shadow-pink-100/40">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-[-50px] right-[-50px] w-80 h-80 bg-pink-300/30 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-50px] left-[-50px] w-80 h-80 bg-yellow-200/40 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 py-10 sm:py-14 relative z-10 grid md:grid-cols-12 gap-8 items-center">
        
        {/* Left Column Text Content */}
        <div className="md:col-span-7 space-y-5 text-right">
          
          <div className="inline-flex items-center gap-2 bg-pink-500/15 backdrop-blur-md text-pink-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-pink-200/60">
            <Sparkles className="w-4 h-4 text-pink-600" />
            <span>المتجر الشامل للأغذية، البلاستيكيات، المشروبات والحلويات بمدينة بيشة 🌴</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-[#4a2c2a]">
            عالم التسوق المتكامل <br />
            <span className="text-pink-600">
              أغذية، بلاستيكيات، مشروبات وحلويات 🛍️
            </span>
          </h1>

          <p className="text-[#4a2c2a]/80 text-sm sm:text-base leading-relaxed max-w-xl font-medium">
            كل ما تحتاجه في مكان واحد! تسوق أجود المنتجات الغذائية والمأكولات، المستلزمات البلاستيكية والاستهلاكية، العصائر والمشروبات، إضافة لأشهر الحلويات المستوردة مع خدمة توصيل سريعة ومباشرة لكافة أحياء بيشة.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onSelectCategory('swedish')}
              className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-bold text-sm py-3.5 px-6 rounded-2xl shadow-lg shadow-pink-200/60 transition cursor-pointer"
            >
              <Sparkles className="w-5 h-5 text-yellow-200" />
              <span>تصفح تشكيلة بوبس السويد 🇸🇪</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => onSelectCategory('mystery')}
              className="flex items-center gap-2 bg-white/60 hover:bg-white/90 text-[#4a2c2a] font-bold text-sm py-3.5 px-5 rounded-2xl backdrop-blur-md border border-white/60 shadow-xs transition cursor-pointer"
            >
              <Gift className="w-4 h-4 text-pink-600" />
              <span>صناديق المفاجآت 🎁</span>
            </button>
          </div>

          {/* Features Strip */}
          <div className="pt-4 grid grid-cols-3 gap-3 border-t border-pink-200/40 text-xs text-[#4a2c2a]/90">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-pink-100/80 backdrop-blur-xs flex items-center justify-center shadow-xs">
                <Truck className="w-4 h-4 text-pink-600" />
              </div>
              <div>
                <span className="font-bold block text-[#4a2c2a]">توصيل سريع</span>
                <span className="text-[10px] text-gray-500">لكافة أحياء بيشة 🌴</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100/80 backdrop-blur-xs flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <span className="font-bold block text-[#4a2c2a]">حلال 100%</span>
                <span className="text-[10px] text-gray-500">بدون جيلاتين خنزير</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100/80 backdrop-blur-xs flex items-center justify-center shadow-xs">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>
              <div>
                <span className="font-bold block text-[#4a2c2a]">تقييم 4.9/5</span>
                <span className="text-[10px] text-gray-500">أكثر من 15,000 عميل</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Visual Card Column */}
        <div className="md:col-span-5 relative flex justify-center">
          <div className="relative w-full max-w-sm">
            
            {/* Main Featured Card */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl p-5 shadow-xl relative overflow-hidden group">
              <div className="absolute top-3 left-3 bg-rose-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                خصم 25% 🔥
              </div>

              <img 
                src="https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?auto=format&fit=crop&w=600&q=80" 
                alt="حلويات سويدية" 
                className="w-full h-52 object-cover rounded-2xl shadow-md group-hover:scale-105 transition-transform duration-500"
              />

              <div className="mt-4 space-y-1 text-right">
                <div className="flex items-center justify-between text-xs text-pink-700 font-bold">
                  <span>🇸🇪 استيراد مباشر من السويد</span>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>5.0</span>
                  </div>
                </div>

                <h3 className="font-bold text-lg text-[#4a2c2a]">بوبس السويدي - تشكيلة بوبس الحامضة</h3>
                
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <span className="text-xl font-black text-pink-600 font-mono">38 ر.س</span>
                    <span className="text-xs text-gray-400 line-through mr-2 font-mono">45 ر.س</span>
                  </div>
                  <button
                    onClick={() => onSelectCategory('swedish')}
                    className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold py-2 px-3.5 rounded-xl shadow-xs transition cursor-pointer"
                  >
                    تسوق الآن
                  </button>
                </div>
              </div>
            </div>

            {/* Floating Badge Payment Providers */}
            <div className="absolute -bottom-4 -left-4 bg-white/80 backdrop-blur-md text-[#4a2c2a] rounded-2xl p-2.5 shadow-xl border border-white/60 flex items-center gap-2 text-xs font-bold">
              <span className="text-emerald-600 font-extrabold">قسمها على 4 دفعات</span>
              <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-[10px]">تابي</span>
              <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-[10px]">تمارا</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
