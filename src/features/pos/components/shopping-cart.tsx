'use client';

import { Trash2 } from 'lucide-react';
import { usePosStore } from '@/store/pos.store';
import { lineNet } from '@/lib/cart-math';
import { formatMoney } from '@/lib/utils';
import { STORE_CONFIG } from '@/constants';

export function ShoppingCart() {
  const lines = usePosStore((s) => s.lines);
  const selectedLineId = usePosStore((s) => s.selectedLineId);
  const setSelectedLine = usePosStore((s) => s.setSelectedLine);
  const updateLine = usePosStore((s) => s.updateLine);
  const removeLine = usePosStore((s) => s.removeLine);

  if (lines.length === 0) {
    return (
      <div
        style={{
          padding: 24,
          color: 'var(--muted)',
          textAlign: 'center',
          border: '1px dashed var(--border)',
          borderRadius: 12,
        }}
      >
        Cart is empty — scan or search a product to begin.
      </div>
    );
  }

  return (
    <div style={{ overflow: 'auto', border: '1px solid var(--border)', borderRadius: 12 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ background: 'var(--panel-2)', color: 'var(--muted)', textAlign: 'left' }}>
            <th style={th}>Item</th>
            <th style={th}>Qty</th>
            <th style={th}>Price</th>
            <th style={th}>Disc%</th>
            <th style={th}>Net</th>
            <th style={th} />
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => {
            const selected = line.lineId === selectedLineId;
            return (
              <tr
                key={line.lineId}
                onClick={() => setSelectedLine(line.lineId)}
                style={{
                  background: selected ? 'rgba(61,214,198,.08)' : 'transparent',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <td style={td}>
                  <div style={{ fontWeight: 600 }}>{line.productName}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                    {line.productId}
                    {line.sku ? ` · ${line.sku}` : ''}
                    {line.mrp > line.unitPrice
                      ? ` · MRP ${formatMoney(line.mrp, STORE_CONFIG.defaultCurrency)}`
                      : ''}
                  </div>
                </td>
                <td style={td}>
                  <input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) =>
                      updateLine(line.lineId, {
                        quantity: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    style={numInput}
                  />
                </td>
                <td style={td}>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={line.unitPrice}
                    onChange={(e) =>
                      updateLine(line.lineId, {
                        unitPrice: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    style={numInput}
                  />
                </td>
                <td style={td}>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={line.discountPercent}
                    onChange={(e) =>
                      updateLine(line.lineId, {
                        discountPercent: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    style={numInput}
                  />
                </td>
                <td style={{ ...td, fontWeight: 600 }}>
                  {formatMoney(lineNet(line), STORE_CONFIG.defaultCurrency)}
                </td>
                <td style={td}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeLine(line.lineId);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--danger)',
                      padding: 4,
                    }}
                    title="Remove"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const th: React.CSSProperties = { padding: '10px 12px', fontWeight: 500 };
const td: React.CSSProperties = { padding: '8px 12px', verticalAlign: 'middle' };
const numInput: React.CSSProperties = {
  width: 72,
  background: 'var(--panel-2)',
  border: '1px solid var(--border)',
  borderRadius: 6,
  color: 'var(--text)',
  padding: '6px 8px',
};
