'use client';

// Looks 4A and 4B, "Rows that open" polished: the group names are smaller than the section's, a loan or deposit has its calculator
// beside it, and the photo is as high as the products. In 4B the photo follows the product under the pointer.
// The same rows without photos stand under the two cards in 4+5 (Both.jsx), with the products side by side.
import { useState } from 'react';
import { Arrow } from '../../../../components/icons';
import { openCalculator } from '../../sections/calc-events';
import Photos, { loadPhoto } from '../Photos';
import { external, sets } from '../range-data.mjs';
import usePick from '../use-pick';
import s from './groups.module.css';

// The deposits' rates are all in lari, so the group says it once
export const GROUPS = sets.map(x => x.id === 'deposits' ? { ...x, title: 'ანაბრები, ლარში' } : x);
const WIDE = 1200, SIZES = '(max-width:1023px) 94vw, 500px';

export function Product({ p, row }) {
  const name = p.name ?? p.title;
  return <li {...row}>
    <h4 className={s.name}><a href={p.href} {...external}>{name}</a></h4>
    {p.number ? <>
      <button type="button" className={s.calc} onClick={() => openCalculator(p.kind, p)} aria-label={`გამოთვალე: ${name}`}>გამოთვალე</button>
      <p className={s.rate}><span><b>{p.number}</b>{p.after}</span>{p.note && <small>{p.note}</small>}</p>
    </> : <><p className={s.about}>{p.description}</p><Arrow /></>}
  </li>;
}

function Open({ set, follow }) {
  const { shown, row } = usePick();
  const load = () => follow && set.items.forEach(p => loadPhoto(p.photo, WIDE, SIZES));
  return <div className={s.in} onPointerEnter={load} onFocus={load}>
    <Photos id={follow ? set.items[shown].photo : set.photo} wide={WIDE} sizes={SIZES} className={s.photo} />
    <ul className={s.products} data-follow={follow || undefined}>{set.items.map((p, i) => <Product key={p.id} p={p} row={follow ? row(i) : undefined} />)}</ul>
  </div>;
}

export default function Groups({ groups = GROUPS, start = [0], many = false, follow = false, columns = false }) {
  const [open, setOpen] = useState(start);
  const toggle = i => setOpen(o => o.includes(i) ? o.filter(x => x !== i) : many ? [...o, i] : [i]);
  return <div className={s.look} data-columns={columns || undefined}>{groups.map((x, i) => <div key={x.id} className={s.item} data-open={open.includes(i) || undefined}>
    <h3><button type="button" aria-expanded={open.includes(i)} aria-controls={`range-${x.id}`} onClick={() => toggle(i)}>
      <span>{x.title}</span><span className={s.inside}>{x.items.map(p => p.name ?? p.title).join(', ')}</span><i aria-hidden="true" />
    </button></h3>
    <div className={s.body} id={`range-${x.id}`} inert={!open.includes(i)}><div>
      {columns ? <ul className={s.columns} style={{ '--n': x.items.length }}>{x.items.map(p => <Product key={p.id} p={p} />)}</ul> : <Open set={x} follow={follow} />}
    </div></div>
  </div>)}</div>;
}
// 4A: loans and deposits stand open from the start, so no rate hides behind a click; each row opens and closes by itself
export const Rows = () => <Groups start={[0, 1]} many />;
export const Follow = () => <Groups follow />;
