'use client';

// Money as airy, uneven dots (the texture of DotText.jsx). Both pictures draw only while something moves, then stop.
import { useEffect, useRef } from 'react';
import { scatter } from './DotText';

const BLUE = '#1e6e91', CORAL = '#f0694f';
const out = p => 1 - (1 - p) ** 4, inOut = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
const clamp = v => Math.min(1, Math.max(0, v));

// Canvas sized to its box, with one animation at a time. `setup` gets { w, h, font } and returns draw(ms) → true when done.
function useDots(setup, deps) {
  const ref = useRef(null);
  const live = useRef(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d'), font = getComputedStyle(canvas).fontFamily;
    const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    let frame = 0, gone = false, w = 0, h = 0, scene = null;
    const run = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      const tick = now => { ctx.clearRect(0, 0, w, h); if (!scene.draw(ctx, still ? Infinity : now - start) && !still) frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      const { width, height } = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (gone || !width || (Math.round(width) === w && Math.round(height) === h)) return;
      const again = Boolean(w);
      w = Math.round(width); h = Math.round(height);
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = setup({ w, h, font, again });
      live.current = { scene, run };
      run();
    };
    const observer = new ResizeObserver(measure);
    document.fonts.load(`600 40px ${font}`, '0₾').catch(() => {}).then(() => { if (!gone) observer.observe(canvas); });
    return () => { gone = true; live.current = null; cancelAnimationFrame(frame); observer.disconnect(); };
    // `setup` is written inline; what it depends on is in `deps`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return [ref, live];
}

const dot = (ctx, x, y, r, o, color) => { ctx.globalAlpha = o; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };

// `from` is written in dots, then the same dots move into `to`. The extra ones, a `share` of them all, come in as coral.
export function DotSum({ from, to, share, play, className }) {
  const [ref] = useDots(({ w, h, font, again }) => {
    const fit = { w: .82, h: .4 }, a = scatter(w, h, from, undefined, font, fit), z = scatter(w, h, to, undefined, font, fit);
    const byX = (p, q) => p.x - q.x, late = d => d.x / w + d.at * .22;
    // The new dots gather at the end of the sum, thinning out towards its start
    const cut = Math.round(z.length * share), byLate = [...z].sort((p, q) => late(q) - late(p));
    const extra = byLate.slice(0, cut), kept = byLate.slice(cut).sort(byX);
    a.sort(byX);
    const moves = kept.map((d, i) => ({ d, s: a[Math.floor(i * a.length / kept.length)] }));
    return { draw(ctx, ms) {
      if (!play) ms = 0;
      if (again && play) ms = Infinity;
      for (const { d, s } of moves) { const e = inOut(clamp((ms - 700 - d.at * 260) / 900)); dot(ctx, s.x + (d.x - s.x) * e, s.y + (d.y - s.y) * e, d.r, d.o, BLUE); }
      for (const d of extra) { const e = out(clamp((ms - 900 - d.at * 900) / 900)); if (e) dot(ctx, d.x + d.dx * (1 - e), d.y + (h * .62) * (1 - e), d.r * 1.15, e, CORAL); }
      return !play || ms > 2750;
    } };
  }, [from, to, share, play]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

// A lari sign that fills up: half of its dots at first, and a handful more with every top-up, thrown from the button.
const filled = n => 1 - .5 * .88 ** n;
export function DotLari({ added, play, className }) {
  const count = useRef(added);
  const [ref, live] = useDots(({ w, h, font, again }) => {
    const dots = scatter(w, h * .78, '₾', undefined, font, { w: .62, h: .74 }).sort((p, q) => p.at - q.at);
    const born = dots.map((_, i) => i < dots.length * filled(count.current) ? (again ? -Infinity : 0) : null);
    let t = 0;
    return {
      add(n) { t = 0; const upTo = dots.length * filled(n); for (let i = 0; i < dots.length; i++) { if (born[i] === null && i < upTo) born[i] = 1; else if (born[i] !== null) born[i] = -Infinity; } },
      draw(ctx, ms) {
        if (!play) return true;
        t = ms;
        dots.forEach((d, i) => {
          if (born[i] === null) return;
          const thrown = born[i] === 1, p = born[i] === -Infinity ? 1 : clamp((t - ((i * 37) % 100) * (thrown ? 2.2 : 4)) / (thrown ? 620 : 800)), e = out(p);
          if (!p) return;
          // Thrown dots start at the button, in coral, and turn blue as they settle
          const x = thrown ? w / 2 + d.dx * .6 : d.x + d.dx, y = thrown ? h * .86 : d.y + d.dy;
          dot(ctx, x + (d.x - x) * e, y + (d.y - y) * e, d.r, d.o * Math.min(1, e * 2), thrown && p < .96 ? CORAL : BLUE);
        });
        return t > 1300;
      },
    };
  }, [play]);
  useEffect(() => {
    if (count.current === added) return;
    count.current = added;
    if (live.current) { live.current.scene.add(added); live.current.run(); }
  }, [added, live]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
