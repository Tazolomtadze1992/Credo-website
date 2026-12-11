'use client';

// Special offers (spec #3): the banking offers tagged for emigrants in the shared offers data, only the running
// ones (live / ending soon). "ყველა შეთავაზება" opens /promotions with the emigrants filter already on.
import D from '../../promotions/promo-bank.json';
import { BankOfferCard } from '../../promotions/bank-offer-card';
import { timing, useNow } from '../../promotions/promo-card';
import c from '../../promotions/promo-card.module.css';
import x from './sections.module.css';

export const ALL_OFFERS = '/promotions?filter=emigrants';

export default function Offers() {
  const now = useNow();
  const offers = D.offers.filter(o => o.segs?.includes('emigrants') && o.status !== 'done')
    .map(o => ({ o, t: timing(o, now) })).filter(({ t }) => t.state !== 'done');
  return <ul className={`${c.tokens} ${x.offers}`}>
    {offers.map(({ o, t }) => <li key={o.id}><BankOfferCard offer={o} t={t} href={`${ALL_OFFERS}#offer-${o.id}`} /></li>)}
  </ul>;
}
