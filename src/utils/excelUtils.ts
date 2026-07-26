import * as XLSX from 'xlsx';
import { Product, Category } from '../types';

export interface ExcelImportError {
  rowNumber: number; // 1-based index matching line in Excel sheet (including header)
  productName: string;
  reason: string;
}

export interface ExcelImportResult {
  success: boolean;
  totalRowsProcessed: number;
  successCount: number;
  failCount: number;
  addedProducts: Product[];
  newCategoriesAdded: Category[];
  newTagsAdded: string[];
  errors: ExcelImportError[];
}

/**
 * Downloads a sample Excel file (.xlsx) with template headers and example rows.
 * Uses provided products if available, or a rich sample list of real store products.
 */
export function downloadSampleProductsTemplate(products?: Product[], categories?: Category[]) {
  const getCategoryName = (catId: string) => {
    if (!categories) return 'حلويات سويدية';
    const found = categories.find((c) => c.id === catId);
    return found ? found.nameAr : catId;
  };

  const formatUnitText = (unit?: string) => {
    switch (unit) {
      case 'litr': return 'ليتر';
      case 'ml': return 'مل';
      case 'kg': return 'كجم';
      case 'piece': return 'قطعة';
      case 'box': return 'علبة';
      case 'gram':
      default: return 'غرام';
    }
  };

  let sampleData: any[] = [];

  if (products && products.length > 0) {
    sampleData = products.slice(0, 15).map((p) => {
      const orig = p.originalPrice ?? p.oldPrice;
      const currentPrice = orig ? Math.min(p.price, orig) : p.price;
      const oldPrice = orig && orig > currentPrice ? orig : '';

      return {
        'اسم المنتج بالعربي *': p.nameAr,
        'السعر (ر.س) *': currentPrice,
        'السعر السابق (ر.س)': oldPrice,
        'الوزن أو الحجم': p.weightOrVolume || p.weightGrams || p.volumeMl || 250,
        'نوع/وحدة المنتج (غرام/مل/ليتر/كجم/قطعة/علبة)': formatUnitText(p.unit),
        'القسم *': getCategoryName(p.category),
        'الوصف بالعربي': p.descriptionAr || '',
        'الوسوم (مفصولة بفواصل)': (p.tags || []).join(', '),
        'متوفر في المخزون (نعم/لا)': p.inStock ? 'نعم' : 'لا',
        'منتج شائع (نعم/لا)': p.isPopular ? 'نعم' : 'لا',
        'منتج جديد (نعم/لا)': p.isNew ? 'نعم' : 'لا',
        'رابط الصورة': p.image || '',
      };
    });
  } else {
    sampleData = [
      {
        'اسم المنتج بالعربي *': 'حلاو توت سويدي حامض 🍓',
        'السعر (ر.س) *': 25,
        'السعر السابق (ر.س)': 35,
        'الوزن أو الحجم': 250,
        'نوع/وحدة المنتج (غرام/مل/ليتر/كجم/قطعة/علبة)': 'غرام',
        'القسم *': 'حلويات سويدية',
        'الوصف بالعربي': 'حبيبات حلاو التوت السويدي الطازج المغطى بسكر حامض فاخر',
        'الوسوم (مفصولة بفواصل)': 'حامض 🔥, بدون جيلاتين, طازج 🌟',
        'متوفر في المخزون (نعم/لا)': 'نعم',
        'منتج شائع (نعم/لا)': 'نعم',
        'منتج جديد (نعم/لا)': 'نعم',
        'رابط الصورة': 'https://images.unsplash.com/photo-1582058091505-f87aede55a60?w=600&auto=format&fit=crop&q=80',
      },
      {
        'اسم المنتج بالعربي *': 'حلاو جلي الفواكه المشكلة 🍬',
        'السعر (ر.س) *': 30,
        'السعر السابق (ر.س)': 40,
        'الوزن أو الحجم': 500,
        'نوع/وحدة المنتج (غرام/مل/ليتر/كجم/قطعة/علبة)': 'غرام',
        'القسم *': 'جلي وحلويات',
        'الوصف بالعربي': 'تشكيلة فاخرة من قطع الجلي بنكهات الفواكه الطبيعية 100%',
        'الوسوم (مفصولة بفواصل)': 'نباتي 100%, بدون دهن خنزير, حصري 👑',
        'متوفر في المخزون (نعم/لا)': 'نعم',
        'منتج شائع (نعم/لا)': 'نعم',
        'منتج جديد (نعم/لا)': 'لا',
        'رابط الصورة': 'https://images.unsplash.com/photo-1581798459219-318e76aecc7b?w=600&auto=format&fit=crop&q=80',
      },
      {
        'اسم المنتج بالعربي *': 'شراب عصير الفواكه الاستوائية 🍹',
        'السعر (ر.س) *': 18,
        'السعر السابق (ر.س)': 22,
        'الوزن أو الحجم': 1,
        'نوع/وحدة المنتج (غرام/مل/ليتر/كجم/قطعة/علبة)': 'ليتر',
        'القسم *': 'عصائر ومشروبات',
        'الوصف بالعربي': 'مشروب طبيعي فاخر منعش بحجم 1 لتر بنكهة التوت السويدي والليمون الحامض',
        'الوسوم (مفصولة بفواصل)': 'طازج 🌟, حامض 🔥, توصيل سريع ⚡',
        'متوفر في المخزون (نعم/لا)': 'نعم',
        'منتج شائع (نعم/لا)': 'لا',
        'منتج جديد (نعم/لا)': 'نعم',
        'رابط الصورة': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80',
      },
      {
        'اسم المنتج بالعربي *': 'بسكويت شوكولاتة البلجيكية 🍫',
        'السعر (ر.س) *': 45,
        'السعر السابق (ر.س)': 55,
        'الوزن أو الحجم': 350,
        'نوع/وحدة المنتج (غرام/مل/ليتر/كجم/قطعة/علبة)': 'غرام',
        'القسم *': 'بسكويت وشوكولاتة',
        'الوصف بالعربي': 'بسكويت مقرمش محشو بالشوكولاتة البلجيكية الغنية بالكاكاو',
        'الوسوم (مفصولة بفواصل)': 'فاخر ✨, شوكولاتة 🍫',
        'متوفر في المخزون (نعم/لا)': 'نعم',
        'منتج شائع (نعم/لا)': 'نعم',
        'منتج جديد (نعم/لا)': 'نعم',
        'رابط الصورة': 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&auto=format&fit=crop&q=80',
      }
    ];
  }

  const worksheet = XLSX.utils.json_to_sheet(sampleData);

  // Auto-fit column widths
  worksheet['!cols'] = [
    { wch: 35 }, // nameAr
    { wch: 15 }, // price
    { wch: 18 }, // oldPrice
    { wch: 15 }, // weight
    { wch: 32 }, // unit
    { wch: 22 }, // category
    { wch: 45 }, // desc
    { wch: 35 }, // tags
    { wch: 22 }, // inStock
    { wch: 15 }, // isPopular
    { wch: 15 }, // isNew
    { wch: 50 }, // image
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'نموذج_إضافة_المنتجات');

  XLSX.writeFile(workbook, 'نموذج_استيراد_المنتجات_عالم_الحلويات.xlsx');
}

