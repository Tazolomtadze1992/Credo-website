'use client';

// Look 4: four groups as wide rows with a dashed line between them. A closed row already says what is inside; opened, it has a photo and the products.
import { useState } from 'react';
import { PHOTOS, sets } from './range-data.mjs';
import Rows from './Rows';
import s from './open.module.css';

export default function Open() {
  const [open, setOpen] = useState(0);
  return <div className={s.look}>{sets.map((x, i) => <div key={x.id} className={s.item} data-open={i === open || undefined}>
    <h3><button type="button" aria-expanded={i === open} aria-controls={`range-${x.id}`} onClick={() => setOpen(i === open ? -1 : i)}>
      <span>{x.title}</span><span className={s.inside}>{x.items.map(p => p.name ?? p.title).join(', ')}</span><i aria-hidden="true" />
    </button></h3>
    <div className={s.body} id={`range-${x.id}`} inert={i !== open}><div><div className={s.in}>
      <img src={PHOTOS[x.photo].src(1200)} style={{ objectPosition: PHOTOS[x.photo].at }} alt="" loading="lazy" decoding="async" /><Rows items={x.items} />
    </div></div></div>
  </div>)}</div>;
}
