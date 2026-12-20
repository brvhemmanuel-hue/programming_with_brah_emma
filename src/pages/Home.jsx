import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import CourseCard from '../components/CourseCard.jsx';
export default function Home() {
  const [courses, setCourses] = useState([]);
  useEffect(() => { api('/courses').then((d) => setCourses(d.courses.slice(0, 4))).catch(() => {}); }, []);
  const rows = (a) => a.map(([n, t]) => <div className="row" key={n}><i>{n}</i>{t}</div>);
  return (<>
    <section className="hero">
      <div><span className="tag">Learn programming the clear way</span>
        <h1>Learn to code with <span>Brah Emma</span></h1>
        <p>Step-by-step video courses, practice and quick references from an IT educator and software engineer.</p>
        <div className="cta"><Link className="btn" to="/courses">Browse course tutorials</Link><a className="btn o" href="#featured">Featured tutorials</a></div></div>
      <div className="me"><img src="/icons/me.jpg" alt="Brah Emma" /><b>Brah Emma</b><small>IT Educator &amp; Software Engineer</small></div>
    </section>
    <section className="cards3">
      <div className="card"><h2>Structured Courses</h2><p className="mute">Learn step by step with curated paths.</p>
        {rows([['01', 'Fundamentals'], ['02', 'Core Concepts'], ['03', 'Advanced Topics'], ['04', 'Real Projects']])}</div>
      <div className="card"><h2>Practice &amp; Build</h2><p className="mute">Sharpen skills with real challenges.</p>
        {rows([['▶', 'Watch video lessons'], ['📎', 'Download materials'], ['📱', 'Learn on any phone']])}</div>
      <div className="card"><h2>Quick References</h2><p className="mute">Find answers fast.</p>
        {rows([['#', 'Syntax guides'], ['▤', 'Cheatsheets'], ['✔', 'Best practices'], ['▦', 'Common patterns']])}</div>
    </section>
    <h2 id="featured">Featured course tutorials</h2>
    <div className="grid">{courses.length ? courses.map((c) => <CourseCard key={c.id} c={c} />) : <p className="mute">Course tutorials will appear here soon.</p>}</div>
  </>);
}
