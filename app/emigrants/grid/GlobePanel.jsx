'use client';

// The hero globe: the original, or the big one (globe/HeroGlobe.jsx). Scale (percent), Right and Down (px) belong to the big
// one, from 861 up; on phones it keeps its own size. The numbers are his, 16 Dec 2026, the same ones as in big-globe.module.css.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';

export default function GlobePanel() {
  const { version, scale, right, down } = useDialKit('Hero globe', {
    version: { type: 'select', default: 'original', options: [{ value: 'original', label: 'Original' }, { value: 'big', label: 'Big' }] },
    scale: [86, 50, 250, 1], right: [-8, -600, 600, 4], down: [108, -600, 600, 4],
  }, { id: 'emigrants-globe-2', persist: { storage: 'sessionStorage' } });
  useEffect(() => { window.dispatchEvent(new CustomEvent('hero-globe', { detail: version })); }, [version]);
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--dial-globe', scale / 100);
    root.setProperty('--dial-globe-right', `${right}px`);
    root.setProperty('--dial-globe-down', `${down}px`);
    window.dispatchEvent(new Event('globe-framing'));
  }, [scale, right, down]);
  return null;
}
