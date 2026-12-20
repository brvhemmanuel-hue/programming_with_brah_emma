import { useEffect, useState } from 'react';
import { api, uploadDirect } from '../api.js';
const empty = { title: '', description: '', published: false, thumbnailUrl: '' };
function Pick({ label, kind, accept, onDone }) {
  const [p, setP] = useState(null); const [name, setName] = useState('');
  const go = async (e) => { const f = e.target.files[0]; if (!f) return; setP(0);
    try { const r = await uploadDirect(f, kind, setP); setName(f.name); onDone(r, f); setP(100); } catch (x) { alert(x.message); setP(null); } };
  return <label>{label}<input type="file" accept={accept} onChange={go} />{p !== null && <div className="meter"><div style={{ width: p + '%' }} /></div>}{name && <small>✔ {name}</small>}</label>;
}
function Lessons({ course, reload }) {
  const [l, setL] = useState({ title: '', position: course.lessons.length + 1, isFreePreview: false });
  const add = async () => { if (!l.title) return alert('Lesson title required');
    try { await api(`/admin/courses/${course.id}/lessons`, { method: 'POST', body: l }); } catch (e) { return alert(e.message); } setL({ title: '', position: course.lessons.length + 2, isFreePreview: false }); reload(); };
  return (<div className="sub">
    <ol>{course.lessons.map((x) => <li key={x.id}>{x.title} {x.youtubeId ? '🎬' : '⚠ no video'} {x.isFreePreview && '(free)'}
      <button className="link ok" onClick={async () => { const u = prompt('Paste the YouTube link for this lesson', ''); if (u === null) return;
        try { await api('/admin/lessons/' + x.id, { method: 'PUT', body: { youtubeUrl: u } }); reload(); } catch (e) { alert(e.message); } }}>change link</button>
      <button className="link" onClick={async () => { if (confirm('Delete lesson?')) { await api('/admin/lessons/' + x.id, { method: 'DELETE' }); reload(); } }}>delete</button></li>)}</ol>
    <h4>Add lesson</h4>
    <input placeholder="Lesson title" value={l.title} onChange={(e) => setL({ ...l, title: e.target.value })} />
    <input type="number" min="1" value={l.position} onChange={(e) => setL({ ...l, position: e.target.value })} title="Order" />
    <label className="chk"><input type="checkbox" checked={l.isFreePreview} onChange={(e) => setL({ ...l, isFreePreview: e.target.checked })} /> Free preview</label>
    <input placeholder="YouTube link (unlisted is fine), e.g. https://youtu.be/xxxxxxxxxxx" value={l.youtubeUrl || ''} onChange={(e) => setL({ ...l, youtubeUrl: e.target.value })} />
    <Pick label="PDF / PPT (optional)" kind="file" accept=".pdf,.ppt,.pptx,.doc,.docx" onDone={(r, f) => setL((s) => ({ ...s, resourceUrl: r.url, resourceName: f.name }))} />
    <button className="btn sm" onClick={add}>Save lesson</button></div>);
}
export default function Admin() {
  const [courses, setCourses] = useState([]); const [stats, setStats] = useState(null);
  const [f, setF] = useState(empty); const [open, setOpen] = useState(null);
  const reload = () => { api('/admin/courses').then((d) => setCourses(d.courses)); api('/admin/stats').then(setStats); };
  useEffect(() => { reload(); }, []);
  const create = async (e) => { e.preventDefault(); await api('/admin/courses', { method: 'POST', body: f }); setF(empty); reload(); };
  const toggle = async (c) => { await api('/admin/courses/' + c.id, { method: 'PUT', body: { ...c, published: !c.published } }); reload(); };
  return (<><h1>Admin</h1>
    {stats && <div className="stats"><div className="card"><b>{stats.students}</b>Students</div><div className="card"><b>{stats.courses}</b>Courses</div>
      <div className="card"><b>{stats.enrollments}</b>Enrollments</div></div>}
    <>
      <form className="card form" onSubmit={create}><h3>New course</h3>
        <input required placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <textarea placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <Pick label="Thumbnail" kind="image" accept="image/*" onDone={(r) => setF((s) => ({ ...s, thumbnailUrl: r.url }))} />
        <label className="chk"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Publish now</label>
        <button className="btn">Create course</button></form>
      {courses.map((c) => <div className="card" key={c.id}><div className="foot"><h3>{c.title} <small>{c.published ? '🟢 live' : '⚪ draft'}</small></h3>
        <span><button className="btn sm ghost" onClick={() => toggle(c)}>{c.published ? 'Unpublish' : 'Publish'}</button> <button className="btn sm ghost" onClick={() => setOpen(open === c.id ? null : c.id)}>Lessons ({c.lessons.length})</button>
          <button className="btn sm ghost" onClick={async () => { if (confirm('Delete course and lessons?')) { await api('/admin/courses/' + c.id, { method: 'DELETE' }); reload(); } }}>Delete</button></span></div>
        {open === c.id && <Lessons course={c} reload={reload} />}</div>)}
    </>
  </>);
}
