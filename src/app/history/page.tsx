'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { findRecentSales } from '@/services/pos-sales';
import { formatMoney } from '@/lib/utils';

export default function HistoryPage() {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      router.replace('/login');
      return;
    }
    void findRecentSales(session.authHeader)
      .then((res) => setRows(res.content || []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load sales'))
      .finally(() => setLoading(false));
  }, [session, router]);

  return (
    <div style={{ padding: 16, maxWidth: 960, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>Sales history</h1>
        <Link href="/pos" style={{ color: 'var(--accent)' }}>
          Back to POS
        </Link>
      </div>
      {loading && <p style={{ color: 'var(--muted)' }}>Loading…</p>}
      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      {!loading && !error && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ color: 'var(--muted)', textAlign: 'left' }}>
              <th style={th}>Order</th>
              <th style={th}>Status</th>
              <th style={th}>Total</th>
              <th style={th}>Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.orderId)} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={td}>{String(row.orderId ?? '')}</td>
                <td style={td}>{String(row.statusId ?? '')}</td>
                <td style={td}>
                  {formatMoney(Number(row.grandTotal ?? 0), String(row.currencyUom ?? 'INR'))}
                </td>
                <td style={td}>{String(row.orderDate ?? '')}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} style={{ ...td, color: 'var(--muted)' }}>
                  No recent sales found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

const th: React.CSSProperties = { padding: '10px 8px' };
const td: React.CSSProperties = { padding: '10px 8px' };
