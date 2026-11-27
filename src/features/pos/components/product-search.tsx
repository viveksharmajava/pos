'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { searchPosProducts } from '@/services/pos-catalog';
import { useAuthStore } from '@/store/auth.store';
import { usePosStore } from '@/store/pos.store';
import type { PosProductHit } from '@/types/pos';
import { formatMoney } from '@/lib/utils';

export function ProductSearch({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  const authHeader = useAuthStore((s) => s.session?.authHeader) || '';
  const addProduct = usePosStore((s) => s.addProduct);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<PosProductHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!q.trim() || !authHeader) {
      setHits([]);
      return;
    }
    const handle = setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError('');
      void searchPosProducts(q.trim(), authHeader, 20, controller.signal)
        .then((rows) => {
          setHits(rows);
          setActive(0);
        })
        .catch((err: unknown) => {
          if ((err as { name?: string })?.name === 'AbortError') return;
          setHits([]);
          setError(err instanceof Error ? err.message : 'Search failed');
        })
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(handle);
  }, [q, authHeader]);

  function selectHit(hit: PosProductHit) {
    addProduct(hit);
    setQ('');
    setHits([]);
    inputRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, Math.max(hits.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && hits[active]) {
      e.preventDefault();
      selectHit(hits[active]);
    } else if (e.key === 'Escape') {
      setHits([]);
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'var(--panel-2)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '10px 12px',
        }}
      >
        <Search size={18} color="var(--muted)" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search name, product ID, SKU / barcode (F1)"
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text)',
            fontSize: 16,
          }}
        />
        {loading && <span style={{ color: 'var(--muted)', fontSize: 12 }}>Searching…</span>}
      </div>
      {error && <div style={{ color: 'var(--danger)', fontSize: 12, marginTop: 6 }}>{error}</div>}
      {hits.length > 0 && (
        <ul
          style={{
            position: 'absolute',
            zIndex: 20,
            left: 0,
            right: 0,
            margin: '6px 0 0',
            padding: 0,
            listStyle: 'none',
            background: 'var(--panel)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            maxHeight: 320,
            overflow: 'auto',
            boxShadow: '0 12px 40px rgba(0,0,0,.35)',
          }}
        >
          {hits.map((hit, idx) => (
            <li key={hit.productId}>
              <button
                type="button"
                onClick={() => selectHit(hit)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 12px',
                  border: 'none',
                  background: idx === active ? 'var(--panel-2)' : 'transparent',
                  color: 'var(--text)',
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 8,
                }}
              >
                <span>
                  <div style={{ fontWeight: 600 }}>{hit.productName}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                    {hit.productId}
                    {hit.sku ? ` · SKU ${hit.sku}` : ''}
                  </div>
                </span>
                <span style={{ textAlign: 'right', fontSize: 13 }}>
                  <div>{formatMoney(Number(hit.listPrice ?? hit.mrp ?? 0), hit.currencyUomId || 'INR')}</div>
                  {hit.mrp != null && hit.listPrice != null && hit.mrp > hit.listPrice && (
                    <div style={{ color: 'var(--muted)', textDecoration: 'line-through', fontSize: 11 }}>
                      MRP {formatMoney(Number(hit.mrp), hit.currencyUomId || 'INR')}
                    </div>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
