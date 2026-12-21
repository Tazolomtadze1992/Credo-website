'use client';

// One button, drawn in the style picked in DialKit. Takes the place of components/Button and MoreLink (button-look.js).
//   kind: fill (the main button), soft (the second one), link · side: left, only, none (where the icon is) · shape: round
// The moves are CSS, on [data-on] (mouse over it, or reached with the keyboard); only the round 034 is drawn in JavaScript (round-bar.mjs).
import { Children, useRef } from 'react';
import l from './lab-button.module.css';
import { turn } from './round-bar.mjs';

const Svg = ({ d, size = 16, width = 1.8 }) => <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const Chevron = ({ size }) => <Svg size={size} d="m6.25 4 4 4-4 4" />;
const Arrow = ({ size }) => <Svg size={size} width={1.6} d="M3 8h10M8.800 3.800 13 8l-4.200 4.200" />;
const Triangle = () => <svg className={l.triangle} width="8" height="10" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true"><path d="M1 1.600v6.800a.6.6 0 0 0 .95.500l4.900-3.400a.6.6 0 0 0 0-1L1.950 1.100A.6.6 0 0 0 1 1.600Z" /></svg>;

const Twice = ({ className, children }) => <span className={className}><span>{children}</span><span aria-hidden="true">{children}</span></span>;
const Chip = ({ children }) => <span className={l.chip} aria-hidden="true">{children}</span>;

const DRAW = {
  centre: ({ text }) => <><i className={l.plate} /><i className={l.fill} /><span className={l.words}>{text}</span></>,
  swap: ({ text, side, plain }) => side === 'only'
    ? <><i className={l.plate} /><span className={l.face} aria-hidden="true"><Chevron /></span><span className={l.face} aria-hidden="true"><Chevron /></span></>
    : <><i className={l.plate} /><span className={l.words}>{text}</span>{!plain && <span className={l.pair} aria-hidden="true"><Chip><Chevron size={14} /></Chip><Chip><Chevron size={14} /></Chip></span>}</>,
  flip: ({ text, side, sign }) => <Twice className={l.sides}>{(side === 'left' || sign) && <Triangle />}{text}</Twice>,
  capsule: ({ text, side, sign, kind }) => <><i className={l.plate} />{kind !== 'link' && <svg className={l.bar} data-bar aria-hidden="true"><path /><path /></svg>}
    <span className={l.around} data-words><span>{(side === 'left' || sign) && <Triangle />}{text}</span><span aria-hidden="true">{(side === 'left' || sign) && <Triangle />}{text}</span></span></>,
  roll: ({ text, side, plain }) => <><span className={l.clip}><i className={l.plate} /><i className={l.rise} /></span><Twice className={l.reel}>{text}</Twice>
    {side !== 'none' && !plain && <span className={l.box} aria-hidden="true"><i /><span><b><Arrow size={14} /></b><b><Arrow size={14} /></b></span></span>}</>,
};

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export default function LabButton({ look, kind = 'fill', side, shape, plain, href, className = '', type = 'button', ref, children, ...rest }) {
  const el = useRef(null);
  const text = Children.toArray(children).filter(c => typeof c !== 'object').join('');

  function on() {
    const b = el.current;
    if ('on' in b.dataset || 'calm' in b.dataset) return;
    if (calm()) { b.dataset.calm = ''; return; }
    b.style.setProperty('--w', b.offsetWidth);
    b.style.setProperty('--h', b.offsetHeight);
    b.dataset.on = '';
    if (look === 'capsule') turn(b, 90);
  }
  function off() {
    const b = el.current;
    if (b.matches(':focus-visible') || b.matches(':hover') && b.dataset.mouse) return;
    if ('on' in b.dataset && look === 'capsule') turn(b, 0);
    delete b.dataset.on; delete b.dataset.calm; delete b.dataset.press;
  }
  const events = {
    onPointerEnter: e => { if (e.pointerType === 'mouse') { el.current.dataset.mouse = '1'; on(); } },
    onPointerLeave: () => { delete el.current.dataset.mouse; delete el.current.dataset.press; off(); },
    onFocus: e => { if (e.currentTarget.matches(':focus-visible')) on(); },
    onBlur: off,
    onPointerDown: () => { if (!calm()) el.current.dataset.press = ''; },
    onPointerUp: () => { delete el.current.dataset.press; },
    onPointerCancel: () => { delete el.current.dataset.press; },
  };
  // the caller's own handlers still run
  for (const [name, mine] of Object.entries(events)) if (rest[name]) events[name] = e => { mine(e); rest[name](e); };
  const Tag = href ? 'a' : 'button', Draw = DRAW[look];
  return <Tag ref={node => { el.current = node; if (typeof ref === 'function') ref(node); else if (ref) ref.current = node; }} {...(href ? { href } : { type })} {...rest} {...events} className={`${l.button} ${l[look]} ${className}`.trim()}
    data-lab={look} data-kind={kind} data-side={side} data-shape={shape} data-plain={plain ? '' : undefined}>
    <span className={l.body}><Draw text={text} side={side} plain={plain} kind={kind} sign={kind === 'link' && !plain} /></span>
  </Tag>;
}
