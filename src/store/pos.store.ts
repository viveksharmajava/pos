'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { HELD_SALES_KEY } from '@/constants';
import type { HeldSale, PosCartLine, PosCustomer, PosPaymentLine, PosProductHit } from '@/types/pos';

function newLineId() {
  return `L-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface PosState {
  lines: PosCartLine[];
  customer: PosCustomer | null;
  cartDiscountPercent: number;
  cartDiscountAmount: number;
  couponCode?: string;
  giftCardCode?: string;
  giftCardPin?: string;
  giftCardBalance: number;
  giftCardApplied: number;
  payments: PosPaymentLine[];
  cashReceived: number;
  heldSales: HeldSale[];
  selectedLineId: string | null;
  shiftOpen: boolean;
  openingCash: number;
  addProduct: (hit: PosProductHit) => void;
  updateLine: (lineId: string, patch: Partial<PosCartLine>) => void;
  removeLine: (lineId: string) => void;
  setSelectedLine: (lineId: string | null) => void;
  setCustomer: (customer: PosCustomer | null) => void;
  setCartDiscount: (percent: number, amount: number) => void;
  setCoupon: (code: string, discountAmount: number) => void;
  clearCoupon: () => void;
  setGiftCard: (code: string, pin: string | undefined, balance: number, applied: number) => void;
  clearGiftCard: () => void;
  setPayments: (payments: PosPaymentLine[]) => void;
  setCashReceived: (amount: number) => void;
  clearCart: () => void;
  holdSale: (label?: string) => void;
  resumeSale: (id: string) => void;
  deleteHeldSale: (id: string) => void;
  openShift: (openingCash: number) => void;
  closeShift: () => void;
}

export const usePosStore = create<PosState>()(
  persist(
    (set, get) => ({
      lines: [],
      customer: null,
      cartDiscountPercent: 0,
      cartDiscountAmount: 0,
      couponCode: undefined,
      giftCardCode: undefined,
      giftCardPin: undefined,
      giftCardBalance: 0,
      giftCardApplied: 0,
      payments: [],
      cashReceived: 0,
      heldSales: [],
      selectedLineId: null,
      shiftOpen: true,
      openingCash: 0,

      addProduct: (hit) =>
        set((state) => {
          const price = Number(hit.listPrice ?? hit.mrp ?? 0);
          const mrp = Number(hit.mrp ?? hit.listPrice ?? price);
          const existing = state.lines.find((l) => l.productId === hit.productId);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.lineId === existing.lineId ? { ...l, quantity: l.quantity + 1 } : l,
              ),
              selectedLineId: existing.lineId,
            };
          }
          const line: PosCartLine = {
            lineId: newLineId(),
            productId: hit.productId,
            productName: hit.productName,
            sku: hit.sku,
            mrp,
            unitPrice: price,
            quantity: 1,
            discountPercent: 0,
            discountAmount: 0,
            taxAmount: 0,
          };
          return { lines: [...state.lines, line], selectedLineId: line.lineId };
        }),

      updateLine: (lineId, patch) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.lineId === lineId ? { ...l, ...patch } : l)),
        })),

      removeLine: (lineId) =>
        set((state) => ({
          lines: state.lines.filter((l) => l.lineId !== lineId),
          selectedLineId: state.selectedLineId === lineId ? null : state.selectedLineId,
        })),

      setSelectedLine: (lineId) => set({ selectedLineId: lineId }),
      setCustomer: (customer) => set({ customer }),
      setCartDiscount: (percent, amount) =>
        set({ cartDiscountPercent: percent, cartDiscountAmount: amount, couponCode: undefined }),
      setCoupon: (code, discountAmount) =>
        set({
          couponCode: code,
          cartDiscountPercent: 0,
          cartDiscountAmount: Math.max(0, discountAmount),
        }),
      clearCoupon: () =>
        set({ couponCode: undefined, cartDiscountAmount: 0, cartDiscountPercent: 0 }),
      setGiftCard: (code, pin, balance, applied) =>
        set({
          giftCardCode: code,
          giftCardPin: pin,
          giftCardBalance: balance,
          giftCardApplied: applied,
        }),
      clearGiftCard: () =>
        set({
          giftCardCode: undefined,
          giftCardPin: undefined,
          giftCardBalance: 0,
          giftCardApplied: 0,
        }),
      setPayments: (payments) => set({ payments }),
      setCashReceived: (amount) => set({ cashReceived: amount }),

      clearCart: () =>
        set({
          lines: [],
          customer: null,
          cartDiscountPercent: 0,
          cartDiscountAmount: 0,
          couponCode: undefined,
          giftCardCode: undefined,
          giftCardPin: undefined,
          giftCardBalance: 0,
          giftCardApplied: 0,
          payments: [],
          cashReceived: 0,
          selectedLineId: null,
        }),

      holdSale: (label) => {
        const state = get();
        if (state.lines.length === 0) return;
        const held: HeldSale = {
          id: `H-${Date.now()}`,
          label: label?.trim() || `Hold ${state.heldSales.length + 1}`,
          heldAt: new Date().toISOString(),
          lines: state.lines,
          customer: state.customer,
          cartDiscountPercent: state.cartDiscountPercent,
          cartDiscountAmount: state.cartDiscountAmount,
        };
        set({
          heldSales: [held, ...state.heldSales].slice(0, 30),
          lines: [],
          customer: null,
          cartDiscountPercent: 0,
          cartDiscountAmount: 0,
          couponCode: undefined,
          giftCardCode: undefined,
          giftCardPin: undefined,
          giftCardBalance: 0,
          giftCardApplied: 0,
          payments: [],
          cashReceived: 0,
          selectedLineId: null,
        });
      },

      resumeSale: (id) => {
        const state = get();
        const held = state.heldSales.find((h) => h.id === id);
        if (!held) return;
        set({
          lines: held.lines,
          customer: held.customer,
          cartDiscountPercent: held.cartDiscountPercent,
          cartDiscountAmount: held.cartDiscountAmount,
          couponCode: undefined,
          giftCardCode: undefined,
          giftCardPin: undefined,
          giftCardBalance: 0,
          giftCardApplied: 0,
          heldSales: state.heldSales.filter((h) => h.id !== id),
          payments: [],
          cashReceived: 0,
          selectedLineId: held.lines[0]?.lineId ?? null,
        });
      },

      deleteHeldSale: (id) =>
        set((state) => ({ heldSales: state.heldSales.filter((h) => h.id !== id) })),

      openShift: (openingCash) => set({ shiftOpen: true, openingCash }),
      closeShift: () => set({ shiftOpen: false }),
    }),
    {
      name: HELD_SALES_KEY,
      partialize: (s) => ({
        heldSales: s.heldSales,
        shiftOpen: s.shiftOpen,
        openingCash: s.openingCash,
        lines: s.lines,
        customer: s.customer,
        cartDiscountPercent: s.cartDiscountPercent,
        cartDiscountAmount: s.cartDiscountAmount,
      }),
    },
  ),
);
