'use client';

import { useMeasured } from './tokens';
import d from './design-system.module.css';

const STYLES = [
  { id: 'display', name: 'Display', use: 'The page’s h1, once', sample: 'შენი ბანკი საქართველოში' },
  { id: 'lead', name: 'Lead', use: 'The text under the h1, once', sample: 'გახსენი ანგარიში, შეუკვეთე ბარათი' },
  { id: 'title', name: 'Title', use: 'A section’s title', sample: 'გზავნილები და ვალუტის კურსები' },
  { id: 'number', name: 'Number', use: 'The one big number: a rate, a calculator’s answer', sample: '743,91 $' },
  { id: 'heading', name: 'Heading', use: 'A cell’s title, a window’s title, a typed amount', sample: 'საბერძნეთი 3.0450' },
  { id: 'strong', name: 'Strong', use: 'A title right above its text, a value, a tab, a link', sample: 'ტარიფები და პირობები' },
  { id: 'button', name: 'Button', use: 'The words on a button, always in capitals. Typed as usual', sample: 'მოითხოვე კონსულტაცია' },
  { id: 'text', name: 'Text', use: 'Everything else', sample: 'MoneyGram, Western Union, Ria' },
];
const WEIGHT = { 400: 'Regular', 500: 'Medium', 600: 'Semibold' };

function measure() {
  const root = getComputedStyle(document.documentElement);
  return Object.fromEntries(STYLES.map(({ id }) => {
    const read = part => parseFloat(root.getPropertyValue(`--type-${id}-${part}`));
    return [id, { weight: read('weight'), size: read('size'), phone: read('phone'), line: read('line'), track: read('track') }];
  }));
}

export default function TypeStyles() {
  const now = useMeasured(measure);
  return <>
    <ul className={d.types}>
      {STYLES.map(({ id, name, use, sample }) => <li key={id}>
        <p className={d.sample} lang="ka" style={{ font: `var(--type-${id})`, letterSpacing: `var(--type-${id}-track)`, textTransform: id === 'button' ? 'uppercase' : undefined }}>{sample}</p>
        <div><h3>{name}</h3><p>{use}</p></div>
        <dl>
          <div><dt>Weight</dt><dd>{now ? WEIGHT[now[id].weight] ?? now[id].weight : ' '}</dd></div>
          <div><dt>Size</dt><dd>{now ? `${now[id].size}${now[id].phone ? `, phone ${now[id].phone}` : ''}` : ' '}</dd></div>
          <div><dt>Line</dt><dd>{now?.[id].line}</dd></div>
          <div><dt>Tracking</dt><dd>{now ? `${now[id].track}`.replace('-', '−') : ' '}</dd></div>
        </dl>
        <code>--type-{id}</code>
      </li>)}
    </ul>
    <a className={d.link} href="/emigrants#transfers">Tune them on the page</a>
  </>;
}
