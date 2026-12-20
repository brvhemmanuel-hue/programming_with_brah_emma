import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api.js';
export default function CoursePage() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null); const [err, setErr] = useState(''); const [cur, setCur] = useState(null);
  const wake = useRef(null);
  useEffect(() => {
    let live = true; setCourse(null); setErr(''); setCur(null);
    api('/courses/' + encodeURIComponent(slug)).then((d) => {
      if (!live) return;
      setCourse(d.course); setCur(d.course.lessons.find((l) => l.youtubeId) || d.course.lessons[0] || null);
    }).catch((e) => live && setErr(e.message));
    return () => { live = false; };
  }, [slug]);
  // keep the screen awake while a lesson is open (where supported)
  const keepAwake = async () => { try { if (!wake.current) wake.current = await navigator.wakeLock?.request('screen'); } catch {} };
  useEffect(() => () => { try { wake.current?.release?.(); } catch {} }, []);
  const pick = (l) => { setCur(l); keepAwake(); };
  if (err) return <><p className="err">{err}</p><Link to="/courses">← All course tutorials</Link></>;
  if (!course) return <p>Loading…</p>;
  const files = course.lessons.filter((l) => l.resourceUrl);
  return (<>
    <Link to="/courses" className="mute">← All course tutorials</Link>
    <h1>{course.title}</h1><p className="mute">{course.description}</p>
    {course.lessons.length === 0 ? <p className="mute">Video tutorials are coming soon.</p> :
    <div className="learn">
      <div className="player">
        {cur?.youtubeId
          ? <iframe key={cur.id} className="yt" src={`https://www.youtube-nocookie.com/embed/${cur.youtubeId}?rel=0&playsinline=1`} title={cur.title}
              allow="fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope" allowFullScreen />
          : <div className="video-ph">{cur ? 'No video for this lesson.' : 'Pick a lesson'}</div>}
        {cur && <h3>{cur.title}</h3>}
        {cur?.resourceUrl && <a className="btn o sm" href={cur.resourceUrl} target="_blank" rel="noopener noreferrer">⬇ {cur.resourceName || 'Download material'}</a>}
      </div>
      <div>
        <ol className="lessons">{course.lessons.map((l) => (
          <li key={l.id} className={cur?.id === l.id ? 'on' : ''}>
            <button onClick={() => pick(l)}>{l.youtubeId ? '▶' : '📄'} {l.title}{l.resourceUrl && ' 📎'}</button></li>))}</ol>
        {files.length > 0 && <div className="card"><h3>Course materials</h3>
          {files.map((l) => <p key={l.id}><a href={l.resourceUrl} target="_blank" rel="noopener noreferrer">⬇ {l.resourceName || l.title}</a></p>)}</div>}
      </div>
    </div>}
  </>);
}
