'use client';

import { useEffect, useState } from 'react';
import { UserPlus, UserRound, X } from 'lucide-react';
import { registerCustomer, searchCustomers } from '@/services/pos-party';
import { useAuthStore } from '@/store/auth.store';
import { usePosStore } from '@/store/pos.store';
import type { PosCustomer } from '@/types/pos';
import { guestPartyId } from '@/lib/utils';

export function CustomerPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const authHeader = useAuthStore((s) => s.session?.authHeader) || '';
  const customer = usePosStore((s) => s.customer);
  const setCustomer = usePosStore((s) => s.setCustomer);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<PosCustomer[]>([]);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'search' | 'register'>('search');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    password: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || mode !== 'search' || !q.trim()) {
      setHits([]);
      return;
    }
    const t = setTimeout(() => {
      void searchCustomers(q, authHeader)
        .then(setHits)
        .catch((err) => setError(err instanceof Error ? err.message : 'Search failed'));
    }, 250);
    return () => clearTimeout(t);
  }, [q, open, mode, authHeader]);

  if (!open) return null;

  async function onRegister(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const created = await registerCustomer(
        {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password || `Pos${Date.now()}!a`,
          mobile: form.mobile.trim() || undefined,
        },
        authHeader,
      );
      setCustomer(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Customer</h2>
          <button type="button" onClick={onClose} style={ghostBtn}>
            <X size={18} />
          </button>
        </div>

        {customer && (
          <div style={{ marginBottom: 12, padding: 10, background: 'var(--panel-2)', borderRadius: 8 }}>
            Selected:{' '}
            <strong>
              {[customer.firstName, customer.lastName].filter(Boolean).join(' ') || customer.partyId}
            </strong>
            <button
              type="button"
              style={{ ...ghostBtn, marginLeft: 8 }}
              onClick={() => setCustomer(null)}
            >
              Clear
            </button>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <button type="button" style={tab(mode === 'search')} onClick={() => setMode('search')}>
            <UserRound size={14} /> Search
          </button>
          <button type="button" style={tab(mode === 'register')} onClick={() => setMode('register')}>
            <UserPlus size={14} /> New customer
          </button>
          <button
            type="button"
            style={tab(false)}
            onClick={() => {
              setCustomer({ partyId: guestPartyId('counter'), firstName: 'Walk-in', walkIn: true });
              onClose();
            }}
          >
            Walk-in
          </button>
        </div>

        {error && <div style={{ color: 'var(--danger)', marginBottom: 8 }}>{error}</div>}

        {mode === 'search' ? (
          <>
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Name, email, or mobile"
              style={input}
            />
            <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', maxHeight: 260, overflow: 'auto' }}>
              {hits.map((h) => (
                <li key={h.partyId}>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomer(h);
                      onClose();
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: 10,
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid var(--border)',
                      color: 'var(--text)',
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>
                      {[h.firstName, h.lastName].filter(Boolean).join(' ') || h.partyId}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {[h.email, h.mobile].filter(Boolean).join(' · ')}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <form onSubmit={onRegister} style={{ display: 'grid', gap: 8 }}>
            <input
              required
              placeholder="First name"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
              style={input}
            />
            <input
              required
              placeholder="Last name"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
              style={input}
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              style={input}
            />
            <input
              placeholder="Mobile"
              value={form.mobile}
              onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))}
              style={input}
            />
            <input
              type="password"
              placeholder="Password (min 8; auto if blank)"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              style={input}
            />
            <button type="submit" disabled={saving} style={primaryBtn}>
              {saving ? 'Creating…' : 'Create & select'}
            </button>
          </form>
        )}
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
  width: 'min(480px, 100%)',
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
const ghostBtn: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--muted)',
};
const primaryBtn: React.CSSProperties = {
  background: 'var(--accent)',
  color: '#042f2e',
  border: 'none',
  borderRadius: 8,
  padding: '10px 12px',
  fontWeight: 700,
};
function tab(active: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    background: active ? 'var(--accent)' : 'var(--panel-2)',
    color: active ? '#042f2e' : 'var(--text)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: '6px 10px',
    fontWeight: 600,
  };
}
