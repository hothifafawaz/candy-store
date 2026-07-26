import React from 'react';
import { Phone, Mail, MapPin, ShieldCheck, Heart, Send } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white/40 backdrop-blur-xl text-[#4a2c2a] pt-12 pb-8 px-4 dir-rtl text-xs border-t border-white/50 shadow-lg">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-pink-600 rounded-xl flex items-center justify-center text-lg text-white font-bold shadow-xs">
                🛍️
              </div>
              <span className="text-xl font-black text-[#4a2c2a]">كاندي وورلد Candy World</span>
            </div>

            <p className="text-[#4a2c2a]/80 text-xs leading-relaxed font-medium">
              وجهتكم الأولى بمدينة بيشة للمأكولات والأغذية المتنوعة، المنتجات البلاستيكية والاستهلاكية، العصائر والمشروبات، إضافة لأجود أنواع الحلويات السويدية والمستوردة مع خدمة توصيل سريعة ومباشرة.
            </p>

            <div className="pt-2 text-[11px] text-[#4a2c2a]/70 space-y-1 font-mono font-medium">
              <p>السجل التجاري: 1010849201</p>
              <p>الرقم الضريبي: 310849201900003</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#4a2c2a] border-b border-pink-200/50 pb-2">روابط سريعة</h3>
            <ul className="space-y-2 text-[#4a2c2a]/80 font-medium">
              <li><a href="#" className="hover:text-pink-600 transition">الأغذية والمأكولات العامة 🍜</a></li>
              <li><a href="#" className="hover:text-pink-600 transition">المنتجات البلاستيكية والاستهلاكية 📦</a></li>
              <li><a href="#" className="hover:text-pink-600 transition">مشروبات متنوعة ومستوردة 🥤</a></li>
              <li><a href="#" className="hover:text-pink-600 transition">الحلويات السويدية الأصيلة 🇸🇪</a></li>
              <li><a href="#" className="hover:text-pink-600 transition">صناديق المفاجآت والجامبو 🎁</a></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#4a2c2a] border-b border-pink-200/50 pb-2">خدمة العملاء</h3>
            <ul className="space-y-2 text-[#4a2c2a]/80 font-medium">
              <li><a href="#" className="hover:text-pink-600 transition">سياسة التوصيل والشحن المباشر</a></li>
              <li><a href="#" className="hover:text-pink-600 transition">الشروط والأحكام وسياسة الخصوصية</a></li>
              <li><a href="#" className="hover:text-pink-600 transition">سياسة الاستبدال والاسترجاع</a></li>
              <li><a href="#" className="hover:text-pink-600 transition">الأسئلة الشائعة FAQ</a></li>
              <li><a href="#" className="hover:text-pink-600 transition">الدفع بالتقسيط عبر تابا وتمارا</a></li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#4a2c2a] border-b border-pink-200/50 pb-2">تواصل معنا</h3>
            <p className="text-[#4a2c2a]/80 font-medium">فريق الدعم الفني متواجد لمساعدتكم يومياً من 9 صباحاً حتى 11 مساءً.</p>

            <a 
              href="https://wa.me/966500000000"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition"
            >
              <Send className="w-4 h-4" />
              <span>محادثة الواتساب المباشرة</span>
            </a>
          </div>

        </div>

        {/* Payment Methods & Copyright */}
        <div className="pt-6 border-t border-pink-200/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <p className="text-[#4a2c2a]/70 text-[11px] text-center sm:text-right font-medium">
            جميع الحقوق محفوظة © {new Date().getFullYear()} كاندي وورلد | خدمة توصيل حصريّة لمدينة بيشة 🌴
          </p>

          {/* Payment Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-white/60 border border-white/60 text-[#4a2c2a] px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-2xs">
              مدى Mada
            </span>
            <span className="bg-white/60 border border-white/60 text-[#4a2c2a] px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-2xs">
              Apple Pay 🍏
            </span>
            <span className="bg-purple-500/20 border border-purple-200 text-purple-900 px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-2xs">
              تابي Tabby
            </span>
            <span className="bg-orange-500/20 border border-orange-200 text-orange-900 px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-2xs">
              تمارا Tamara
            </span>
            <span className="bg-white/60 border border-white/60 text-[#4a2c2a] px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-2xs">
              Visa / Mastercard
            </span>
          </div>

        </div>

      </div>
    </footer>
  );
};
