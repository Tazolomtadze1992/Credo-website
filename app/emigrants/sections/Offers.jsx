'use client';

// Special offers (spec #3): the banking offers tagged for emigrants in the shared offers data, only the running
// ones (live / ending soon), four at most. "ყველა შეთავაზება" opens /promotions with the emigrants filter already on.
import D from '../../promotions/promo-bank.json';
import { COVER } from '../../promotions/bank-offer-card';
import { deadlineText, timing, useNow } from '../../promotions/promo-card';
import { ALL_OFFERS } from '../emigrants-data.mjs';
import f from './offers.module.css';

// Two lines at most: this page already says who the offers are for, so the mortgage's title leaves it out.
const SHORT = { b7: 'შეღავათიანი იპოთეკური სესხი' };
// "Ria-ს" never breaks at its hyphen
const titleOf = o => (SHORT[o.id] ?? o.title).replace(/(\w)-(?=\S)/g, '$1-\u2060');

// The whole offer is the link: photo, title, then until when. Nothing else, the title already names the product.
function Offer({ offer: o, t }) {
  return <a className={f.offer} href={`${ALL_OFFERS}#offer-${o.id}`}>
    <span className={f.photo}><img src={COVER[o.id]} alt="" loading="lazy" decoding="async" /></span>
    <span className={f.text}>
      <h3>{titleOf(o)}</h3>
      <span className={f.time}>{t.state === 'live' ? deadlineText(o, t) : <b>{deadlineText(o, t)}</b>}</span>
    </span>
  </a>;
}

export default function Offers() {
  const now = useNow();
  const offers = D.offers.filter(o => o.segs?.includes('emigrants') && o.status !== 'done')
    .map(o => ({ o, t: timing(o, now) })).filter(({ t }) => t.state !== 'done').slice(0, 4);
  return <ul className={f.offers}>{offers.map(({ o, t }) => <li key={o.id}><Offer offer={o} t={t} /></li>)}</ul>;
}
