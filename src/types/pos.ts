export interface PosSession {
  username: string;
  partyId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  roles: string[];
  authHeader: string;
}

export interface PosProductHit {
  productId: string;
  productName: string;
  sku?: string | null;
  mrp?: number | null;
  listPrice?: number | null;
  currencyUomId?: string | null;
}

export interface PosCartLine {
  lineId: string;
  productId: string;
  productName: string;
  sku?: string | null;
  mrp: number;
  unitPrice: number;
  quantity: number;
  discountPercent: number;
  discountAmount: number;
  note?: string;
  taxAmount: number;
}

export interface PosCustomer {
  partyId: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  mobile?: string;
  walkIn?: boolean;
}

export interface PosPaymentLine {
  method: 'CASH' | 'CARD' | 'UPI' | 'OTHER';
  amount: number;
  reference?: string;
}

export interface HeldSale {
  id: string;
  label: string;
  heldAt: string;
  lines: PosCartLine[];
  customer: PosCustomer | null;
  cartDiscountPercent: number;
  cartDiscountAmount: number;
}

export interface CartTotals {
  subtotal: number;
  itemDiscounts: number;
  cartDiscount: number;
  giftCardApplied: number;
  tax: number;
  /** Amount still due after discounts and gift card credit. */
  grandTotal: number;
  currency: string;
}
