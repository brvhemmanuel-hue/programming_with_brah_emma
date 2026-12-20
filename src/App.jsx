import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useAuth } from './auth.jsx';
import InstallBanner from './components/InstallBanner.jsx';
import Home from './pages/Home.jsx';
import Courses from './pages/Courses.jsx';
import CoursePage from './pages/CoursePage.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import Admin from './pages/Admin.jsx';

function Guard({ children }) {
  const { user } = useAuth();
  if (user === undefined) return <p className="center">Loading…</p>;
  if (!user || user.role !== 'ADMIN') return <Navigate to="/admin/login" replace />;
  return children;
}

// Separate admin area with its own header
function AdminArea() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <>
      <header className="top"><div className="wrap bar">
        <span className="brand"><img src="/icons/icon-192.png" alt="" /><span>Admin panel</span></span>
        {user?.role === 'ADMIN' && <span className="links"><Link to="/" target="_blank">View website ↗</Link></span>}
        {user?.role === 'ADMIN' && <button className="btn ghost sm" onClick={async () => { await logout(); nav('/admin/login'); }}>Log out</button>}
      </div></header>
      <main className="wrap page">
        <Routes>
          <Route path="login" element={<AdminLogin />} />
          <Route index element={<Guard><Admin /></Guard>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </>
  );
}

// What visitors see: no login needed
function PublicArea() {
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <>
      <header className="top"><div className="wrap bar">
        <Link to="/" className="brand"><img src="/icons/icon-192.png" alt="" /><span>Programming with Brah Emma</span></Link>
        <nav className="links"><NavLink to="/courses">Tutorials</NavLink></nav>
        <InstallBanner compact />
      </div></header>
      <main className="wrap page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="*" element={<p className="center">Page not found. <Link to="/">Go home</Link></p>} />
        </Routes>
      </main>
      <footer className="sitefoot">© 2026 Programming with Brah Emma · <Link to="/admin">Admin</Link></footer>
      <nav className="bottom">
        <NavLink to="/" end>🏠<span>Home</span></NavLink>
        <NavLink to="/courses">📚<span>Tutorials</span></NavLink>
      </nav>
    </>
  );
}

export default function App() {
  const [online, setOnline] = useState(navigator.onLine);
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    addEventListener('online', on); addEventListener('offline', off);
    return () => { removeEventListener('online', on); removeEventListener('offline', off); };
  }, []);
  return (
    <>
      {!online && <div className="banner warn">You're offline. Videos need an internet connection.</div>}
      {needRefresh && <div className="toast">New version available <button onClick={() => updateServiceWorker(true)}>Refresh</button></div>}
      <Routes>
        <Route path="/admin/*" element={<AdminArea />} />
        <Route path="*" element={<PublicArea />} />
      </Routes>
    </>
  );
}
