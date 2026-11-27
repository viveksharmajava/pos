'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PosHeader } from './components/pos-header';
import { ProductSearch } from './components/product-search';
import { ShoppingCart } from './components/shopping-cart';
import { CustomerPanel } from './components/customer-panel';
import { PaymentPanel } from './components/payment-panel';
import { HoldResumePanel } from './components/hold-resume-panel';
import { PromoPanel } from './components/promo-panel';
import { useAuthStore } from '@/store/auth.store';
import { usePosStore } from '@/store/pos.store';
import { computeTotals } from '@/lib/cart-math';
import { formatMoney } from '@/lib/utils';

export function PosPage() {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const lines = usePosStore((s) => s.lines);
  const customer = usePosStore((s) => s.customer);
  const cartDiscountPercent = usePosStore((s) => s.cartDiscountPercent);
  const cartDiscountAmount = usePosStore((s) => s.cartDiscountAmount);
  const giftCardApplied = usePosStore((s) => s.giftCardApplied);
  const setCartDiscount = usePosStore((s) => s.setCartDiscount);
  const clearCart = usePosStore((s) => s.clearCart);
  const holdSale = usePosStore((s) => s.holdSale);
  const removeLine = usePosStore((s) => s.removeLine);
  const selectedLineId = usePosStore((s) => s.selectedLineId);
  const searchRef = useRef<HTMLInputElement>(null);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const [lastOrderId, setLastOrderId] = useState('');

  const totals = useMemo(
    () => computeTotals(lines, cartDiscountPercent, cartDiscountAmount, undefined, giftCardApplied),
    [lines, cartDiscountPercent, cartDiscountAmount, giftCardApplied],
  );

  useEffect(() => {
    if (!session) router.replace('/login');
  }, [session, router]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === 'F1') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'F2') {
        e.preventDefault();
        setCustomerOpen(true);
      } else if (e.key === 'F3') {
        e.preventDefault();
        holdSale();
      } else if (e.key === 'F4') {
        e.preventDefault();
        setHoldOpen(true);
      } else if (e.key === 'F5') {
        e.preventDefault();
        if (lines.length) setPayOpen(true);
      } else if (e.key === 'F6' && !typing) {
        e.preventDefault();
        const pct = Number(prompt('Cart discount %', String(cartDiscountPercent)) || 0);
        setCartDiscount(Math.max(0, pct), cartDiscountAmount);
      } else if (e.key === 'F7' && !typing) {
        e.preventDefault();
        if (confirm('Clear cart?')) clearCart();
      } else if (e.key === 'F9' && !typing) {
        e.preventDefault();
        clearCart();
        searchRef.current?.focus();
      } else if (e.key === 'Delete' && !typing && selectedLineId) {
        e.preventDefault();
        removeLine(selectedLineId);
      } else if (e.key === 'Escape') {
        setCustomerOpen(false);
        setPayOpen(false);
        setHoldOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    lines.length,
    holdSale,
    clearCart,
    removeLine,
    selectedLineId,
    cartDiscountPercent,
    cartDiscountAmount,
    setCartDiscount,
  ]);

  if (!session) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PosHeader />
      <main
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.4fr) minmax(320px, .9fr)',
          gap: 16,
          padding: 16,
        }}
      >
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <ProductSearch inputRef={searchRef} />
          <ShoppingCart />
        </section>

        <aside
          style={{
            background: 'var(--panel)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            height: 'fit-content',
            position: 'sticky',
            top: 16,
          }}
        >
          <div>
            <div style={{ color: 'var(--muted)', fontSize: 12 }}>Customer</div>
            <div style={{ fontWeight: 600 }}>
              {customer
                ? [customer.firstName, customer.lastName].filter(Boolean).join(' ') || customer.partyId
                : 'Walk-in (not set)'}
            </div>
            <button type="button" onClick={() => setCustomerOpen(true)} style={linkBtn}>
              Change (F2)
            </button>
          </div>

          <label style={{ display: 'grid', gap: 6 }}>
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>Cart discount %</span>
            <input
              type="number"
              min={0}
              max={100}
              value={cartDiscountPercent}
              onChange={(e) => setCartDiscount(Number(e.target.value) || 0, cartDiscountAmount)}
              style={input}
            />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>Cart discount amount</span>
            <input
              type="number"
              min={0}
              value={cartDiscountAmount}
              onChange={(e) => setCartDiscount(cartDiscountPercent, Number(e.target.value) || 0)}
              style={input}
            />
          </label>

          <PromoPanel />

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'grid', gap: 6 }}>
            <Sum label="Subtotal" value={formatMoney(totals.subtotal, totals.currency)} />
            <Sum label="Discounts" value={`- ${formatMoney(totals.itemDiscounts + totals.cartDiscount, totals.currency)}`} />
            {totals.giftCardApplied > 0 && (
              <Sum label="Gift card" value={`- ${formatMoney(totals.giftCardApplied, totals.currency)}`} />
            )}
            <Sum label="Tax" value={formatMoney(totals.tax, totals.currency)} />
            <Sum label="Grand total" value={formatMoney(totals.grandTotal, totals.currency)} strong />
          </div>

          <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
            <button type="button" disabled={!lines.length} onClick={() => setPayOpen(true)} style={primary}>
              Pay (F5)
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button type="button" onClick={() => holdSale()} disabled={!lines.length} style={secondary}>
                Hold (F3)
              </button>
              <button type="button" onClick={() => setHoldOpen(true)} style={secondary}>
                Resume (F4)
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                if (confirm('Clear cart?')) clearCart();
              }}
              style={secondary}
            >
              Clear (F7)
            </button>
            <button type="button" onClick={() => router.push('/history')} style={secondary}>
              Sales history
            </button>
          </div>

          {lastOrderId && (
            <div style={{ color: 'var(--ok)', fontSize: 13 }}>
              Last sale: <strong>{lastOrderId}</strong>
            </div>
          )}

          <div style={{ color: 'var(--muted)', fontSize: 11, lineHeight: 1.4 }}>
            Shortcuts: F1 search · F2 customer · F3 hold · F4 resume · F5 pay · F6 discount · F7 clear · F9 new · Del remove
          </div>
        </aside>
      </main>

      <CustomerPanel open={customerOpen} onClose={() => setCustomerOpen(false)} />
      <PaymentPanel
        open={payOpen}
        onClose={() => setPayOpen(false)}
        onSuccess={(id) => setLastOrderId(id)}
      />
      <HoldResumePanel open={holdOpen} onClose={() => setHoldOpen(false)} />
    </div>
  );
}

function Sum({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: strong ? 700 : 400, fontSize: strong ? 20 : 14 }}>
      <span style={{ color: strong ? 'var(--text)' : 'var(--muted)' }}>{label}</span>
      <span>{value}</span>
    </div>
  );
}

const input: React.CSSProperties = {
  background: 'var(--panel-2)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text)',
  padding: '8px 10px',
};
const primary: React.CSSProperties = {
  background: 'var(--accent)',
  color: '#042f2e',
  border: 'none',
  borderRadius: 10,
  padding: '12px 14px',
  fontWeight: 800,
  fontSize: 16,
};
const secondary: React.CSSProperties = {
  background: 'var(--panel-2)',
  color: 'var(--text)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  padding: '10px 12px',
  fontWeight: 600,
};
const linkBtn: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--accent)',
  padding: 0,
  marginTop: 4,
  fontSize: 13,
};
