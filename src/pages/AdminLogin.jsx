import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
export default function AdminLogin() {
  const { user, login, logout } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (user?.role === 'ADMIN') nav('/admin', { replace: true }); }, [user, nav]);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const u = await login(f);
      if (u.role !== 'ADMIN') { await logout(); throw new Error('This account is not an admin'); }
      nav('/admin');
    } catch (x) { setErr(x.message); setBusy(false); }
  };
  return (
    <form className="card authbox" onSubmit={submit}>
      <img src="/icons/icon-192.png" alt="" className="logo" /><h1>Admin login</h1>
      <label>Email<input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="username" /></label>
      <label>Password<input required type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" /></label>
      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Please wait…' : 'Log in'}</button>
    </form>
  );
}
