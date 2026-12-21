'use client';

// Special offers (spec #3): the banking offers tagged for emigrants in the shared offers data, only the running
// ones (live / ending soon), four at most, in the same cards as on /promotions (components/Cards.jsx).
// "ყველა შეთავაზება" opens /promotions with the emigrants filter already on.
import D from '../../promotions/promo-bank.json';
import { timing, useNow } from '../../promotions/promo-card';
import { BankCards } from '../../promotions/promo-cards';
import { ALL_OFFERS } from '../emigrants-data.mjs';
import { Corners } from '../grid/SwissGrid';
import { useLines } from '../grid/lines';
import g from '../grid/swiss-grid.module.css';
import f from './offers.module.css';

// This page already says who the offers are for, so the mortgage's title leaves it out.
const SHORT = { b7: 'შეღავათიანი იპოთეკური სესხი' };

export default function Offers() {
  const now = useNow();
  const offers = D.offers.filter(o => o.segs?.includes('emigrants') && o.status !== 'done' && timing(o, now).state !== 'done').slice(0, 4);
  // in the Swiss grid they hang under a line with plus marks
  const lined = useLines() ? { className: `${g.frame} ${f.list}`, card: { className: `${g.live} ${f.card}`, over: <Corners /> } } : undefined;
  return <div className={g.room} data-line-ends="top"><BankCards even {...lined} offers={offers} title={o => SHORT[o.id] ?? o.title} href={o => `${ALL_OFFERS}#offer-${o.id}`} /></div>;
}
