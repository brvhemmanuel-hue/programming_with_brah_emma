import { Link } from 'react-router-dom';
export default function CourseCard({ c }) {
  return (
    <Link to={`/courses/${c.slug}`} className="card course">
      {c.thumbnailUrl ? <img src={c.thumbnailUrl} alt="" loading="lazy" className="thumb" /> : <div className="thumb ph">💻</div>}
      <h3>{c.title}</h3><p className="mute clamp">{c.description}</p>
      <div className="foot"><b className="price">Free</b><span className="mute">{c._count?.lessons ?? 0} lessons</span></div>
    </Link>);
}
