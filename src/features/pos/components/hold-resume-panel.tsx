'use client';

import { usePosStore } from '@/store/pos.store';

export function HoldResumePanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const heldSales = usePosStore((s) => s.heldSales);
  const resumeSale = usePosStore((s) => s.resumeSale);
  const deleteHeldSale = usePosStore((s) => s.deleteHeldSale);

  if (!open) return null;

  return (
    <div style={overlay}>
      <div style={modal}>
        <h2 style={{ marginTop: 0 }}>Held sales</h2>
        {heldSales.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>No held carts.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, maxHeight: 360, overflow: 'auto' }}>
            {heldSales.map((h) => (
              <li
                key={h.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '10px 0',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{h.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {new Date(h.heldAt).toLocaleString()} · {h.lines.length} item(s)
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => {
                      resumeSale(h.id);
                      onClose();
                    }}
                    style={primary}
                  >
                    Resume
                  </button>
                  <button type="button" onClick={() => deleteHeldSale(h.id)} style={danger}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <button type="button" onClick={onClose} style={secondary}>
            Close
          </button>
        </div>
      </div>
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
  width: 'min(520px, 100%)',
  background: 'var(--panel)',
  border: '1px solid var(--border)',
  borderRadius: 14,
  padding: 16,
};
const primary: React.CSSProperties = {
  background: 'var(--accent)',
  color: '#042f2e',
  border: 'none',
  borderRadius: 8,
  padding: '8px 12px',
  fontWeight: 700,
};
const secondary: React.CSSProperties = {
  background: 'var(--panel-2)',
  color: 'var(--text)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '8px 12px',
};
const danger: React.CSSProperties = {
  background: 'transparent',
  color: 'var(--danger)',
  border: '1px solid var(--danger)',
  borderRadius: 8,
  padding: '8px 12px',
};
