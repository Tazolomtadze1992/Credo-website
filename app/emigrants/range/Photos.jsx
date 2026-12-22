'use client';

// One photo out of many, in one frame. When `id` changes, the new one comes in over the old one, which stays solid underneath.
// `look`: 'fade' over 400ms, 'wipe' from the bottom up (`delay` for a group of frames), 'cut' at once, where the frame itself moves.
// All of it is transitions: going back midway runs the photo on top back from where it is.
import { useEffect, useRef, useState } from 'react';
import { PHOTOS } from './range-data.mjs';
import s from './photos.module.css';

const srcSet = (id, wide) => `${PHOTOS[id].src(wide / 2)} ${wide / 2}w, ${PHOTOS[id].src(wide)} ${wide}w`;

// Ready to show. A failed one resolves too, so the frame never waits for it.
const ready = new Map();
export function loadPhoto(id, wide, sizes) {
  const key = `${id} ${wide}`;
  if (!ready.has(key)) {
    const img = new Image();
    img.sizes = sizes;
    img.srcset = srcSet(id, wide);
    ready.set(key, img.decode().catch(() => {}));
  }
  return ready.get(key);
}

export default function Photos({ id, look = 'fade', delay = 0, wide = 1400, sizes = '(max-width:1023px) 94vw, 500px', className = '' }) {
  const [layers, setLayers] = useState([{ id, on: true }]);
  const wanted = useRef(id);
  useEffect(() => {
    if (wanted.current === id) return;
    wanted.current = id;
    loadPhoto(id, wide, sizes).then(() => {
      if (wanted.current !== id) return;
      setLayers(l => {
        if (look === 'cut') return [{ id, on: true }];
        const at = l.findIndex(x => x.id === id);
        return at < 0 ? [...l, { id, on: true, fresh: true }] : l.map((x, i) => i < at ? x : { ...x, on: i === at });
      });
    });
  }, [id, look, wide, sizes]);
  // Settled: only the picked one stays. A timer and not transitionend, which never comes when a change is turned back in its delay.
  useEffect(() => {
    const timer = setTimeout(() => setLayers(l => l.length > 1 && l.some(x => x.on && x.id === id) ? l.filter(x => x.id === id) : l), 800 + delay);
    return () => clearTimeout(timer);
  }, [id, delay, layers]);
  return <span className={`${s.frame} ${className}`} data-look={look} style={delay ? { '--delay': `${delay}ms` } : undefined}>
    {layers.map(({ id, on, fresh }) => <img key={id} className={s.photo} data-fresh={fresh} data-off={!on || undefined}
      src={PHOTOS[id].src(wide)} srcSet={srcSet(id, wide)} sizes={sizes} style={{ objectPosition: PHOTOS[id].at }} alt="" loading={fresh ? 'eager' : 'lazy'} decoding="async" />)}
  </span>;
}
