'use client';

import { contrast, resolve, rgb, useMeasured } from './tokens';
import d from './design-system.module.css';

const BASE = [['--gray-900', 'Gray 900'], ['--gray-600', 'Gray 600'], ['--gray-200', 'Gray 200'], ['--gray-100', 'Gray 100'], ['--color-up', 'Green'], ['--color-down', 'Red']];
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const SCALES = [['coral', 'Coral', 'Primary'], ['blue', 'Blue', 'Secondary']];
const SCALE_TOKENS = SCALES.flatMap(([key, name]) => STEPS.map(step => [`--${key}-${step}`, `${name} ${step}`]));
// on: what the colour sits on in the section, to check it can be read there
const ROLES = [
  ['Text', [
    ['--color-text', 'Titles and values', ['--page', '--color-surface', '--color-selected']],
    ['--color-text-secondary', 'Labels and supporting text', ['--page', '--color-surface', '--color-surface-hover']],
    ['--color-icon', 'Icons'],
  ]],
  ['Press', [
    ['--color-link', 'Links', ['--page']],
    ['--color-action', 'The action in a cell', ['--color-surface', '--color-surface-hover']],
    ['--color-corner', 'The corner marks on hover'],
  ]],
  ['Surface', [
    ['--color-surface', 'A cell you can press'],
    ['--color-surface-hover', 'The same, under the pointer'],
    ['--color-selected', 'The picked tab'],
    ['--color-picked', 'The picked step in a list'],
    ['--color-picked-text', 'Its words and icon', ['--color-picked']],
  ]],
  ['Line', [
    ['--color-line', 'Grid lines'],
    ['--color-mark', 'The plus where lines cross'],
  ]],
  ['Change', [
    ['--color-up', 'A rate that went up', ['--page']],
    ['--color-down', 'A rate that went down', ['--page']],
  ]],
];
// As written in the CSS, in OKLCH: lightness, how vivid, hue
const code = token => resolve('color', `var(${token})`).replace(/^oklch\((.*)\)$/, '$1');
const value = token => rgb(resolve('color', `var(${token})`));

function measure() {
  const base = Object.fromEntries([...BASE, ...SCALE_TOKENS].map(([token]) => [token, code(token)]));
  const roles = Object.fromEntries(ROLES.flatMap(([, list]) => list).map(([token, , on]) => [token, {
    from: [...BASE, ...SCALE_TOKENS].find(([b]) => base[b] === code(token))?.[1] ?? code(token),
    worst: on && Math.min(...on.map(under => contrast(value(token), value(under)))),
  }]));
  return { base, roles };
}

export default function Colours() {
  const now = useMeasured(measure);
  return <>
    {SCALES.map(([key, name, role]) => <div key={key} className={d.scale}>
      <h3>{name} <span>{role}, hue {now?.base[`--${key}-500`]?.split(' ')[2]}</span></h3>
      <ul>{STEPS.map(step => {
        const [light, vivid] = now?.base[`--${key}-${step}`]?.split(' ') ?? [];
        return <li key={step}><i style={{ background: `var(--${key}-${step})` }} /><b>{step}</b><code>{light ?? ' '}</code><code>{vivid ?? ' '}</code></li>;
      })}</ul>
    </div>)}
    <ul className={d.base}>{BASE.map(([token, name]) => <li key={token}><i style={{ background: `var(${token})` }} /><h3>{name}</h3><code>{now?.base[token] ?? ' '}</code></li>)}</ul>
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
            {/* 4.5 is the least that small text needs */}
            <span className={d.ratio} data-low={role?.worst < 4.5 || undefined}>{role?.worst ? `${role.worst.toFixed(1)}:1${role.worst < 4.5 ? ' low' : ''}` : ''}</span>
          </li>;
        })}</ul>
      </div>)}
    </div>
  </>;
}
