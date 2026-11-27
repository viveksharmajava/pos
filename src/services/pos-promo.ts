import { STORE_CONFIG } from '@/constants';
import { http } from './http';

export interface CouponValidateResult {
  valid: boolean;
  couponCode?: string;
  discountAmount?: number;
  message?: string;
}

export interface GiftCardBalanceResult {
  valid: boolean;
  maskedCode?: string;
  balance?: number;
  currencyUomId?: string;
  status?: string;
  message?: string;
}

export interface GiftCardRedeemResult {
  success: boolean;
  amountRedeemed?: number;
  remainingBalance?: number;
  transactionId?: string;
  message?: string;
}

export async function validateCoupon(
  authHeader: string,
  input: {
    couponCode: string;
    customerId?: string;
    items: Array<{ productId: string; quantity: number; unitPrice: number }>;
  },
): Promise<CouponValidateResult> {
  return http<CouponValidateResult>('/api/pricing/coupons/validate', {
    method: 'POST',
    authHeader,
    body: {
      couponCode: input.couponCode,
      customerId: input.customerId,
      items: input.items,
      channel: 'POS',
      productStoreId: STORE_CONFIG.productStoreId,
    },
  });
}

export async function checkGiftCardBalance(
  authHeader: string,
  code: string,
  pin?: string,
): Promise<GiftCardBalanceResult> {
  return http<GiftCardBalanceResult>('/api/pricing/gift-cards/balance', {
    method: 'POST',
    authHeader,
    body: { code, pin },
  });
}

export async function redeemGiftCard(
  authHeader: string,
  input: {
    code: string;
    pin?: string;
    amount: number;
    orderId?: string;
    customerId?: string;
    idempotencyKey?: string;
  },
): Promise<GiftCardRedeemResult> {
  return http<GiftCardRedeemResult>('/api/pricing/gift-cards/redeem', {
    method: 'POST',
    authHeader,
    body: input,
  });
}
