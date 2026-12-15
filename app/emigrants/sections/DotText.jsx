'use client';

// A number or a sign made of airy, uneven dots: the texture of the homepage's Credo family emblem. The dots settle once,
// when the card is first seen (`grow` lets them gather slowly instead), and then nothing runs.
import { useEffect, useRef } from 'react';

function random(seed) {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Fit the text to the box, then scatter dots inside its letters, plus a few loose ones around the edges.
export function scatter(w, h, text, coralFrom, font, fit) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.font = `600 100px ${font}`;
  const m = x.measureText(text), tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const size = 100 * Math.min(w * fit.w / m.width, h * fit.h / tall), k = size / 100;
  x.font = `600 ${size}px ${font}`;
  const left = (w - m.width * k) / 2, base = (h + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k) / 2;
  x.fillText(text, left, base);
  const coral = coralFrom === undefined ? Infinity : left + x.measureText(text.slice(0, coralFrom)).width;
  const alpha = x.getImageData(0, 0, w, h).data, inside = (px, py) => px >= 0 && py >= 0 && px < w && py < h && alpha[((py | 0) * w + (px | 0)) * 4 + 3] > 120;
  const rnd = random(11), cell = 6, grid = new Map(), dots = [], near = Math.max(1.9, size / 92);
  for (let i = 0; i < w * h * .45 && dots.length < 5200; i++) {
    const px = rnd() * w, py = rnd() * h, isIn = inside(px, py);
    // A loose dot: close to a letter, but not in it
    const loose = !isIn && rnd() < .035 && inside(px + (rnd() - .5) * 34, py + (rnd() - .5) * 34);
    if (!isIn && !loose) continue;
    const gap = near + rnd() * near * .9, cx = px / cell | 0, cy = py / cell | 0;
    let free = true;
    for (let a = -1; a <= 1 && free; a++) for (let b = -1; b <= 1 && free; b++) for (const d of grid.get(`${cx + a},${cy + b}`) || []) if ((d.x - px) ** 2 + (d.y - py) ** 2 < gap * gap) { free = false; break; }
    if (!free) continue;
    const d = { x: px, y: py, r: (loose ? .5 : .85) + rnd() * near * .36, o: loose ? .3 + rnd() * .3 : .62 + rnd() * .38, coral: px > coral, at: rnd(), dx: (rnd() - .5) * 60, dy: (rnd() - .5) * 60 };
    dots.push(d);
    const key = `${cx},${cy}`;
    if (grid.has(key)) grid.get(key).push(d); else grid.set(key, [d]);
  }
  return dots;
}

export default function DotText({ text, coralFrom, seen, grow = false, className, fit = { w: .8, h: .5 } }) {
  const ref = useRef(null);
  const played = useRef(false);
  const fitW = fit.w, fitH = fit.h;
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    let frame = 0, gone = false, dots = [], w = 0, h = 0;
    const font = getComputedStyle(canvas).fontFamily;
    const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    const length = grow ? 2600 : 900;
    const draw = t => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        // Each dot has its own start; gathering spreads the starts out, settling keeps them close together
        const p = Math.min(1, Math.max(0, (t - d.at * (grow ? .75 : .3)) / (grow ? .25 : .7))), e = 1 - (1 - p) ** 4;
        if (!p) continue;
        ctx.globalAlpha = d.o * e;
        ctx.fillStyle = d.coral ? '#f0694f' : '#1e6e91';
        ctx.beginPath();
        ctx.arc(d.x + d.dx * (1 - e), d.y + d.dy * (1 - e), d.r, 0, 7);
        ctx.fill();
      }
    };
    const play = () => {
      cancelAnimationFrame(frame);
      if (!seen) return;
      if (still || played.current) { played.current = true; draw(1); return; }
      const start = performance.now();
      const tick = now => { const t = Math.min(1, (now - start) / length); draw(t); if (t < 1) frame = requestAnimationFrame(tick); else played.current = true; };
      frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      const { width, height } = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (gone || !width || (Math.round(width) === w && Math.round(height) === h)) return;
      w = Math.round(width); h = Math.round(height);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = scatter(w, h, text, coralFrom, font, { w: fitW, h: fitH });
      play();
    };
    const observer = new ResizeObserver(measure);
    document.fonts.load(`600 40px ${font}`, text).catch(() => {}).then(() => { if (!gone) observer.observe(canvas); });
    return () => { gone = true; cancelAnimationFrame(frame); observer.disconnect(); };
  }, [text, coralFrom, seen, grow, fitW, fitH]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
