'use client';

// Loans and deposits, the photo design: one big picture and five rows, one of them always picked. The picture shows what
// its money is for. Pointing at a row picks it, so does reaching it with the keyboard; on touch the first tap picks and the
// next one follows the link. The picture and the whole picked row lead to the product's page: beside the picture the row
// ends in an arrow, and on phones it says "გაიგე მეტი".
// Beside the picture the rows are equal and still: only the blue card slides, with the calculator button riding in it, so
// names never move under the pointer. In one column (phones) the picked row opens to show both actions.
import { useRef, useState } from 'react';
import { products as all } from './loans-data.mjs';
import ProductIcon from '../products/ProductIcon';
import { openCalculator } from './calc-events';
import p from './loans.module.css';

const products = all.filter(o => o.photo);

// Milliseconds: how long the mouse rests before the picture changes, and the longest it waits for a mouse that keeps moving
const REST = 100, PATIENCE = 400;
const SIZES = '(max-width:1023px) 94vw, 650px';
const src = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
const srcSet = id => `${src(id, 800)} 800w, ${src(id, 1500)} 1500w`;
const Chevron = () => <svg className={p.chevron} width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>;

// A picture, ready to show. A failed one resolves too: the row must not wait for it.
const ready = {};
function load(at) {
  if (ready[at]) return ready[at];
  const img = new Image();
  img.sizes = SIZES;
  img.srcset = srcSet(products[at].photo);
  return ready[at] = img.decode().catch(() => {});
}

export default function LoansPhoto() {
  const [open, setOpen] = useState(0);
  // Picked with the keyboard: the card jumps, since someone pressing Tab should never wait for it
  const [keys, setKeys] = useState(false);
  // Pictures on top of each other, newest last. The old one stays solid underneath while the new one fades in over it.
  const [layers, setLayers] = useState([{ at: 0, on: true }]);
  const wanted = useRef(0), wait = useRef(0), rest = useRef(null), wasOpen = useRef(true);

  // The row answers at once. The picture waits for the mouse to rest, so a sweep down the rows changes it once.
  function show(at, { mouse, keys = false } = {}) {
    if (at === wanted.current) return;
    wanted.current = at;
    setOpen(at);
    setKeys(keys);
    clearTimeout(wait.current);
    rest.current = mouse ? { y: mouse.clientY, since: performance.now() } : null;
    if (mouse) wait.current = setTimeout(() => picture(at), REST); else picture(at);
  }
  // Still moving: the wait starts over, but a mouse that stays on one row gets its picture anyway
  function moving(e) {
    const r = rest.current;
    if (!r || Math.abs(e.clientY - r.y) < 8 || performance.now() - r.since > PATIENCE) return;
    r.y = e.clientY;
    clearTimeout(wait.current);
    wait.current = setTimeout(() => picture(wanted.current), REST);
  }
  function picture(at) {
    rest.current = null;
    load(at).then(() => {
      if (wanted.current !== at) return;
      // Going back to a picture that is still there: the ones over it fade out again, from wherever they got to
      setLayers(l => l.some(x => x.at === at)
        ? l.map((x, i) => i < l.findIndex(y => y.at === at) ? x : { ...x, on: x.at === at })
        : [...l, { at, on: true, fresh: true }]);
    });
  }
  // Faded in: nothing under it shows any more. Faded out: it can go.
  const settle = at => setLayers(l => {
    const i = l.findIndex(x => x.at === at);
    return i < 0 ? l : l[i].on ? l.slice(i) : l.filter(x => x.at !== at);
  });
  const loadAll = () => products.forEach((_, at) => load(at));

  return <div className={p.loans} data-keys={keys || undefined} onPointerEnter={loadAll} onFocus={loadAll}>
    <a className={p.picture} href={products[open].href} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
      {layers.map(({ at, on, fresh }) => <span key={at} className={p.layer} data-fresh={fresh} data-off={!on || undefined} onTransitionEnd={e => { if (e.target === e.currentTarget) settle(at); }}>
        <img src={src(products[at].photo, 1500)} srcSet={srcSet(products[at].photo)} sizes={SIZES} style={{ objectPosition: products[at].at }} alt="" loading={fresh ? 'eager' : 'lazy'} decoding="async" />
      </span>)}
    </a>
    <ul className={p.rows} style={{ '--at': open }} onPointerMove={moving}>
      {products.map((o, i) => <li key={o.id} id={o.id === 'term' ? 'deposits' : undefined} data-open={i === open || undefined} style={{ '--i': i }}
        onPointerEnter={e => { if (e.pointerType === 'mouse') show(i, { mouse: e }); }}
        onPointerDown={() => { wasOpen.current = i === wanted.current; }}
        onFocus={e => { if (e.target.matches(':focus-visible')) show(i, { keys: true }); }}>
        <div className={p.head}>
          {/* detail 0: pressed from the keyboard or by a screen reader, which opens the page straight away */}
          <h3><a href={o.href} target="_blank" rel="noreferrer" onClick={e => { if (e.detail && !wasOpen.current) { e.preventDefault(); show(i); } }}>{o.name}</a></h3>
          {o.rate && <span>{o.rate}</span>}
          <ProductIcon kind="arrow" size={20} className={p.arrow} />
          <Chevron />
        </div>
        <div className={p.actions}>
          <span className={p.more} aria-hidden="true">გაიგე მეტი</span>
          <button type="button" onClick={() => openCalculator(o.kind, o)} aria-label={`გამოთვალე: ${o.name}`}>გამოთვალე</button>
        </div>
      </li>)}
    </ul>
  </div>;
}
