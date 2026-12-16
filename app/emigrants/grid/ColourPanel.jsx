'use client';

// Review only: the colours of the transfers and rates section. `Gray` is the proposal (globals.css has the same values),
// `Blue` is what it was. Lightness runs 0 to 100; Blue Tint is how much blue stays in every gray (0 is pure gray).
// Page Background is the whole page (--page in globals.css): 100 is white.
// The link's blue is tuned the same way: lightness, how vivid, hue. Step Light and Step Tint are the pill on the picked step.
// Once picked, put the numbers in globals.css and remove this file.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';

const BEFORE = { '--color-text': 'oklch(0.331 0.037 234.2)', '--color-text-secondary': 'oklch(0.522 0.024 237.1)', '--color-line': 'oklch(0.94 0.007 233.6)', '--color-mark': 'oklch(0.522 0.024 237.1)',
  '--color-selected': 'oklch(0.935 0.017 230.9)', '--color-surface': 'oklch(0.976 0.006 223.5)', '--color-surface-hover': 'oklch(0.956 0.011 226)', '--color-icon': 'oklch(0.508 0.092 232.09)', '--color-link': 'oklch(0.508 0.092 232.09)' };

export default function ColourPanel() {
  const v = useDialKit('Colour', {
    palette: { type: 'select', options: [{ value: 'gray', label: 'Gray' }, { value: 'blue', label: 'Blue (before)' }], default: 'gray' },
    pageBackground: [100, 90, 100, .5],
    blueTint: [2, 0, 40, 1],
    darkText: [32, 15, 45, 1], grayText: [52, 40, 65, 1], lines: [94, 80, 98, .5], pill: [94, 85, 100, .5], cell: [97, 90, 100, .5],
    stepLight: [95.5, 88, 99, .5], stepTint: [9, 0, 30, 1],
    linkLight: [50.8, 30, 70, .1], linkVivid: [92, 0, 120, 1], linkHue: [232.09, 180, 280, .01],
  }, { id: 'emigrants-colour', persist: { storage: 'sessionStorage' } });
  useEffect(() => {
    const gray = lightness => `oklch(${lightness / 100} ${v.blueTint / 1000} 232)`;
    const values = v.palette === 'blue' ? { ...BEFORE } : { '--color-text': gray(v.darkText), '--color-text-secondary': gray(v.grayText), '--color-line': gray(v.lines), '--color-mark': gray(v.grayText),
      '--color-selected': gray(v.pill), '--color-surface': gray(v.cell), '--color-surface-hover': gray(v.pill), '--color-icon': gray(v.darkText), '--color-link': `oklch(${v.linkLight / 100} ${v.linkVivid / 1000} ${v.linkHue})` };
    // 100 is plain white, below it a gray of the same family
    values['--page'] = v.pageBackground === 100 ? 'oklch(1 0 0)' : gray(v.pageBackground);
    values['--color-picked'] = `oklch(${v.stepLight / 100} ${v.stepTint / 1000} 232.09)`;
    Object.entries(values).forEach(([name, value]) => document.documentElement.style.setProperty(name, value));
  }, [v]);
  return null;
}