/**
 * Exports current products list to an Excel spreadsheet.
 */
export function exportProductsToExcel(products: Product[], categories: Category[]) {
  const getCategoryName = (catId: string) => {
    const found = categories.find((c) => c.id === catId);
    return found ? found.nameAr : catId;
  };

  const formatUnitText = (unit?: string) => {
    switch (unit) {
      case 'litr': return 'ليتر';
      case 'ml': return 'مل';
      case 'kg': return 'كجم';
      case 'piece': return 'قطعة';
      case 'box': return 'علبة';
      case 'gram':
      default: return 'غرام';
    }
  };

  const exportData = products.map((p) => {
    const orig = p.originalPrice ?? p.oldPrice;
    const currentPrice = orig ? Math.min(p.price, orig) : p.price;
    const oldPrice = orig && orig > currentPrice ? orig : '';

    return {
      'اسم المنتج بالعربي *': p.nameAr,
      'السعر (ر.س) *': currentPrice,
      'السعر السابق (ر.س)': oldPrice,
      'الوزن أو الحجم': p.weightOrVolume || p.weightGrams || p.volumeMl || 250,
      'نوع/وحدة المنتج (غرام/مل/ليتر/كجم/قطعة/علبة)': formatUnitText(p.unit),
      'القسم *': getCategoryName(p.category),
      'الوصف بالعربي': p.descriptionAr || '',
      'الوسوم (مفصولة بفواصل)': (p.tags || []).join(', '),
      'متوفر في المخزون (نعم/لا)': p.inStock ? 'نعم' : 'لا',
      'منتج شائع (نعم/لا)': p.isPopular ? 'نعم' : 'لا',
      'منتج جديد (نعم/لا)': p.isNew ? 'نعم' : 'لا',
      'رابط الصورة': p.image || '',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData);

  worksheet['!cols'] = [
    { wch: 35 },
    { wch: 15 },
    { wch: 18 },
    { wch: 15 },
    { wch: 32 },
    { wch: 22 },
    { wch: 45 },
    { wch: 35 },
    { wch: 22 },
    { wch: 15 },
    { wch: 15 },
    { wch: 50 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'قائمة_المنتجات');

  const dateStr = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `منتجات_عالم_الحلويات_بيشة_${dateStr}.xlsx`);
}

/**
 * Parses uploaded Excel file buffer and extracts valid products, auto-creating missing categories and tags.
 */
export function parseExcelProducts(
  fileBuffer: ArrayBuffer,
  existingCategories: Category[],
  existingTags: string[]
): ExcelImportResult {
  const workbook = XLSX.read(fileBuffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];

  if (!firstSheetName) {
    return {
      success: false,
      totalRowsProcessed: 0,
      successCount: 0,
      failCount: 0,
      addedProducts: [],
      newCategoriesAdded: [],
      newTagsAdded: [],
      errors: [{ rowNumber: 1, productName: 'الملف', reason: 'ملف الاكسل فارغ ولا يحتوي على أي صفحات.' }],
    };
  }

  const worksheet = workbook.Sheets[firstSheetName];
  const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  if (rawRows.length === 0) {
    return {
      success: false,
      totalRowsProcessed: 0,
      successCount: 0,
      failCount: 0,
      addedProducts: [],
      newCategoriesAdded: [],
      newTagsAdded: [],
      errors: [{ rowNumber: 1, productName: 'الملف', reason: 'لم يتم العثور على أي صفوف بيانات في ملف الاكسل.' }],
    };
  }

  const addedProducts: Product[] = [];
  const newCategoriesAdded: Category[] = [];
  const newTagsAdded: string[] = [];
  const errors: ExcelImportError[] = [];

  const categoriesPool = [...existingCategories];
  const tagsPool = [...existingTags];

  const parseBoolean = (val: any, defaultVal = false): boolean => {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val > 0;
    if (typeof val === 'string') {
      const s = val.trim().toLowerCase();
      if (['نعم', 'متاح', 'نعم ', 'true', '1', 'yes', 'مفعل', 'متوفر'].includes(s)) return true;
      if (['لا', 'غير متاح', 'false', '0', 'no', 'معطل', 'غير متوفر'].includes(s)) return false;
    }
    return defaultVal;
  };

  const parseUnit = (val: any): 'gram' | 'ml' | 'litr' | 'kg' | 'piece' | 'box' => {
    if (!val) return 'gram';
    const s = String(val).trim().toLowerCase();
    if (s.includes('ليتر') || s.includes('لتر') || s.includes('liter') || s.includes('litr') || s === 'l') return 'litr';
    if (s.includes('مل') || s.includes('ml') || s.includes('ملم')) return 'ml';
    if (s.includes('كجم') || s.includes('كيلو') || s.includes('kg')) return 'kg';
    if (s.includes('علبة') || s.includes('صندوق') || s.includes('كرتون') || s.includes('box')) return 'box';
    if (s.includes('قطعة') || s.includes('حبة') || s.includes('piece')) return 'piece';
    return 'gram';
  };

  const getFieldValue = (row: any, candidates: string[]): any => {
    const keys = Object.keys(row);
    for (const cand of candidates) {
      const match = keys.find((k) => k.trim().toLowerCase().includes(cand.toLowerCase()));
      if (match && row[match] !== undefined && row[match] !== '') {
        return row[match];
      }
    }
    return '';
  };

  rawRows.forEach((row, index) => {
    const excelRowNumber = index + 2;

    const nameAr = String(
      getFieldValue(row, ['اسم المنتج بالعربي', 'اسم المنتج', 'الاسم بالعربي', 'اسم', 'الاسم', 'nameAr', 'name_ar', 'product_name', 'name'])
    ).trim();

    const rawPrice = getFieldValue(row, ['السعر (ر.س)', 'السعر', 'price', 'السعر بالريال']);
    const priceNum = Number(rawPrice);

    if (!nameAr) {
      errors.push({
        rowNumber: excelRowNumber,
        productName: `سطر ${excelRowNumber}`,
        reason: 'اسم المنتج مفقود أو فارغ.',
      });
      return;
    }

    if (isNaN(priceNum) || priceNum <= 0) {
      errors.push({
        rowNumber: excelRowNumber,
        productName: nameAr,
        reason: `السعر القادم ("${rawPrice}") غير صحيح. يجب أن يكون رقماً موجباً أكبر من 0.`,
      });
      return;
    }

    const rawOldPrice = getFieldValue(row, ['السعر السابق (ر.س)', 'السعر السابق', 'oldPrice', 'old_price', 'originalPrice']);
    const oldPriceNum = rawOldPrice !== '' && !isNaN(Number(rawOldPrice)) && Number(rawOldPrice) > 0 ? Number(rawOldPrice) : undefined;

    let finalSellingPrice = priceNum;
    let finalOldPrice = oldPriceNum;

    if (oldPriceNum && oldPriceNum > 0 && priceNum > 0 && oldPriceNum !== priceNum) {
      finalSellingPrice = Math.min(priceNum, oldPriceNum);
      finalOldPrice = Math.max(priceNum, oldPriceNum);
    }

    const rawWeight = getFieldValue(row, ['الوزن أو الحجم', 'الوزن', 'الحجم', 'weight', 'volume']);
    const weightNum = rawWeight !== '' && !isNaN(Number(rawWeight)) ? Number(rawWeight) : 250;

    const rawUnit = getFieldValue(row, ['نوع/وحدة المنتج', 'الوحدة', 'unit']);
    const unit = parseUnit(rawUnit);

    const descAr = String(
      getFieldValue(row, ['الوصف بالعربي', 'الوصف', 'description', 'descriptionAr'])
    ).trim() || `حلويات وسكاكر طازجة ولذيذة من عالم الحلويات في بيشة`;

    const rawImg = String(
      getFieldValue(row, ['رابط الصورة', 'الصورة', 'image', 'img', 'image_url'])
    ).trim();
    const image = rawImg || 'https://images.unsplash.com/photo-1582058091505-f87aede55a60?w=600&auto=format&fit=crop&q=80';

    const rawCategoryInput = String(
      getFieldValue(row, ['القسم', 'اسم القسم', 'category', 'cat'])
    ).trim();

    if (!rawCategoryInput) {
      errors.push({
        rowNumber: excelRowNumber,
        productName: nameAr,
        reason: 'قسم المنتج (القسم) مفقود أو فارغ. حقل القسم هو أحد الحقول الأساسية الإجبارية.',
      });
      return;
    }

    let categoryId = '';
    const foundCat = categoriesPool.find(
      (c) =>
        c.id.toLowerCase() === rawCategoryInput.toLowerCase() ||
        c.nameAr.toLowerCase() === rawCategoryInput.toLowerCase() ||
        c.nameEn.toLowerCase() === rawCategoryInput.toLowerCase()
    );

    if (foundCat) {
      categoryId = foundCat.id;
    } else {
      const cleanCatId = `cat-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const newCat: Category = {
        id: cleanCatId,
        nameAr: rawCategoryInput,
        nameEn: rawCategoryInput.replace(/[^\w\s]/gi, '') || rawCategoryInput,
        iconName: 'Sparkles',
        icon: '🍬',
        description: '',
        color: 'from-pink-500 to-purple-600',
      };
      categoriesPool.push(newCat);
      newCategoriesAdded.push(newCat);
      categoryId = newCat.id;
    }

    const rawTagsInput = String(
      getFieldValue(row, ['الوسوم (مفصولة بفواصل)', 'الوسوم', 'tags', 'tag'])
    ).trim();

    const productTagsList: string[] = [];
    if (rawTagsInput) {
      const splitTags = rawTagsInput.split(/[,،]/).map((t) => t.trim()).filter(Boolean);
      splitTags.forEach((tagStr) => {
        if (!productTagsList.includes(tagStr)) {
          productTagsList.push(tagStr);
        }
        if (!tagsPool.includes(tagStr) && !newTagsAdded.includes(tagStr)) {
          tagsPool.push(tagStr);
          newTagsAdded.push(tagStr);
        }
      });
    }

    if (productTagsList.length === 0) {
      productTagsList.push('طازج 🌟');
    }

    const inStock = parseBoolean(getFieldValue(row, ['متوفر في المخزون', 'متوفر بالمخزون', 'متوفر', 'inStock']), true);
    const isPopular = parseBoolean(getFieldValue(row, ['منتج شائع', 'شائع', 'isPopular']), false);
    const isNew = parseBoolean(getFieldValue(row, ['منتج جديد', 'جديد', 'isNew']), true);

    const getUnitArabicName = (u: string) => {
      switch (u) {
        case 'litr': return 'لتر';
        case 'ml': return 'مل';
        case 'kg': return 'كجم';
        case 'piece': return 'قطعة';
        case 'box': return 'علبة';
        case 'gram':
        default: return 'جرام';
      }
    };

    const newProduct: Product = {
      id: `prod-${Date.now()}-${index}-${Math.floor(Math.random() * 1000)}`,
      nameAr,
      nameEn: nameAr,
      price: finalSellingPrice,
      oldPrice: finalOldPrice,
      originalPrice: finalOldPrice,
      discountPercent: (finalOldPrice && finalSellingPrice && finalOldPrice > finalSellingPrice) ? Math.round(((finalOldPrice - finalSellingPrice) / finalOldPrice) * 100) : undefined,
      weightOrVolume: weightNum,
      weightGrams: unit === 'gram' || unit === 'kg' ? (unit === 'kg' ? weightNum * 1000 : weightNum) : undefined,
      volumeMl: unit === 'ml' || unit === 'litr' ? (unit === 'litr' ? weightNum * 1000 : weightNum) : undefined,
      weightVolumeText: `${weightNum} ${getUnitArabicName(unit)}`,
      unit,
      category: categoryId,
      image,
      descriptionAr: descAr,
      tags: productTagsList,
      rating: 5,
      reviewsCount: 1,
      inStock,
      isPopular,
      isNew,
      isBestSeller: false,
    };

    addedProducts.push(newProduct);
  });

  return {
    success: addedProducts.length > 0,
    totalRowsProcessed: rawRows.length,
    successCount: addedProducts.length,
    failCount: errors.length,
    addedProducts,
    newCategoriesAdded,
    newTagsAdded,
    errors,
  };
}
