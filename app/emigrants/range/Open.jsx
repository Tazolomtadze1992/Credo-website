'use client';

// Look 4: four groups as wide rows with a dashed line between them. A closed row already says what is inside; opened, it has a photo and the products.
// Each row opens and closes by itself: when opening one closed the one above, the title you pressed ran 334px up from under the mouse.
import { useState } from 'react';
import { PHOTOS, sets } from './range-data.mjs';
import Rows from './Rows';
import s from './open.module.css';

// `groups` and `first`, the rows open at the start: under the two big cards (polished/Live.jsx) only the other two groups, closed
export default function Open({ groups = sets, first = [0] }) {
  const [open, setOpen] = useState(first);
  const toggle = i => setOpen(o => o.includes(i) ? o.filter(x => x !== i) : [...o, i]);
  return <div className={s.look}>{groups.map((x, i) => <div key={x.id} className={s.item} data-open={open.includes(i) || undefined}>
    <h3><button type="button" aria-expanded={open.includes(i)} aria-controls={`range-${x.id}`} onClick={() => toggle(i)}>
      <span>{x.title}</span><span className={s.inside}>{x.items.map(p => p.name ?? p.title).join(', ')}</span><i aria-hidden="true" />
    </button></h3>
    <div className={s.body} id={`range-${x.id}`} inert={!open.includes(i)}><div><div className={s.in}>
      <img src={PHOTOS[x.photo].src(1200)} srcSet={[600, 900, 1200].map(w => `${PHOTOS[x.photo].src(w)} ${w}w`).join(', ')} sizes="(max-width:1023px) 94vw, 500px" style={{ objectPosition: PHOTOS[x.photo].at }} alt="" loading="lazy" decoding="async" /><Rows items={x.items} />
    </div></div></div>
  </div>)}</div>;
}
