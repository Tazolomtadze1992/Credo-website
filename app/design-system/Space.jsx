'use client';

// Distances, corners and the one shadow, drawn at their real size.
import { phoneTokens, resolve, useMeasured } from './tokens';
import d from './design-system.module.css';

const STEPS = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64];
const GAPS = [
  ['--section-gap', 'Between two sections'],
  ['--head-gap', 'Under a section’s title, and under its tabs'],
  ['--grid-gap', 'Between two of the 12 columns'],
  ['--split-gap', 'Between two halves on a tablet'],
  ['--text-gap', 'Between a small title and the text under it'],
  ['--cell-pad', 'Inside a cell of a grid'],
];
// How many of the 12 columns a thing takes
const SPANS = [[3, 'A country, a rate, an offer, a field'], [4, 'A step, a loan, a deposit'], [6, 'Words and a photo, the form and its picture']];
const CORNERS = [
  ['--radius-field', 'A field, a menu'],
  ['--radius-tile', 'A photo or a tile in a row'],
  ['--radius-block', 'A block as wide as the page, a window'],
  ['--radius-pill', 'What you press: buttons, tabs'],
];

// Read from inside this page: two of them are set on the page, not on :root
function measure() {
  const page = document.querySelector('main').parentElement, phone = phoneTokens(page);
  return Object.fromEntries([...GAPS, ...CORNERS].map(([token]) => [token, { now: parseFloat(resolve('width', `var(${token})`, page)), phone: parseFloat(phone[token]), range: getComputedStyle(page).getPropertyValue(token).match(/^clamp\((\d+)px,.*?(\d+)px\)$/) }]));
}

export default function Space() {
  const now = useMeasured(measure);
  // a fluid one shows its least and its most
  const size = token => { const v = now?.[token]; return v?.range ? `${v.range[1]} to ${v.range[2]}` : v ? `${v.now}${v.phone && v.phone !== v.now ? `, phone ${v.phone}` : ''}` : ' '; };
  return <>
    <ul className={d.steps}>{STEPS.map(n => <li key={n}><i style={{ width: `var(--space-${n})`, height: `var(--space-${n})` }} /><b>{n}</b></li>)}</ul>
    <ul className={d.gaps}>{GAPS.map(([token, use]) => <li key={token}>
      <span className={d.gap}><i style={{ width: `var(${token})` }} /></span><b>{size(token)}</b><span>{use}</span><code>{token}</code>
    </li>)}</ul>
    <ul className={d.spans}>{SPANS.map(([n, use]) => <li key={n}>
      <span className={d.span} aria-hidden="true">{Array.from({ length: 12 / n }, (_, i) => <i key={i} style={{ gridColumn: `span ${n}` }} />)}</span>
      <p><b>{n} columns</b> {use}</p>
    </li>)}</ul>
    <ul className={d.corners}>
      {CORNERS.map(([token, use]) => <li key={token}><i style={{ borderRadius: `var(${token})` }} /><h3>{token === '--radius-pill' ? 'Round' : size(token)}</h3><p>{use}</p><code>{token}</code></li>)}
      <li><i className={d.raised}><i /></i><h3>Shadow</h3><p>A white part lying on gray</p><code>--shadow-border</code></li>
    </ul>
  </>;
}
