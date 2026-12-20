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
    {name && <small>✔ {name} uploaded. Remember to save.</small>}</label>);
}

const ytLink = (id) => (id ? `https://youtu.be/${id}` : '');

function LessonRow({ x, reload }) {
  const [edit, setEdit] = useState(false); const [f, setF] = useState(null); const [n, setN] = useState(0); const [busy, setBusy] = useState(false);
  const start = () => { setF({ title: x.title, position: x.position, youtubeUrl: ytLink(x.youtubeId), resourceUrl: x.resourceUrl || '', resourceName: x.resourceName || '' }); setEdit(true); };
  const save = async () => {
    if (!f.title.trim()) return alert('Lesson title is required');
    setBusy(true);
    try { await api('/admin/lessons/' + x.id, { method: 'PUT', body: f }); setEdit(false); await reload(); } catch (e) { alert(e.message); }
    setBusy(false);
  };
  const del = async () => { if (confirm('Delete this lesson?')) { try { await api('/admin/lessons/' + x.id, { method: 'DELETE' }); await reload(); } catch (e) { alert(e.message); } } };
  if (!edit) return (
    <li>{x.title} {x.youtubeId ? '🎬' : '⚠ no video'} {x.resourceUrl && '📎'}
      <button className="link ok" onClick={start}>edit</button>
      <button className="link" onClick={del}>delete</button></li>);
  return (
    <li><div className="sub editbox">
      <label>Lesson title<input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      <label>Order (1 shows first)<input type="number" min="1" value={f.position} onChange={(e) => setF({ ...f, position: e.target.value })} /></label>
      <label>YouTube link (leave empty for no video)<input value={f.youtubeUrl} onChange={(e) => setF({ ...f, youtubeUrl: e.target.value })} /></label>
      <div>Material: {f.resourceUrl ? <><b>{f.resourceName || 'file attached'}</b> <button type="button" className="link" onClick={() => setF({ ...f, resourceUrl: '', resourceName: '' })}>remove</button></> : <span className="mute">none</span>}</div>
      <Pick key={n} label="Upload or replace material (PDF / PPT / Word)" accept=".pdf,.ppt,.pptx,.doc,.docx"
        onDone={(r, file) => { setF((s) => ({ ...s, resourceUrl: r.url, resourceName: file.name })); setN(n + 1); }} />
      <div><button className="btn sm" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save changes'}</button>{' '}
        <button className="btn sm ghost" onClick={() => setEdit(false)}>Cancel</button></div>
    </div></li>);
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
  return (<div className="sub">
    <ol>{course.lessons.map((x) => <LessonRow key={x.id + ':' + x.title + ':' + x.position} x={x} reload={reload} />)}</ol>
    <h4>Add a lesson</h4>
    <input placeholder="Lesson title" value={l.title} onChange={(e) => setL({ ...l, title: e.target.value })} />
    <input type="number" min="1" value={l.position} onChange={(e) => setL({ ...l, position: e.target.value })} title="Order" />
    <input placeholder="YouTube link (unlisted is fine), e.g. https://youtu.be/xxxxxxxxxxx" value={l.youtubeUrl} onChange={(e) => setL({ ...l, youtubeUrl: e.target.value })} />
    <Pick key={n} label="Material: PDF / PPT / Word (optional)" accept=".pdf,.ppt,.pptx,.doc,.docx"
      onDone={(r, f) => setL((s) => ({ ...s, resourceUrl: r.url, resourceName: f.name }))} />
    <button className="btn sm" disabled={busy} onClick={add}>{busy ? 'Saving…' : 'Save lesson'}</button>
  </div>);
}

function CourseItem({ c, reload }) {
  const [open, setOpen] = useState(false); const [edit, setEdit] = useState(false);
  const [f, setF] = useState(null); const [n, setN] = useState(0); const [busy, setBusy] = useState(false);
  const start = () => { setF({ title: c.title, description: c.description, thumbnailUrl: c.thumbnailUrl || '' }); setEdit(true); };
  const save = async () => {
    if (!f.title.trim()) return alert('Course title is required');
    setBusy(true);
    try { await api('/admin/courses/' + c.id, { method: 'PUT', body: f }); setEdit(false); await reload(); } catch (e) { alert(e.message); }
    setBusy(false);
  };
  const toggle = async () => { try { await api('/admin/courses/' + c.id, { method: 'PUT', body: { published: !c.published } }); await reload(); } catch (e) { alert(e.message); } };
  const del = async () => { if (confirm('Delete this course and all its lessons?')) { try { await api('/admin/courses/' + c.id, { method: 'DELETE' }); await reload(); } catch (e) { alert(e.message); } } };
  return (
    <div className="card">
      <div className="foot"><h3>{c.title} <small>{c.published ? '🟢 live' : '⚪ hidden'}</small></h3>
        <span>
          <button className="btn sm ghost" onClick={edit ? () => setEdit(false) : start}>{edit ? 'Close edit' : 'Edit'}</button>{' '}
          <button className="btn sm ghost" onClick={toggle}>{c.published ? 'Hide' : 'Show'}</button>{' '}
          <button className="btn sm ghost" onClick={() => setOpen(!open)}>Lessons ({c.lessons.length})</button>{' '}
          <button className="btn sm ghost" onClick={del}>Delete</button>
        </span></div>
      {edit && f && (
        <div className="sub editbox">
          <label>Course title<input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label>Description<textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
          {f.thumbnailUrl ? <div><img src={f.thumbnailUrl} alt="" className="thumb" style={{ maxWidth: 240 }} />
            <button type="button" className="link" onClick={() => setF({ ...f, thumbnailUrl: '' })}>remove picture</button></div> : <span className="mute">No thumbnail picture</span>}
          <Pick key={n} label="Upload or replace thumbnail picture" accept="image/*" onDone={(r) => { setF((s) => ({ ...s, thumbnailUrl: r.url })); setN(n + 1); }} />
          <div><button className="btn sm" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save changes'}</button>{' '}
            <button className="btn sm ghost" onClick={() => setEdit(false)}>Cancel</button></div>
        </div>)}
      {open && <Lessons course={c} reload={reload} />}
    </div>);
}

const blankCourse = { title: '', description: '', published: true, thumbnailUrl: '' };
export default function Admin() {
  const [courses, setCourses] = useState([]); const [stats, setStats] = useState(null); const [err, setErr] = useState('');
  const [f, setF] = useState(blankCourse); const [n, setN] = useState(0);
  const reload = async () => {
    try { const [c, s] = await Promise.all([api('/admin/courses'), api('/admin/stats')]); setCourses(c.courses); setStats(s); setErr(''); }
    catch (e) { setErr(e.message); }
  };
  useEffect(() => { reload(); }, []);
  const create = async (e) => {
    e.preventDefault();
    try { await api('/admin/courses', { method: 'POST', body: f }); setF(blankCourse); setN(n + 1); await reload(); } catch (x) { alert(x.message); }
  };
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
    {courses.map((c) => <CourseItem key={c.id} c={c} reload={reload} />)}
  </>);
}
