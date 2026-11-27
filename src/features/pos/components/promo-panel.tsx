'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { usePosStore } from '@/store/pos.store';
import { validateCoupon, checkGiftCardBalance } from '@/services/pos-promo';
import { computeTotals } from '@/lib/cart-math';
import { formatMoney } from '@/lib/utils';

export function PromoPanel() {
  const authHeader = useAuthStore((s) => s.session?.authHeader) || '';
  const lines = usePosStore((s) => s.lines);
  const customer = usePosStore((s) => s.customer);
  const cartDiscountPercent = usePosStore((s) => s.cartDiscountPercent);
  const cartDiscountAmount = usePosStore((s) => s.cartDiscountAmount);
  const couponCode = usePosStore((s) => s.couponCode);
  const giftCardCode = usePosStore((s) => s.giftCardCode);
  const giftCardApplied = usePosStore((s) => s.giftCardApplied);
  const setCoupon = usePosStore((s) => s.setCoupon);
  const clearCoupon = usePosStore((s) => s.clearCoupon);
  const setGiftCard = usePosStore((s) => s.setGiftCard);
  const clearGiftCard = usePosStore((s) => s.clearGiftCard);

  const [couponInput, setCouponInput] = useState('');
  const [gcCode, setGcCode] = useState('');
  const [gcPin, setGcPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const totals = computeTotals(lines, cartDiscountPercent, cartDiscountAmount, undefined, giftCardApplied);

  async function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code || !lines.length) return;
    setBusy(true);
    setError('');
    setInfo('');
    try {
      const result = await validateCoupon(authHeader, {
        couponCode: code,
        customerId: customer?.partyId,
        items: lines.map((l) => ({
          productId: l.productId,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
        })),
      });
      if (!result.valid || !(result.discountAmount && result.discountAmount > 0)) {
        setError(result.message || 'Coupon not valid');
        return;
      }
      setCoupon(code, Number(result.discountAmount));
      setCouponInput('');
      setInfo(`Coupon ${code} applied`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Coupon failed');
    } finally {
      setBusy(false);
    }
  }

  async function applyGiftCard() {
    const code = gcCode.trim();
    if (!code || !lines.length) return;
    setBusy(true);
    setError('');
    setInfo('');
    try {
      const result = await checkGiftCardBalance(authHeader, code, gcPin.trim() || undefined);
      if (!result.valid || !(result.balance && result.balance > 0)) {
        setError(result.message || 'Gift card not usable');
        return;
      }
      const due = computeTotals(lines, cartDiscountPercent, cartDiscountAmount).grandTotal;
      const apply = Math.min(Number(result.balance), due);
      setGiftCard(code, gcPin.trim() || undefined, Number(result.balance), apply);
      setGcCode('');
      setGcPin('');
      setInfo(
        `Gift card applied ${formatMoney(apply, totals.currency)} (balance ${formatMoney(Number(result.balance), totals.currency)})`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gift card failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: 'grid', gap: 10, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
      <div style={{ fontWeight: 700, fontSize: 13 }}>Promos &amp; Gift Cards</div>

      <div style={{ display: 'grid', gap: 6 }}>
        <span style={{ color: 'var(--muted)', fontSize: 12 }}>Coupon code</span>
        {couponCode ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13, flex: 1 }}>
              {couponCode} (−{formatMoney(cartDiscountAmount, totals.currency)})
            </span>
            <button
              type="button"
              onClick={() => {
                clearCoupon();
                setInfo('');
              }}
              style={secondary}
            >
              Remove
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="SAVE10"
              style={input}
              disabled={busy || !lines.length}
            />
            <button type="button" disabled={busy || !lines.length} onClick={() => void applyCoupon()} style={secondary}>
              Apply
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gap: 6 }}>
        <span style={{ color: 'var(--muted)', fontSize: 12 }}>Gift card</span>
        {giftCardCode ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13, flex: 1 }}>
              Applied −{formatMoney(giftCardApplied, totals.currency)}
            </span>
            <button
              type="button"
              onClick={() => {
                clearGiftCard();
                setInfo('');
              }}
              style={secondary}
            >
              Remove
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 6 }}>
            <input
              value={gcCode}
              onChange={(e) => setGcCode(e.target.value)}
              placeholder="Gift card code"
              style={input}
              disabled={busy || !lines.length}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={gcPin}
                onChange={(e) => setGcPin(e.target.value)}
                placeholder="PIN (if required)"
                style={input}
                disabled={busy || !lines.length}
              />
              <button
                type="button"
                disabled={busy || !lines.length}
                onClick={() => void applyGiftCard()}
                style={secondary}
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </div>

      {error && <div style={{ color: 'var(--danger)', fontSize: 12 }}>{error}</div>}
      {info && <div style={{ color: 'var(--ok)', fontSize: 12 }}>{info}</div>}
    </div>
  );
}

const input: React.CSSProperties = {
  flex: 1,
  width: '100%',
  background: 'var(--panel-2)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text)',
  padding: '8px 10px',
};
const secondary: React.CSSProperties = {
  background: 'var(--panel-2)',
  color: 'var(--text)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '8px 10px',
  fontWeight: 600,
  whiteSpace: 'nowrap',
};
