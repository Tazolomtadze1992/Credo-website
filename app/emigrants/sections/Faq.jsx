'use client';

// FAQ and terms (spec #16): the offers modal's folding rows, one question each, then the documents.
import { Row } from '../../promotions/promo-dayavi';
import c from '../../promotions/promo-card.module.css';
import { FAQ_LINKS, faq } from '../emigrants-data.mjs';
import x from './sections.module.css';

export default function Faq() {
  return <div className={`${c.tokens} ${x.faq}`}>
    {faq.map(item => <Row key={item.q} label={item.q}>{item.a.map(p => <p key={p}>{p}</p>)}</Row>)}
    <p className={x.faqLinks}>{FAQ_LINKS.map(l => <a key={l.label} href={l.href}>{l.label}</a>)}</p>
  </div>;
}
