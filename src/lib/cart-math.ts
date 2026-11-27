import type { CartTotals, PosCartLine } from '@/types/pos';
import { STORE_CONFIG } from '@/constants';

export function lineNet(line: PosCartLine): number {
  const gross = line.unitPrice * line.quantity;
  const pct = gross * (Math.max(0, line.discountPercent) / 100);
  const fixed = Math.max(0, line.discountAmount);
  return Math.max(0, gross - pct - fixed);
}

export function computeTotals(
  lines: PosCartLine[],
  cartDiscountPercent = 0,
  cartDiscountAmount = 0,
  currency = STORE_CONFIG.defaultCurrency,
  giftCardApplied = 0,
): CartTotals {
  let subtotal = 0;
  let itemDiscounts = 0;
  let tax = 0;
  for (const line of lines) {
    const gross = line.unitPrice * line.quantity;
    const pct = gross * (Math.max(0, line.discountPercent) / 100);
    const fixed = Math.max(0, line.discountAmount);
    itemDiscounts += pct + fixed;
    subtotal += gross;
    tax += line.taxAmount || 0;
  }
  const afterItems = Math.max(0, subtotal - itemDiscounts);
  const cartPct = afterItems * (Math.max(0, cartDiscountPercent) / 100);
  const cartFixed = Math.max(0, cartDiscountAmount);
  const cartDiscount = Math.min(afterItems, cartPct + cartFixed);
  const afterCart = Math.max(0, afterItems - cartDiscount + tax);
  const gift = Math.min(afterCart, Math.max(0, giftCardApplied));
  const grandTotal = Math.max(0, afterCart - gift);
  return {
    subtotal,
    itemDiscounts,
    cartDiscount,
    giftCardApplied: gift,
    tax,
    grandTotal,
    currency,
  };
}
