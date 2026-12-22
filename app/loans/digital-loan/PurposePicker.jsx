'use client';

// What the money is for, after "Photo picker" in recreating-things: small photos pick what the big one shows, and the ones behind it
// are the others, waiting in a queue. Picking one moves the whole pile, so you see where the photo came from.
//   forward   the front photo leaves towards you (6% bigger, to the right, gone in 0.2s) and the pile steps up behind it in 0.75s
//   back      the same the other way round: the photo arrives from in front of the pile
//   words     the old ones are gone at once and the new ones fade in, so two texts are never read on top of each other
// On a phone the pile looks out from under the photo, not from its left. With reduced motion everything changes in place.
// Fast clicks: a photo that has to pass the front or the back gets a new key, so its old copy leaves while a new one takes its place.
import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from '../../emigrants/steps/shared';
import { purposeTitle, purposes } from './digital-data.mjs';
import { Marks, photoProps } from './parts';
import s from './purpose-picker.module.css';

const N = purposes.length;
// Depth 0 is in front, the last one is just behind the pile. The steps get smaller towards the back, and that reads as depth.
// In % of the photo's own size.
const SCALE = [1, 0.947, 0.885, 0.819, 0.75], LEFT = [0, -5.7, -10.6, -14.7, -17], DOWN = [0, 5.2, 10.2, 14.8, 18];
const SETTLE = { duration: 0.75, ease: [0.22, 1, 0.36, 1] }, NOW = { duration: 0 };

const pose = (d, wide) => ({ x: wide ? `${LEFT[d]}%` : '0%', y: wide ? '0%' : `${DOWN[d]}%`, scale: SCALE[d] });
const inFront = wide => ({ x: wide ? '5.7%' : '0%', y: wide ? '0%' : '-5.2%', scale: 1.06 });
const variants = (depth, index) => ({
  enter: ({ dir, wide, still }) => ({ ...(still ? pose(depth, wide) : dir > 0 ? pose(N, wide) : inFront(wide)), opacity: 0, zIndex: 10 - depth }),
  rest: ({ wide, still }) => ({ ...pose(depth, wide), opacity: 1, zIndex: 10 - depth, transition: { ...(still ? NOW : SETTLE), opacity: { duration: 0.28, ease: 'easeOut' }, zIndex: NOW } }),
  exit: ({ dir, wide, still }) => ({
    ...(still ? {} : dir > 0 ? inFront(wide) : pose(N, wide)), opacity: 0, zIndex: dir > 0 ? 30 - index : 0,
    transition: { ...SETTLE, opacity: { duration: 0.2, ease: 'easeOut' }, zIndex: NOW },
  }),
});

export default function PurposePicker() {
  const id = useId(), still = useReducedMotion(), panel = useRef(null), tabs = useRef(null);
  const [wide, setWide] = useState(true);
  // `copy` counts how often each photo has passed the front or the back
  const [{ active, dir, copy }, setPick] = useState({ active: 0, dir: 1, copy: purposes.map(() => 0) });
  useEffect(() => {
    const seen = new ResizeObserver(([e]) => setWide(e.contentRect.width >= 640));
    seen.observe(panel.current);
    return () => seen.disconnect();
  }, []);
  const pick = to => setPick(now => {
    if (to === now.active) return now;
    const lo = Math.min(to, now.active), hi = Math.max(to, now.active);
    return { active: to, dir: Math.sign(to - now.active), copy: now.copy.map((c, i) => (i >= lo && i < hi ? c + 1 : c)) };
  });
  const onKeyDown = e => {
    const to = { ArrowRight: (active + 1) % N, ArrowLeft: (active + N - 1) % N, Home: 0, End: N - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
    tabs.current.children[to].focus({ preventScroll: true });
  };
  const how = { dir, wide, still };
  return <div>
    <div className={s.frame}>
      <div ref={panel} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${active}`} className={s.panel}>
        <div className={s.words}>{purposes.map((x, i) => <div key={x.name} data-on={i === active || undefined}><h3>{x.name}</h3><p>{x.text}</p></div>)}</div>
        <div className={s.pile}><AnimatePresence initial={false} custom={how}>
          {purposes.map((x, i) => <motion.img key={`${i}-${copy[i]}`} {...photoProps(x.photo, 1000)} sizes="(max-width:860px) 90vw, 600px" className={s.photo} draggable={false}
            loading={copy[i] ? 'eager' : 'lazy'} decoding={copy[i] ? 'sync' : 'async'} custom={how} variants={variants((i - active + N) % N, i)} initial="enter" animate="rest" exit="exit" />)}
        </AnimatePresence></div>
      </div>
      <Marks />
    </div>
    <div ref={tabs} role="tablist" aria-label={purposeTitle} onKeyDown={onKeyDown} className={s.tabs}>{purposes.map((x, i) => <button key={x.name} id={`${id}-${i}`} type="button" role="tab"
      aria-selected={i === active} aria-controls={`${id}-panel`} tabIndex={i === active ? 0 : -1} onClick={() => pick(i)} className={s.tab}>
      <span className={s.thumb}><img {...photoProps(x.photo, 160)} sizes="64px" loading="lazy" decoding="async" draggable={false} /></span><span className={s.name}>{x.name}</span>
    </button>)}</div>
  </div>;
}
