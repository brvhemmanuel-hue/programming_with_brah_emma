import { useEffect, useState } from 'react';
import { api } from '../api.js';
import CourseCard from '../components/CourseCard.jsx';
export default function Courses() {
  const [courses, setCourses] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { api('/courses').then((d) => setCourses(d.courses)).catch((e) => setErr(e.message)); }, []);
  return (<><h1>Courses</h1>{err && <p className="err">{err}</p>}{!courses && !err && <p>Loading…</p>}
    <div className="grid">{courses?.map((c) => <CourseCard key={c.id} c={c} />)}</div>
    {courses?.length === 0 && <p className="mute">No courses yet.</p>}</>);
}
