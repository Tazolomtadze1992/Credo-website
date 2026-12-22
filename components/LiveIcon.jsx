'use client';

// Product and step icons, each with one small move of its own, all on one beat (after the Swiss Grid concept, itself after
// lucide-animated.com): out, a small overshoot back, rest. Plays once when the pointer settles on the cell or on a tap;
// leaving early eases back. The cell is the nearest data-cell around it. Corners are square, to go with the hairlines.
import { motion, useAnimationControls, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

const BEAT = { duration: .55, times: [0, .35, .7, 1], ease: [[.25, .46, .45, .94], [.645, .045, .355, 1], [.645, .045, .355, 1]] };
const INTENT_MS = 30; // the pointer must stay this long, so sweeping across the grid doesn't set every icon off
const LEAVE = { duration: .2, ease: 'easeOut' };

// move: { property: [rest, peak, overshoot] }. null = carry on from where it is when the pointer comes back early.
function variants(move) {
  const normal = {}, play = {};
  for (const [key, [rest, peak, back]] of Object.entries(move)) { normal[key] = rest; play[key] = [null, peak, back, rest]; }
  return { normal: { ...normal, transition: LEAVE }, play: { ...play, transition: BEAT } };
}

function useCellBeat(ref) {
  const controls = useAnimationControls();
  const reduce = useReducedMotion();
  useEffect(() => {
    const cell = ref.current?.closest('[data-cell]');
    if (!cell || reduce) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const isMouse = e => e.pointerType === 'mouse';
    let timer;
    const enter = e => { if (!isMouse(e) || !fine.matches) return; clearTimeout(timer); timer = setTimeout(() => controls.start('play'), INTENT_MS); };
    const leave = e => { if (!isMouse(e)) return; clearTimeout(timer); controls.start('normal'); };
    const tap = e => { if (!isMouse(e)) controls.start('play'); };
    cell.addEventListener('pointerenter', enter);
    cell.addEventListener('pointerleave', leave);
    cell.addEventListener('pointerdown', tap);
    return () => { clearTimeout(timer); cell.removeEventListener('pointerenter', enter); cell.removeEventListener('pointerleave', leave); cell.removeEventListener('pointerdown', tap); };
  }, [ref, controls, reduce]);
  return controls;
}

const m = (key, d, move, origin) => ({ key, d, variants: move && variants(move), origin });
const ICONS = {
  // the paper plane takes off
  remittance: [m('plane', 'M20.5 3.5 3.5 10l7 3.500 3.500 7zM10.500 13.500l10-10', { x: [0, 2.5, -.8], y: [0, -2.5, .8] })],
  // the two directions pull apart
  transfer: [m('top', 'M4 8h14.5M15 4.5 18.5 8 15 11.5', { x: [0, 2.5, -1] }), m('bottom', 'M20 16H5.5M9 12.5 5.5 16 9 19.5', { x: [0, -2.5, 1] })],
  // the lid lifts off the box
  deposit: [m('roof', 'M3 10l9-6 9 6', { y: [0, -2.5, .8] }), m('base', 'M5 10h14v9.5H5zM9 14.5h6')],
  // the card tips
  card: [m('card', 'M3 5.5h18v13H3zM3 10h18M6.5 14.5h4', { rotate: [0, -10, 4] })],
  // these two stay still: the steps answer with colour only. Both are the same square, centred
  // on 12 like the card. The calendar's pins stay inside: sticking out, they pushed the sheet below the other icons
  calendar: [m('sheet', 'M4 4h16v16H4zM4 9h16M8.500 4v2.500M15.500 4v2.500'), m('day', 'M13.250 13h3.250v3.250H13.250z')],
  face: [m('frame', 'M4 8.500V4h4.500M15.500 4H20v4.500M20 15.500V20h-4.500M8.500 20H4v-4.500'), m('look', 'M9 9v1.750M15 9v1.750M8.500 14.250c.9 1.200 2.100 1.800 3.500 1.800s2.600-.6 3.500-1.800')],
  // the steps of /loans/digital-loan, still for the same reason: get the app, pick from the list, fill in, the answer (the money is `loan`)
  download: [m('arrow', 'M12 4v11.500M7.500 11l4.500 4.500 4.500-4.500'), m('tray', 'M4 15v5h16v-5')],
  list: [m('boxes', 'M4 4.500h5v5H4zM4 14.500h5v5H4z'), m('rows', 'M12.500 7H20M12.500 17H20')],
  form: [m('page', 'M5 4h14v16H5z'), m('lines', 'M8.500 8.500h7M8.500 12h7M8.500 15.500h3.500')],
  answer: [m('bubble', 'M4 4h16v12.500h-5.500L12 20l-2.500-3.500H4z'), m('tick', 'm8.500 10.250 2.500 2.500 4.500-4.500')],
  // the door swings open on its left side
  home: [m('house', 'm3 11 9-8 9 8M5 9.5V21h14V9.5'), m('door', 'M10 21v-6.5h4V21', { scaleX: [1, .35, 1.12] }, [0, .5])],
  // the coin turns
  loan: [m('coin', 'M12 3.75a8.25 8.25 0 1 0 0 16.5 8.25 8.25 0 0 0 0-16.5zM15.5 12.750a3.500 3.500 0 1 0-3.500 3.500M8.500 16.250h7M11 7.500v4.250M13 7.500v4.250', { scaleX: [1, .35, 1.08] })],
  // the corners open up like a scanner
  qr: [m('a', 'M4 4h6v6H4z', { x: [0, -1.5, .5], y: [0, -1.5, .5] }), m('b', 'M14 4h6v6h-6z', { x: [0, 1.5, -.5], y: [0, -1.5, .5] }),
    m('c', 'M4 14h6v6H4z', { x: [0, -1.5, .5], y: [0, 1.5, -.5] }), m('d', 'M14 14h2.5v2.5H14zM18 18h2v2h-2zM14 18.5V20M18.5 14H20', { x: [0, 1.5, -.5], y: [0, 1.5, -.5] })],
  // the desk bell is pressed
  services: [m('bell', 'M4 16.500a8 8 0 0 1 16 0zM2.750 19.500h18.500'), m('knob', 'M12 8.500V5.500M9.750 5.500h4.500', { y: [0, 1.75, -.5] })],
  // the globe turns
  globe: [m('ball', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18'), m('meridian', 'M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9S9.400 5.500 12 3z', { scaleX: [1, .25, 1.15] })],
  // a number goes in on the display
  calc: [m('body', 'M5 3h14v18H5zM8 11.500h1M11.500 11.500h1M15 11.500h1M8 14.500h1M11.500 14.500h1M15 14.500h1M8 17.500h1M11.500 17.500h1M15 17.500h1'), m('digits', 'M8 7h8', { scaleX: [1, .3, 1.08] }, [1, .5])],
};
export const KINDS = Object.keys(ICONS);

// The empty space left of each drawing, in its 24px box, measured. Where an icon stands over a title, `margin-left:var(--flush)`
// takes it out, so the icon starts exactly where the letters do (they begin .75px into their own box).
const EDGE = { remittance: 1.75, transfer: 4, deposit: 2.6, card: 2.3, calendar: 3.3, face: 3.3, home: 2.55, loan: 3.05, qr: 3.3, services: 2.75, globe: 2.3, calc: 4.3, download: 3.3, list: 3.3, form: 4.3, answer: 3.3 };

export default function LiveIcon({ kind, size = 28 }) {
  const ref = useRef(null);
  const controls = useCellBeat(ref);
  return <motion.svg ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeMiterlimit="10" aria-hidden="true" initial="normal" animate={controls} style={{ overflow: 'visible', '--flush': `${(.75 - EDGE[kind] * size / 24).toFixed(2)}px` }}>
    {ICONS[kind].map(({ key, d, variants: v, origin }) => v
      ? <motion.path key={key} d={d} variants={v} style={origin && { originX: origin[0], originY: origin[1] }} />
      : <path key={key} d={d} />)}
  </motion.svg>;
}
