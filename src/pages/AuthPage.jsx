import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
export default function AuthPage({ mode }) {
  const { login, register } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const reg = mode === 'register';
  const submit = async (e) => { e.preventDefault(); setBusy(true); setErr('');
    try { await (reg ? register(f) : login(f)); nav('/dashboard'); } catch (x) { setErr(x.message); setBusy(false); } };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (<form className="card authbox" onSubmit={submit}>
    <img src="/icons/icon-192.png" alt="" className="logo" /><h1>{reg ? 'Create your account' : 'Welcome back'}</h1>
    {reg && <label>Full name<input required value={f.name} onChange={set('name')} autoComplete="name" /></label>}
    <label>Email<input required type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
    <label>Password<input required type="password" minLength={reg ? 8 : 1} value={f.password} onChange={set('password')} autoComplete={reg ? 'new-password' : 'current-password'} /></label>
    {err && <p className="err">{err}</p>}
    <button className="btn" disabled={busy}>{busy ? 'Please wait…' : reg ? 'Sign up' : 'Log in'}</button>
    <p className="mute">{reg ? <>Have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Create account</Link></>}</p>
  </form>);
}
