import React, { useState } from 'react';
import { MOCK_REVIEWS } from '../data/products';
import { Star, MessageSquarePlus, CheckCircle2, ThumbsUp, Send } from 'lucide-react';
import { Review } from '../types';

export const CustomerReviewsSection: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [newCity, setNewCity] = useState('بيشة (الخالدية)');

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newComment) return;

    const newRev: Review = {
      id: `rev-${Date.now()}`,
      userName: newUserName,
      rating: newRating,
      date: 'الآن',
      comment: newComment,
      verified: true,
      location: newCity,
    };

    setReviews([newRev, ...reviews]);
    setNewUserName('');
    setNewComment('');
    setShowAddForm(false);
  };

  return (
    <section className="bg-white/30 backdrop-blur-md py-12 px-4 border-t border-white/40 dir-rtl text-[#4a2c2a]">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1 text-amber-500 font-extrabold text-xs mb-1">
              <Star className="w-4 h-4 fill-amber-500" />
              <span>تقييم 4.9 من 5 (أكثر من 15,000 عميل في بيشة)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#4a2c2a]">آراء وتقييمات زبائننا في مدينة بيشة 💖</h2>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="self-start sm:self-auto bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold py-3 px-5 rounded-2xl shadow-lg shadow-pink-200/60 transition flex items-center gap-2 cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>أضف تجربتك وتقييمك</span>
          </button>
        </div>

        {/* Add Review Form Modal / Box */}
        {showAddForm && (
          <form onSubmit={handleAddReview} className="bg-white/80 backdrop-blur-xl p-6 rounded-[28px] border border-white/60 shadow-xl space-y-4 max-w-lg">
            <h3 className="font-bold text-sm text-[#4a2c2a]">شاركنا رأيك حول المنتجات والتوصيل في بيشة:</h3>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="اسمك الكريم"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="bg-white/60 backdrop-blur-sm border border-white/80 rounded-xl px-3 py-2 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500"
              />

              <select
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="bg-white/60 backdrop-blur-sm border border-white/80 rounded-xl px-3 py-2 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500 font-medium"
              >
                <option value="بيشة (الخالدية)">بيشة (الخالدية)</option>
                <option value="بيشة (النزهة)">بيشة (النزهة)</option>
                <option value="بيشة (الورود)">بيشة (الورود)</option>
                <option value="بيشة (وسط المدينة)">بيشة (وسط المدينة)</option>
                <option value="بيشة (المطاردة)">بيشة (المطاردة)</option>
                <option value="بيشة (المساعدية)">بيشة (المساعدية)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#4a2c2a]">التقييم:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setNewRating(num)}
                    className="p-1 cursor-pointer"
                  >
                    <Star className={`w-5 h-5 ${num <= newRating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              required
              rows={3}
              placeholder="اكتب تعليقك هنا..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full bg-white/60 backdrop-blur-sm border border-white/80 rounded-xl p-3 text-xs text-[#4a2c2a] focus:outline-none focus:ring-1 focus:ring-pink-500"
            ></textarea>

            <button
              type="submit"
              className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold py-2.5 px-5 rounded-xl shadow-md shadow-pink-200/50 transition flex items-center justify-center gap-1.5 w-full cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>نشر التقييم</span>
            </button>
          </form>
        )}

        {/* Reviews Cards Grid */}
        <div className="grid md:grid-cols-3 gap-4">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white/60 backdrop-blur-md p-5 rounded-[24px] border border-white/60 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-pink-500/20 text-pink-700 font-bold rounded-full flex items-center justify-center text-xs border border-pink-200/50">
                    {rev.userName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#4a2c2a]">{rev.userName}</h4>
                    {rev.location && <span className="text-[10px] text-gray-400 block">{rev.location}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>

              <p className="text-xs text-[#4a2c2a]/90 leading-relaxed font-medium">
                "{rev.comment}"
              </p>

              <div className="flex items-center justify-between text-[10px] text-gray-400 pt-2 border-t border-white/50">
                <span className="flex items-center gap-1 text-emerald-600 font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>مشتري موثق</span>
                </span>
                <span>{rev.date}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
