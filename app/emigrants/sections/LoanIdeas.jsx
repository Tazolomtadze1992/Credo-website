'use client';

// Review only (?idea=): two other looks for loans and deposits. Every fact of the cells stays, the effective rate next to
// the rate included.
import Button from '../../../components/Button';
import { openCalculator } from './calc-events';
import i from './ideas.module.css';
import MoreLink from './more-link';

const Number = ({ product: p }) => <p className={i.number}><span>{p.main[0]}</span><b>{p.main[1]}</b>{p.main[2] && <small>{p.main[2]}</small>}</p>;
const Facts = ({ product: p }) => <ul className={i.facts}>{p.facts.map(fact => <li key={fact}>{fact}</li>)}</ul>;
const Actions = ({ product: p }) => <div className={i.actions}>
  <Button variant="secondary" size="small" onClick={() => openCalculator(p.kind, p)} aria-label={`გამოთვალე: ${p.title}`}>გამოთვალე</Button>
  <MoreLink href={p.href} aria-label={`გაიგე მეტი: ${p.title}`}>გაიგე მეტი</MoreLink>
</div>;

export const LoanTickets = ({ items }) => <ul className={`${i.list} ${i.tickets}`}>
  {items.map(p => <li key={p.id}><div className={i.ticket}>
    <div className={i.stub}>
      <h3 className={i.title}>{p.title}</h3>
      <div><Number product={p} /><p className={i.second}>{p.second}</p></div>
    </div>
    <div className={i.body}><Facts product={p} /><Actions product={p} /></div>
  </div></li>)}
</ul>;

const src = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
export function LoanLead({ items: [first, ...rest] }) {
  return <div className={i.lead}>
    <div className={i.photo}>
      <img src={src(first.photo, 1300)} alt="" loading="lazy" style={{ objectPosition: first.at }} />
      <h3 className={i.title}>{first.title}</h3>
      <Number product={first} />
      <p className={i.second}>{first.second}</p>
      <div className={i.photoFoot}><Facts product={first} /><Actions product={first} /></div>
    </div>
    <ul className={`${i.list} ${i.rows}`}>
      {rest.map(p => <li key={p.id}><div className={i.row}>
        <h3 className={i.title}>{p.title}</h3>
        <div><Number product={p} /><p className={i.second}>{p.second}</p></div>
        <Facts product={p} />
        <Actions product={p} />
      </div></li>)}
    </ul>
  </div>;
}
