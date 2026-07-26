import { Product } from '../types';

/**
 * Calculates the discount rate percentage for a given product automatically.
 * Returns the rounded percentage integer (e.g. 20 for 20%), or null if no discount.
 */
export function calculateDiscountRate(product: Product): number | null {
  if (!product) return null;
  const origRaw = product.originalPrice ?? product.oldPrice;
  const currentVal = Number(product.price);

  if (origRaw !== undefined && origRaw !== null && origRaw !== '') {
    const origVal = Number(origRaw);
    if (!isNaN(origVal) && !isNaN(currentVal) && origVal > 0 && currentVal > 0 && origVal !== currentVal) {
      const maxVal = Math.max(origVal, currentVal);
      const minVal = Math.min(origVal, currentVal);
      const discount = ((maxVal - minVal) / maxVal) * 100;
      const rounded = Math.round(discount);
      return rounded > 0 ? rounded : null;
    }
  }

  if (product.discountPercent && Number(product.discountPercent) > 0) {
    return Math.round(Number(product.discountPercent));
  }

  return null;
}

/**
 * Gets the effective original price for a product.
 * Returns originalPrice/oldPrice if present, or calculates originalPrice from discountPercent.
 */
export function getEffectiveOriginalPrice(product: Product): number | undefined {
  if (!product) return undefined;
  const origRaw = product.originalPrice ?? product.oldPrice;
  const currentVal = Number(product.price);

  if (origRaw !== undefined && origRaw !== null && origRaw !== '') {
    const origVal = Number(origRaw);
    if (!isNaN(origVal) && !isNaN(currentVal) && origVal > 0 && currentVal > 0 && origVal !== currentVal) {
      return Math.max(origVal, currentVal);
    }
  }

  if (product.discountPercent && Number(product.discountPercent) > 0 && Number(product.discountPercent) < 100) {
    return Math.round(currentVal / (1 - Number(product.discountPercent) / 100));
  }

  return undefined;
}

/**
 * Checks if a product has an active discount.
 */
export function hasDiscount(product: Product): boolean {
  const rate = calculateDiscountRate(product);
  return rate !== null && rate > 0;
}

