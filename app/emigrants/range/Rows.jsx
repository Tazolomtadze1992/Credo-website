// Products as plain rows: the name, and its rate or an arrow. The whole row is the link.
import { Arrow } from '../../../components/icons';
import { external } from './range-data.mjs';
import s from './rows.module.css';

export default function Rows({ items, row, className = '' }) {
  return <ul className={`${s.rows} ${className}`}>{items.map((p, i) => <li key={p.id} {...row?.(i)}><a href={p.href} {...external}>
    <span className={s.name}>{p.name ?? p.title}</span>
    {p.number ? <><span className={s.rate}><b>{p.number}</b>{p.after}</span><small>{p.note ?? 'ლარში'}</small></> : <Arrow />}
  </a></li>)}</ul>;
}
