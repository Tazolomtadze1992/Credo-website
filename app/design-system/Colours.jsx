'use client';

import { contrast, resolve, rgb, useMeasured } from './tokens';
import d from './design-system.module.css';

const BASE = [['--color-raised', 'White'], ['--color-up', 'Green'], ['--color-down', 'Red']];
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const SCALES = [['coral', 'Coral', 'Primary', STEPS], ['blue', 'Blue', 'Secondary', STEPS], ['gray', 'Gray', 'Text, lines and surfaces', [100, 200, 300, 400, 500, 600, 900]]];
const SCALE_TOKENS = SCALES.flatMap(([key, name, , steps]) => steps.map(step => [`--${key}-${step}`, `${name} ${step}`]));
// on: what the colour sits on, to check it can be seen there. Words need 4.5, the edge of a field 3 (`least`).
const ROLES = [
  ['Text', [
    ['--color-text', 'Titles and values', ['--page', '--color-surface', '--color-selected']],
    ['--color-text-secondary', 'Labels and supporting text', ['--page', '--color-surface', '--color-surface-hover']],
    ['--color-icon', 'Icons'],
    ['--color-disabled', 'What can’t be picked now'],
  ]],
  ['Press', [
    ['--color-link', 'Links', ['--page']],
    ['--color-action', 'The action in a cell', ['--color-surface', '--color-surface-hover']],
    ['--color-corner', 'The corner marks on hover'],
  ]],
  ['Surface', [
    ['--color-surface', 'A field, the track of a switch, a cell you can press'],
    ['--color-surface-hover', 'The same, under the pointer'],
    ['--color-raised', 'White on gray: the picked tab, the field you are in'],
    ['--color-picked', 'The picked day and hour'],
    ['--color-picked-text', 'Its words', ['--color-picked']],
    ['--color-selected', 'A picked filter'],
  ]],
  ['Line', [
    ['--color-line', 'Grid lines'],
    ['--color-mark', 'The plus where lines cross'],
    ['--color-edge-hover', 'A field’s edge under the pointer'],
    ['--color-edge-focus', 'A field’s edge while you type', ['--color-raised', '--color-surface'], 3],
  ]],
  ['Meaning', [
    ['--color-up', 'A rate that went up, a gain', ['--page']],
    ['--color-down', 'A rate that went down', ['--page']],
    ['--color-error', 'The edge of a field with a mistake', ['--color-surface', '--color-raised'], 3],
  ]],
];
// As written in the CSS, in OKLCH: lightness, how vivid, hue
const code = token => resolve('color', `var(${token})`).replace(/^oklch\((.*)\)$/, '$1');
const value = token => rgb(resolve('color', `var(${token})`));

function measure() {
  const base = Object.fromEntries([...BASE, ...SCALE_TOKENS].map(([token]) => [token, code(token)]));
  const roles = Object.fromEntries(ROLES.flatMap(([, list]) => list).map(([token, , on, least = 4.5]) => [token, {
    from: [...BASE, ...SCALE_TOKENS].find(([b]) => base[b] === code(token))?.[1] ?? code(token),
    least, worst: on && Math.min(...on.map(under => contrast(value(token), value(under)))),
  }]));
  return { base, roles };
}

export default function Colours() {
  const now = useMeasured(measure);
  return <>
    {SCALES.map(([key, name, role, steps]) => <div key={key} className={d.scale}>
      <h3>{name} <span>{role}, hue {now?.base[`--${key}-500`]?.split(' ')[2]}</span></h3>
      <ul style={{ '--steps': steps.length }}>{steps.map(step => {
        const [light, vivid] = now?.base[`--${key}-${step}`]?.split(' ') ?? [];
        return <li key={step}><i style={{ background: `var(--${key}-${step})` }} /><b>{step}</b><code>{light ?? ' '}</code><code>{vivid ?? ' '}</code></li>;
      })}</ul>
    </div>)}
    <ul className={d.base}>{BASE.slice(1).map(([token, name]) => <li key={token}><i style={{ background: `var(${token})` }} /><h3>{name}</h3><code>{now?.base[token] ?? ' '}</code></li>)}</ul>
    <div className={d.roles}>
      {ROLES.map(([group, list]) => <div key={group} className={d.roleGroup}>
        <h3>{group}</h3>
        <ul>{list.map(([token, use]) => {
          const role = now?.roles[token];
          return <li key={token}>
            <i style={{ background: `var(${token})` }} />
            <span>{use}</span>
            <code>{token}</code>
            <span className={d.from}>{role?.from ?? ' '}</span>
            <span className={d.ratio} data-low={role?.worst < role?.least || undefined}>{role?.worst ? `${role.worst.toFixed(1)}:1${role.worst < role.least ? ' low' : ''}` : ''}</span>
          </li>;
        })}</ul>
      </div>)}
    </div>
  </>;
}
