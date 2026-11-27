'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginCashier } from '@/services/pos-party';
import { useAuthStore } from '@/store/auth.store';
import { STORE_CONFIG } from '@/constants';

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const session = await loginCashier(username.trim(), password);
      setSession(session);
      router.replace('/pos');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
        background:
          'radial-gradient(circle at top left, #1a3a3a 0%, transparent 40%), var(--bg)',
      }}
    >
      <form
        onSubmit={onSubmit}
        style={{
          width: 'min(400px, 100%)',
          background: 'var(--panel)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 24,
          display: 'grid',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>{STORE_CONFIG.storeName}</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>Cashier sign-in</p>
        </div>
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Username</span>
          <input
            autoFocus
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={input}
          />
        </label>
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Password</span>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={input}
          />
        </label>
        {error && <div style={{ color: 'var(--danger)', fontSize: 13 }}>{error}</div>}
        <button
          type="submit"
          disabled={loading}
          style={{
            background: 'var(--accent)',
            color: '#042f2e',
            border: 'none',
            borderRadius: 10,
            padding: '12px 14px',
            fontWeight: 800,
          }}
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

const input: React.CSSProperties = {
  background: 'var(--panel-2)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text)',
  padding: '10px 12px',
};
