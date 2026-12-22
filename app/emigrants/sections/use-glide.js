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
