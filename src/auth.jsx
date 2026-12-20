import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
// Only the admin logs in. Visitors browse without an account.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still checking
  useEffect(() => { api('/auth/me').then((d) => setUser(d.user)).catch(() => setUser(null)); }, []);
  const login = async (body) => { const u = (await api('/auth/login', { method: 'POST', body })).user; setUser(u); return u; };
  const logout = async () => { try { await api('/auth/logout', { method: 'POST' }); } catch {} setUser(null); };
  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}
