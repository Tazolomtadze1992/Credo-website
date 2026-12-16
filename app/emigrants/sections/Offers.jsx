'use client';

// Special offers (spec #3): the banking offers tagged for emigrants in the shared offers data, only the running
// ones (live / ending soon), four at most. "ყველა შეთავაზება" opens /promotions with the emigrants filter already on.
// Five designs for review (listed in ../grid/review.jsx), all in the page's own type, colours and sharp edges, and the
// old one, the rounded card /promotions still uses.
import D from '../../promotions/promo-bank.json';
import { BankOfferCard, COVER } from '../../promotions/bank-offer-card';
import { deadlineText, timing, useNow } from '../../promotions/promo-card';
import c from '../../promotions/promo-card.module.css';
import { ALL_OFFERS } from '../emigrants-data.mjs';
import { Corners } from '../grid/SwissGrid';
import g from '../grid/swiss-grid.module.css';
import { useReview } from '../grid/review';
import f from './offers.module.css';
import x from './sections.module.css';

// Two lines at most: this page already says who the offers are for, so the mortgage's title leaves it out.
const SHORT = { b7: 'შეღავათიანი იპოთეკური სესხი' };
// "Ria-ს" never breaks at its hyphen
const titleOf = o => (SHORT[o.id] ?? o.title).replace(/(\w)-(?=\S)/g, '$1-\u2060');

// The whole offer is the link: photo, title, then until when. Nothing else, the title already names the product.
function Offer({ offer: o, t, design }) {
  // Line answers the pointer like the grid's cells; Open and Wide have a plate of their own
  return <a className={`${f.offer} ${design === 'line' ? g.live : ''}`} href={`${ALL_OFFERS}#offer-${o.id}`}>
    <span className={f.photo} data-ui="photo"><img src={COVER[o.id]} alt="" loading="lazy" decoding="async" /></span>
    <span className={f.text} data-ui="text">
      <h3>{titleOf(o)}</h3>
      <span className={f.time}>{t.state === 'live' ? deadlineText(o, t) : <b>{deadlineText(o, t)}</b>}</span>
    </span>
    <Corners />
  </a>;
}

export default function Offers() {
  const now = useNow();
  const design = useReview().offers;
  const offers = D.offers.filter(o => o.segs?.includes('emigrants') && o.status !== 'done')
    .map(o => ({ o, t: timing(o, now) })).filter(({ t }) => t.state !== 'done').slice(0, 4);

  if (design === 'cards') return <ul className={`${c.tokens} ${x.offers}`}>
    {offers.map(({ o, t }) => <li key={o.id}><BankOfferCard offer={o} t={t} href={`${ALL_OFFERS}#offer-${o.id}`} /></li>)}
  </ul>;

  // The wide place goes to the offer that ends first.
  const shown = design === 'wide' ? [...offers].sort((a, b) => (a.t.days ?? 999) - (b.t.days ?? 999)) : offers;
  const items = shown.map(({ o, t }) => <li key={o.id}><Offer offer={o} t={t} design={design} /></li>);
  return <ul className={`${g.frame} ${f.offers}`} data-design={design}>{items}</ul>;
}
