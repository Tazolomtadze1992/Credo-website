'use client';

// Loans and deposits, the bento design, built like the homepage one: two equal cards over three equal ones. Every card has
// the same parts: the name, the calculator button, and one picture that fills the rest. At most two photos.
import { useInView } from 'motion/react';
import { useRef } from 'react';
import { products } from './bento-data.mjs';
import { Balance, Months, PhoneNote, Photo } from './bento-parts';
import { openCalculator } from './calc-events';
import b from './bento.module.css';

const CARDS = [['mortgage', Photo], ['term', PhoneNote], ['credit', Months], ['growing', Balance], ['consumer', Photo]];

function Card({ id, Art }) {
  const o = products.find(one => one.id === id);
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  return <li ref={ref} className={b.card} data-area={id} data-seen={seen || undefined} id={id === 'term' ? 'deposits' : undefined}>
    <div className={b.head}>
      <h3><a href={o.href} target="_blank" rel="noreferrer">{o.name}</a></h3>
      <button type="button" className={b.calc} onClick={() => openCalculator(o.kind, o.calc)} aria-label={`გამოთვალე: ${o.name}`}>გამოთვალე</button>
    </div>
    <div className={b.stage}><Art id={id} /></div>
  </li>;
}

export default function LoansBento() {
  return <ul className={b.bento}>{CARDS.map(([id, Art]) => <Card key={id} id={id} Art={Art} />)}</ul>;
}
