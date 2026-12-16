'use client';

// What still needs a pick, each option drawn with the real component.
import { OPEN } from './decisions.mjs';
import d from './design-system.module.css';

const TITLE = 'გზავნილები და ვალუტის კურსები';

const OPTIONS = {
  caps: [['Small letters (now)', <p key="small" className={d.title} lang="ka">{TITLE}</p>], ['Capitals, as on the homepage', <p key="caps" className={d.title} lang="ka">{TITLE.toUpperCase()}</p>]],
};

export default function OpenDecisions() {
  return <ol className={d.open}>
    {OPEN.map(({ id, title, suggested }) => <li key={id}>
      <div className={d.question}><h3>{title}</h3>{suggested && <p>Suggested: {suggested}</p>}</div>
      <ul className={d.options} data-of={id}>{OPTIONS[id].map(([name, example]) => <li key={name}><p>{name}</p>{example}</li>)}</ul>
    </li>)}
  </ol>;
}
