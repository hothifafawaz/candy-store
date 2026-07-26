import React, { useState } from 'react';
import { OrderDetails } from '../types';
import { Star, Send, Check, Edit3, Sparkles } from 'lucide-react';

interface OrderRatingWidgetProps {
  order: OrderDetails;
  onRateOrder: (orderId: string, rating: number, comment?: string) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'غير راضي 💔',
  2: 'تحتاج تحسين ⚠️',
  3: 'مقبولة 👌',
  4: 'جيدة جداً 👍',
  5: 'ممتازة جداً 🌟',
};

export const OrderRatingWidget: React.FC<OrderRatingWidgetProps> = ({ order, onRateOrder }) => {
  const [stars, setStars] = useState<number>(order.rating || 5);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [comment, setComment] = useState<string>(order.ratingComment || '');
  const [isEditing, setIsEditing] = useState<boolean>(!order.rating);
  const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);

  const currentDisplayStars = hoverStars || stars;

  const handleSubmitRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (stars < 1) return;
    onRateOrder(order.orderId, stars, comment.trim());
    setShowSuccessToast(true);
    setIsEditing(false);
    setTimeout(() => {
      setShowSuccessToast(false);
    }, 3000);
  };

  if (order.rating && !isEditing) {
    return (
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 space-y-2.5 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-amber-950 font-extrabold text-xs px-2.5 py-1 rounded-xl shadow-xs flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-950 text-amber-950" />
              <span>تقييمك للطلب: {order.rating} من 5</span>
            </span>

            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <Star
                  key={num}
                  className={`w-4 h-4 ${
                    num <= (order.rating || 0)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>

            <span className="text-xs font-extrabold text-amber-900">
              {RATING_LABELS[order.rating] || ''}
            </span>
          </div>

          <button
            onClick={() => setIsEditing(true)}
            className="text-amber-800 hover:text-amber-950 bg-amber-200/60 hover:bg-amber-200 font-bold text-xs px-3 py-1 rounded-xl transition cursor-pointer flex items-center gap-1 border border-amber-300/50"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>تعديل التقييم</span>
          </button>
        </div>

        {order.ratingComment && (
          <p className="text-xs text-amber-950 font-medium bg-white/80 p-2.5 rounded-xl border border-amber-200/60 italic">
            "{order.ratingComment}"
          </p>
        )}

        {showSuccessToast && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-extrabold bg-emerald-100 p-2 rounded-xl border border-emerald-200">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>تم حفظ تقييمك بنجاح! شكرًا لمشاركتنا تجربتك بمتجر كاندي وورلد بيشة 💖</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmitRating}
      className="bg-gradient-to-r from-amber-50/90 via-pink-50/60 to-orange-50/80 border border-amber-200 rounded-2xl p-4 space-y-3 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/60 pb-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <h4 className="font-extrabold text-xs text-[#4a2c2a]">
            شارِكنا تقييمك للطلب والتوصيل (من 5 نجوم) ⭐
          </h4>
        </div>
        <span className="text-[11px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-lg">
          {RATING_LABELS[currentDisplayStars]}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-bold text-gray-700">اختر عدد النجوم:</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              type="button"
              onMouseEnter={() => setHoverStars(num)}
              onMouseLeave={() => setHoverStars(0)}
              onClick={() => setStars(num)}
              className="p-1 transition-transform hover:scale-125 cursor-pointer focus:outline-none"
              title={`${num} نجوم`}
            >
              <Star
                className={`w-6 h-6 transition-colors ${
                  num <= currentDisplayStars
                    ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                    : 'text-gray-300 hover:text-amber-200'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="أضف تعليقك حول جودة الحلويات وسرعة التوصيل ببيشة (اختياري)..."
          className="flex-1 bg-white border border-amber-200/90 rounded-xl px-3 py-2 text-xs text-[#4a2c2a] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium"
        />

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="bg-amber-500 hover:bg-amber-600 text-white font-black text-xs px-4 py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>حفظ التقييم</span>
          </button>

          {order.rating && (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs px-3 py-2 rounded-xl transition cursor-pointer"
            >
              إلغاء
            </button>
          )}
        </div>
      </div>
    </form>
  );
};
