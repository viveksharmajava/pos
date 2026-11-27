'use client';

import { useEffect, useState } from 'react';
import { LogOut, Maximize2, Minimize2, Wifi, WifiOff } from 'lucide-react';
import { STORE_CONFIG } from '@/constants';
import { useAuthStore } from '@/store/auth.store';
import { usePosStore } from '@/store/pos.store';

export function PosHeader() {
  const session = useAuthStore((s) => s.session);
  const logout = useAuthStore((s) => s.logout);
  const shiftOpen = usePosStore((s) => s.shiftOpen);
  const [now, setNow] = useState(() => new Date());
  const [online, setOnline] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    setOnline(navigator.onLine);
    return () => {
      clearInterval(t);
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  async function toggleFullscreen() {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      await document.exitFullscreen();
      setFullscreen(false);
    }
  }

  const cashier =
    [session?.firstName, session?.lastName].filter(Boolean).join(' ') ||
    session?.username ||
    'Cashier';

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '10px 16px',
        background: 'var(--panel)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 180 }}>
        <strong style={{ fontSize: 18, letterSpacing: 0.3 }}>{STORE_CONFIG.storeName}</strong>
        <span style={{ color: 'var(--muted)', fontSize: 12 }}>
          {STORE_CONFIG.productStoreId} · {STORE_CONFIG.terminalId}
        </span>
      </div>

      <div style={{ flex: 1 }} />

      <div style={{ textAlign: 'right', fontSize: 13, color: 'var(--muted)' }}>
        <div>{now.toLocaleString()}</div>
        <div>
          Shift:{' '}
          <span style={{ color: shiftOpen ? 'var(--ok)' : 'var(--warn)' }}>
            {shiftOpen ? 'Open' : 'Closed'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: online ? 'var(--ok)' : 'var(--danger)' }}>
        {online ? <Wifi size={16} /> : <WifiOff size={16} />}
        <span style={{ fontSize: 12 }}>{online ? 'Online' : 'Offline'}</span>
      </div>

      <div style={{ fontSize: 13 }}>
        <div style={{ color: 'var(--muted)', fontSize: 11 }}>Cashier</div>
        <div>{cashier}</div>
      </div>

      <button
        type="button"
        onClick={() => void toggleFullscreen()}
        title="Fullscreen"
        style={iconBtn}
      >
        {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
      </button>
      <button type="button" onClick={logout} title="Logout" style={iconBtn}>
        <LogOut size={16} />
      </button>
    </header>
  );
}

const iconBtn: React.CSSProperties = {
  background: 'var(--panel-2)',
  border: '1px solid var(--border)',
  color: 'var(--text)',
  borderRadius: 8,
  padding: 8,
};
