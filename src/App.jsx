import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, NavLink, Link, useLocation } from 'react-router-dom';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useAuth } from './auth.jsx';
import InstallBanner from './components/InstallBanner.jsx';
import Home from './pages/Home.jsx';
import Courses from './pages/Courses.jsx';
import CoursePage from './pages/CoursePage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Admin from './pages/Admin.jsx';

function Guard({ children, admin }) {
  const { user } = useAuth();
  if (user === undefined) return <p className="center">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return children;
}
export default function App() {
  const { user, logout } = useAuth();
  const loc = useLocation();
  const [online, setOnline] = useState(navigator.onLine);
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    addEventListener('online', on); addEventListener('offline', off);
    return () => { removeEventListener('online', on); removeEventListener('offline', off); };
  }, []);
  useEffect(() => window.scrollTo(0, 0), [loc.pathname]);
  return (
    <>
      <header className="top"><div className="wrap bar">
        <Link to="/" className="brand"><img src="/icons/icon-192.png" alt="" /><span>Programming with Brah Emma</span></Link>
        <nav className="links">
          <NavLink to="/courses">Courses</NavLink>
          {user && <NavLink to="/dashboard">My learning</NavLink>}
          {user?.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <InstallBanner compact />
        {user ? <button className="btn ghost" onClick={logout}>Log out</button> : <Link className="btn" to="/login">Log in</Link>}
      </div></header>
      {!online && <div className="banner warn">You're offline. Videos need an internet connection.</div>}
      {needRefresh && <div className="toast">New version available <button onClick={() => updateServiceWorker(true)}>Refresh</button></div>}
      <main className="wrap page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/dashboard" element={<Guard><Dashboard view="home" /></Guard>} />
          <Route path="/progress" element={<Guard><Dashboard view="progress" /></Guard>} />
          <Route path="/profile" element={<Guard><Dashboard view="profile" /></Guard>} />
          <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
          <Route path="*" element={<p className="center">Page not found.</p>} />
        </Routes>
      </main>
      {user && <nav className="bottom">
        <NavLink to="/dashboard">🏠<span>Home</span></NavLink><NavLink to="/courses">📚<span>Courses</span></NavLink>
        <NavLink to="/progress">📈<span>Progress</span></NavLink><NavLink to="/profile">👤<span>Profile</span></NavLink>
      </nav>}
    </>
  );
}
