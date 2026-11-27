'use client';

import { useMemo, useState } from 'react';
import { usePosStore } from '@/store/pos.store';
import { computeTotals } from '@/lib/cart-math';
import { formatMoney } from '@/lib/utils';
import { createPosSale } from '@/services/pos-sales';
import { redeemGiftCard } from '@/services/pos-promo';
import { useAuthStore } from '@/store/auth.store';
import type { PosPaymentLine } from '@/types/pos';

export function PaymentPanel({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}) {
  const authHeader = useAuthStore((s) => s.session?.authHeader) || '';
  const lines = usePosStore((s) => s.lines);
  const customer = usePosStore((s) => s.customer);
  const cartDiscountPercent = usePosStore((s) => s.cartDiscountPercent);
  const cartDiscountAmount = usePosStore((s) => s.cartDiscountAmount);
  const giftCardCode = usePosStore((s) => s.giftCardCode);
  const giftCardPin = usePosStore((s) => s.giftCardPin);
  const giftCardApplied = usePosStore((s) => s.giftCardApplied);
  const cashReceived = usePosStore((s) => s.cashReceived);
  const setCashReceived = usePosStore((s) => s.setCashReceived);
  const clearCart = usePosStore((s) => s.clearCart);
  const [method, setMethod] = useState<PosPaymentLine['method']>('CASH');
  const [reference, setReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totals = useMemo(
    () => computeTotals(lines, cartDiscountPercent, cartDiscountAmount, undefined, giftCardApplied),
    [lines, cartDiscountPercent, cartDiscountAmount, giftCardApplied],
  );

  const changeDue = Math.max(0, (cashReceived || 0) - totals.grandTotal);
  const balanceDue = Math.max(0, totals.grandTotal - (method === 'CASH' ? cashReceived || 0 : totals.grandTotal));

  if (!open) return null;

  async function submit() {
    if (lines.length === 0) return;
    if (totals.grandTotal > 0 && method === 'CASH' && (cashReceived || 0) < totals.grandTotal) {
      setError('Cash received is less than total payable');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const payments: PosPaymentLine[] = [];
      if (totals.giftCardApplied > 0) {
        payments.push({
          method: 'OTHER',
          amount: totals.giftCardApplied,
          reference: giftCardCode ? `GIFT:${giftCardCode}` : 'GIFT_CARD',
        });
      }
      if (totals.grandTotal > 0) {
        payments.push({
          method,
          amount: totals.grandTotal,
          reference: reference.trim() || undefined,
        });
      } else if (payments.length === 0) {
        payments.push({ method: 'OTHER', amount: 0, reference: 'ZERO' });
      }

      const result = await createPosSale({
        authHeader,
        lines,
        customer,
        payments,
        currency: totals.currency,
      });

      if (giftCardCode && totals.giftCardApplied > 0) {
        const redeem = await redeemGiftCard(authHeader, {
          code: giftCardCode,
          pin: giftCardPin,
          amount: totals.giftCardApplied,
          orderId: result.orderId,
          customerId: customer?.partyId,
          idempotencyKey: `pos-${result.orderId}-gc`,
        });
        if (!redeem.success) {
          throw new Error(redeem.message || 'Gift card redeem failed after sale');
        }
      }

      clearCart();
      onSuccess(result.orderId);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <h2 style={{ marginTop: 0 }}>Payment</h2>
        <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
          <Row label="Subtotal" value={formatMoney(totals.subtotal, totals.currency)} />
          <Row label="Item discounts" value={`- ${formatMoney(totals.itemDiscounts, totals.currency)}`} />
          <Row label="Cart discount" value={`- ${formatMoney(totals.cartDiscount, totals.currency)}`} />
          {totals.giftCardApplied > 0 && (
            <Row label="Gift card" value={`- ${formatMoney(totals.giftCardApplied, totals.currency)}`} />
          )}
          <Row label="Tax" value={formatMoney(totals.tax, totals.currency)} />
          <Row label="Total payable" value={formatMoney(totals.grandTotal, totals.currency)} strong />
        </div>

        {totals.grandTotal > 0 && (
          <>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              {(['CASH', 'CARD', 'UPI', 'OTHER'] as const).map((m) => (
                <button key={m} type="button" onClick={() => setMethod(m)} style={chip(method === m)}>
                  {m}
                </button>
              ))}
            </div>

            {method === 'CASH' && (
              <label style={{ display: 'grid', gap: 6, marginBottom: 12 }}>
                <span style={{ color: 'var(--muted)', fontSize: 12 }}>Cash received</span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={cashReceived || ''}
                  onChange={(e) => setCashReceived(Number(e.target.value) || 0)}
                  style={input}
                />
                <span style={{ fontSize: 13 }}>
                  Change due: <strong>{formatMoney(changeDue, totals.currency)}</strong>
                  {balanceDue > 0 && (
                    <>
                      {' '}
                      · Balance:{' '}
                      <strong style={{ color: 'var(--warn)' }}>{formatMoney(balanceDue, totals.currency)}</strong>
                    </>
                  )}
                </span>
              </label>
            )}

            {method !== 'CASH' && (
              <label style={{ display: 'grid', gap: 6, marginBottom: 12 }}>
                <span style={{ color: 'var(--muted)', fontSize: 12 }}>Reference / UTR</span>
                <input value={reference} onChange={(e) => setReference(e.target.value)} style={input} />
              </label>
            )}
          </>
        )}

        {error && <div style={{ color: 'var(--danger)', marginBottom: 8 }}>{error}</div>}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} style={secondary}>
            Cancel
          </button>
          <button type="button" disabled={submitting} onClick={() => void submit()} style={primary}>
            {submitting ? 'Processing…' : 'Complete sale'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: strong ? 700 : 400, fontSize: strong ? 18 : 14 }}>
      <span style={{ color: strong ? 'var(--text)' : 'var(--muted)' }}>{label}</span>
      <span>{value}</span>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,.55)',
  display: 'grid',
  placeItems: 'center',
  zIndex: 50,
  padding: 16,
};
const modal: React.CSSProperties = {
  width: 'min(440px, 100%)',
  background: 'var(--panel)',
  border: '1px solid var(--border)',
  borderRadius: 14,
  padding: 16,
};
const input: React.CSSProperties = {
  width: '100%',
  background: 'var(--panel-2)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text)',
  padding: '10px 12px',
};
const primary: React.CSSProperties = {
  background: 'var(--accent)',
  color: '#042f2e',
  border: 'none',
  borderRadius: 8,
  padding: '10px 14px',
  fontWeight: 700,
};
const secondary: React.CSSProperties = {
  background: 'var(--panel-2)',
  color: 'var(--text)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '10px 14px',
};
function chip(active: boolean): React.CSSProperties {
  return {
    background: active ? 'var(--accent)' : 'var(--panel-2)',
    color: active ? '#042f2e' : 'var(--text)',
    border: '1px solid var(--border)',
    borderRadius: 999,
    padding: '6px 12px',
    fontWeight: 700,
  };
}
