import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import InstallBanner from '../components/InstallBanner.jsx';
export default function Dashboard({ view }) {
  const { user, logout } = useAuth(); const [courses, setCourses] = useState(null);
  useEffect(() => { api('/me/dashboard').then((d) => setCourses(d.courses)).catch(() => setCourses([])); }, []);
  if (view === 'profile') return (<div className="card"><h1>Profile</h1><p><b>{user.name}</b><br />{user.email}</p>
    {user.role === 'ADMIN' && <p><Link to="/admin">Open admin page</Link></p>}<button className="btn ghost" onClick={logout}>Log out</button></div>);
  return (<>
    <h1>{view === 'progress' ? 'Your progress' : `Hello, ${user.name.split(' ')[0]} 👋`}</h1>
    {view === 'home' && <InstallBanner />}
    {!courses ? <p>Loading…</p> : courses.length === 0 ? <p className="mute">You haven't enrolled yet. <Link to="/courses">Browse courses</Link></p> :
      <div className="grid">{courses.map((c) => { const pct = c.total ? Math.round((c.completed / c.total) * 100) : 0;
        return <Link key={c.id} to={`/courses/${c.slug}`} className="card"><h3>{c.title}</h3>
          <div className="lab"><span>{c.completed}/{c.total} lessons</span><b>{pct}%</b></div><div className="meter"><div style={{ width: pct + '%' }} /></div></Link>; })}</div>}
  </>);
}
