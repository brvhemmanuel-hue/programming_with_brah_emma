import { useEffect, useState } from 'react';
import { api, uploadDirect } from '../api.js';

// File picker that uploads straight to Vercel Blob (with progress)
function Pick({ label, accept, onDone }) {
  const [p, setP] = useState(null); const [name, setName] = useState('');
  const go = async (e) => {
    const f = e.target.files[0]; if (!f) return; setP(0); setName('');
    try { const r = await uploadDirect(f, 'file', setP); setName(f.name); setP(100); onDone(r, f); }
    catch (x) { alert(x.message || 'Upload failed'); setP(null); }
  };
  return (<label>{label}<input type="file" accept={accept} onChange={go} />
    {p !== null && p < 100 && <div className="meter"><div style={{ width: p + '%' }} /></div>}
    {name && <small>✔ {name} uploaded</small>}</label>);
}

function Lessons({ course, reload }) {
  const blank = { title: '', position: course.lessons.length + 1, youtubeUrl: '', resourceUrl: '', resourceName: '' };
  const [l, setL] = useState(blank); const [n, setN] = useState(0); const [busy, setBusy] = useState(false);
  const add = async () => {
    if (!l.title.trim()) return alert('Lesson title is required');
    setBusy(true);
    try {
      await api(`/admin/courses/${course.id}/lessons`, { method: 'POST', body: l });
      setL({ ...blank, position: course.lessons.length + 2 }); setN(n + 1); await reload();
    } catch (e) { alert(e.message); }
    setBusy(false);
  };
  const changeLink = async (x) => {
    const u = prompt('Paste the YouTube link for this lesson', ''); if (u === null) return;
    try { await api('/admin/lessons/' + x.id, { method: 'PUT', body: { youtubeUrl: u } }); await reload(); } catch (e) { alert(e.message); }
  };
  const del = async (x) => { if (confirm('Delete this lesson?')) { await api('/admin/lessons/' + x.id, { method: 'DELETE' }); await reload(); } };
  return (<div className="sub">
    <ol>{course.lessons.map((x) => (
      <li key={x.id}>{x.title} {x.youtubeId ? '🎬' : '⚠ no video'} {x.resourceUrl && '📎'}
        <button className="link ok" onClick={() => changeLink(x)}>change link</button>
        <button className="link" onClick={() => del(x)}>delete</button></li>))}</ol>
    <h4>Add a lesson</h4>
    <input placeholder="Lesson title" value={l.title} onChange={(e) => setL({ ...l, title: e.target.value })} />
    <input type="number" min="1" value={l.position} onChange={(e) => setL({ ...l, position: e.target.value })} title="Order" />
    <input placeholder="YouTube link (unlisted is fine), e.g. https://youtu.be/xxxxxxxxxxx" value={l.youtubeUrl} onChange={(e) => setL({ ...l, youtubeUrl: e.target.value })} />
    <Pick key={n} label="Material: PDF / PPT / Word (optional)" accept=".pdf,.ppt,.pptx,.doc,.docx"
      onDone={(r, f) => setL((s) => ({ ...s, resourceUrl: r.url, resourceName: f.name }))} />
    <button className="btn sm" disabled={busy} onClick={add}>{busy ? 'Saving…' : 'Save lesson'}</button>
  </div>);
}

const blankCourse = { title: '', description: '', published: true, thumbnailUrl: '' };
export default function Admin() {
  const [courses, setCourses] = useState([]); const [stats, setStats] = useState(null); const [err, setErr] = useState('');
  const [f, setF] = useState(blankCourse); const [open, setOpen] = useState(null); const [n, setN] = useState(0);
  const reload = async () => {
    try { const [c, s] = await Promise.all([api('/admin/courses'), api('/admin/stats')]); setCourses(c.courses); setStats(s); setErr(''); }
    catch (e) { setErr(e.message); }
  };
  useEffect(() => { reload(); }, []);
  const create = async (e) => {
    e.preventDefault();
    try { await api('/admin/courses', { method: 'POST', body: f }); setF(blankCourse); setN(n + 1); await reload(); } catch (x) { alert(x.message); }
  };
  const toggle = async (c) => {
    try { await api('/admin/courses/' + c.id, { method: 'PUT', body: { title: c.title, description: c.description, thumbnailUrl: c.thumbnailUrl, published: !c.published } }); await reload(); }
    catch (x) { alert(x.message); }
  };
  const del = async (c) => { if (confirm('Delete this course and all its lessons?')) { await api('/admin/courses/' + c.id, { method: 'DELETE' }); await reload(); } };
  return (<>
    <h1>Manage content</h1>
    {err && <p className="err">{err}</p>}
    {stats && <div className="stats"><div className="card"><b>{stats.courses}</b>Courses</div><div className="card"><b>{stats.lessons}</b>Lessons</div></div>}
    <form className="card form" onSubmit={create}>
      <h3>New course</h3>
      <input required placeholder="Course title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
      <textarea placeholder="Short description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
      <Pick key={n} label="Thumbnail picture (optional)" accept="image/*" onDone={(r) => setF((s) => ({ ...s, thumbnailUrl: r.url }))} />
      <label className="chk"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Show on the website now</label>
      <button className="btn">Create course</button>
    </form>
    <h2>Your courses</h2>
    {courses.length === 0 && <p className="mute">No courses yet. Create your first one above.</p>}
    {courses.map((c) => (
      <div className="card" key={c.id}>
        <div className="foot"><h3>{c.title} <small>{c.published ? '🟢 live' : '⚪ hidden'}</small></h3>
          <span>
            <button className="btn sm ghost" onClick={() => toggle(c)}>{c.published ? 'Hide' : 'Show'}</button>{' '}
            <button className="btn sm ghost" onClick={() => setOpen(open === c.id ? null : c.id)}>Lessons ({c.lessons.length})</button>{' '}
            <button className="btn sm ghost" onClick={() => del(c)}>Delete</button>
          </span></div>
        {open === c.id && <Lessons course={c} reload={reload} />}
      </div>))}
  </>);
}
