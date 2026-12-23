// Products as plain rows: the name, and its rate or an arrow. The whole row is the link.
import { external } from './range-data.mjs';
import s from './rows.module.css';

// In the box of the + over it (open.module.css): 18 wide and 2 thick, so the two stand on one line
const Arrow = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 10h16M12 4l6 6-6 6" /></svg>;

export default function Rows({ items, row, className = '' }) {
  return <ul className={`${s.rows} ${className}`}>{items.map((p, i) => <li key={p.id} {...row?.(i)}><a href={p.href} {...external}>
    <span className={s.name}>{p.name ?? p.title}</span>
    {p.number ? <><span className={s.rate}><b>{p.number}</b>{p.after}</span><small>{p.note ?? 'ლარში'}</small></> : <Arrow />}
  </a></li>)}</ul>;
}
