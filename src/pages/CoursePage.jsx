import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
export default function CoursePage() {
  const { slug } = useParams(); const nav = useNavigate(); const { user } = useAuth();
  const [d, setD] = useState(null); const [play, setPlay] = useState(null); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const wake = useRef(null);
  const load = () => api('/courses/' + slug).then(setD).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, [slug, user?.id]);
  const open = async (l) => {
    setMsg('');
    try { setPlay({ id: l.id, ...(await api(`/lessons/${l.id}/play`)) }); keepAwake(); } catch (e) { setMsg(e.message); }
  };
  const enroll = async () => {
    if (!user) return nav('/login');
    setBusy(true);
    try { await api(`/courses/${d.course.id}/enroll`, { method: 'POST' }); await load(); }
    catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  const mark = async (id, completed) => { await api('/progress', { method: 'POST', body: { lessonId: id, completed } }); load(); };
  // keep the screen awake while a lesson is open
  const keepAwake = async () => { try { wake.current = await navigator.wakeLock?.request('screen'); } catch {} };
  useEffect(() => () => { wake.current?.release?.(); }, []);
  if (!d) return <p>{msg || 'Loading…'}</p>;
  const { course, enrolled, completed } = d;
  return (<>
    <h1>{course.title}</h1><p className="mute">{course.description}</p>
    {!enrolled && <button className="btn" disabled={busy} onClick={enroll}>{busy ? 'Please wait…' : 'Enroll for free'}</button>}
    {msg && <p className="err">{msg}</p>}
    <div className="learn">
      <div className="player">
        {play?.youtubeId ? <iframe key={play.id} className="yt" src={`https://www.youtube-nocookie.com/embed/${play.youtubeId}?rel=0&playsinline=1`} title={play.title}
          allow="fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope" allowFullScreen />
          : <div className="video-ph">{play ? 'No video for this lesson.' : 'Pick a lesson to start'}</div>}
        {play && enrolled && <button className="btn sm" onClick={() => mark(play.id, !completed.includes(play.id))}>{completed.includes(play.id) ? '✅ Completed (tap to undo)' : 'Mark as complete'}</button>}
        {play?.resourceUrl && <a className="btn o sm" href={play.resourceUrl} target="_blank" rel="noopener">⬇ {play.resourceName || 'Lesson file'}</a>}
      </div>
      <ol className="lessons">{course.lessons.map((l) => {
        const ok = enrolled || l.isFreePreview;
        return <li key={l.id} className={play?.id === l.id ? 'on' : ''}>
          <button disabled={!ok} onClick={() => open(l)}>{completed.includes(l.id) ? '✅' : ok ? '▶' : '🔒'} {l.title}{l.isFreePreview && !enrolled && <em> · free</em>}</button></li>; })}</ol>
    </div></>);
}
