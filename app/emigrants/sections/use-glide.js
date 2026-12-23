import { useLayoutEffect, useRef } from 'react';

// Tabs swap in one frame and the grid stays where it is. When one tab is taller than another, the page below
// glides to its new place along with the pill, on the same time and curve, instead of jumping. Returns a function to call
// right before the switch; it reads the height on screen, so a quick second click carries on from there.
const pill = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function useGlide(box, key) {
  const from = useRef(null), running = useRef(null);
  useLayoutEffect(() => {
    const el = box.current, start = from.current;
    from.current = null;
    if (start === null) return;
    running.current?.cancel();
    const end = el.getBoundingClientRect().height;
    if (Math.abs(end - start) < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = el.animate([{ height: `${start}px` }, { height: `${end}px` }], { duration: parseFloat(pill('--glide-ms')), easing: CSS.supports('transition-timing-function', pill('--glide')) ? pill('--glide') : 'cubic-bezier(.25,1,.5,1)' });
    running.current = animation;
    el.dataset.gliding = '';
    // only the latest glide may lift the clipping
    animation.onfinish = animation.oncancel = () => { if (running.current === animation) { running.current = null; delete el.dataset.gliding; } };
  }, [box, key]);
  return () => { from.current = box.current.getBoundingClientRect().height; };
}

// A row of tabs that is wider than the screen brings the picked tab to its middle, on the pill's time and curve, so the two move as
// one. The curve is read off a real animation that changes nothing you can see. A finger or the wheel takes the row over at once.
export function useCentred(row, value) {
  const seen = useRef(value);
  useLayoutEffect(() => {
    const el = row.current;
    if (!el || seen.current === value) return;
    seen.current = value;
    const tab = el.querySelector('[aria-selected=true]').getBoundingClientRect(), box = el.getBoundingClientRect(), from = el.scrollLeft;
    const to = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, from + tab.left + tab.width / 2 - box.left - box.width / 2));
    if (Math.abs(to - from) < 1) return;
    if (el.querySelector('[data-keys]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.scrollLeft = to; return; }
    const clock = el.animate([{}, {}], { duration: parseFloat(pill('--glide-ms')), easing: CSS.supports('transition-timing-function', pill('--glide')) ? pill('--glide') : 'cubic-bezier(.25,1,.5,1)' });
    let frame = requestAnimationFrame(function step() {
      const at = clock.effect.getComputedTiming().progress;
      el.scrollLeft = at === null ? to : from + (to - from) * at;
      if (at !== null) frame = requestAnimationFrame(step);
    });
    const stop = () => { cancelAnimationFrame(frame); clock.cancel(); el.removeEventListener('touchstart', stop); el.removeEventListener('wheel', stop); };
    el.addEventListener('touchstart', stop, { passive: true });
    el.addEventListener('wheel', stop, { passive: true });
    return stop;
  }, [row, value]);
}
