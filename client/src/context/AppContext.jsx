import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';

// ---------- Auth ----------
const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const value = useMemo(() => ({
    user, ready, refresh, setUser,
    isStaff: !!user && ['staff', 'admin'].includes(user.role),
    isAdmin: user?.role === 'admin',
    async login(login, password) { const { data } = await api.post('/auth/login', { login, password }); setUser(data.user); return data.user; },
    async logout() { await api.post('/auth/logout'); setUser(null); },
  }), [user, ready, refresh]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
export const useAuth = () => useContext(AuthCtx);

// ---------- Public site settings ----------
const SettingsCtx = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  useEffect(() => { api.get('/settings').then(({ data }) => setSettings(data.settings)).catch(() => setSettings(null)); }, []);
  return <SettingsCtx.Provider value={settings}>{children}</SettingsCtx.Provider>;
}
export const useSettings = () => useContext(SettingsCtx);

// ---------- Toasts ----------
const ToastCtx = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);
  const push = useCallback((message, tone = 'ok') => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`pointer-events-auto rounded-full px-5 py-3 text-sm font-semibold shadow-lg ${t.tone === 'error' ? 'bg-red-600 text-white' : 'bg-navy text-white'}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
