import React, { useRef, useEffect } from 'react';
import { Category } from '../types';
import { Sparkles, Candy, Gift, Zap, Cookie, CupSoda, Flame, SlidersHorizontal, Tag, Utensils, Package } from 'lucide-react';

interface CategoryFilterBarProps {
  selectedCategory: string;
  onSelectCategory: (catId: string) => void;
  categories: Category[];
  selectedCountry?: string;
  setSelectedCountry?: (country: string) => void;
  selectedDietaryTag?: string;
  setSelectedDietaryTag?: (tag: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
}

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Sparkles,
  Candy,
  Gift,
  Zap,
  Cookie,
  CupSoda,
  Flame,
  Tag,
  Utensils,
  Package,
};

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  selectedCategory,
  onSelectCategory,
  categories,
  sortBy,
  setSortBy,
}) => {
  const categoryRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (selectedCategory && categoryRefs.current[selectedCategory]) {
      categoryRefs.current[selectedCategory]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [selectedCategory]);

  return (
    <div className="bg-white/90 backdrop-blur-md border-t border-pink-100 py-2 px-3 sm:px-4 dir-rtl">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        
        {/* Main Categories Pills horizontal scroll */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none flex-1 min-w-0">
          {categories.map((cat) => {
            const IconComponent = ICON_MAP[cat.iconName];
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                ref={(el) => { categoryRefs.current[cat.id] = el; }}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer backdrop-blur-md shrink-0 ${
                  isSelected
                    ? 'bg-pink-600 text-white shadow-md shadow-pink-200/60 scale-102 border border-pink-500'
                    : 'bg-white/60 hover:bg-white/90 text-[#4a2c2a] border border-white/60 hover:border-pink-200'
                }`}
              >
                {IconComponent ? (
                  <IconComponent className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-pink-600'}`} />
                ) : cat.iconName ? (
                  <span className="text-base leading-none">{cat.iconName}</span>
                ) : (
                  <Tag className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-pink-600'}`} />
                )}
                <span>{cat.nameAr}</span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
};
