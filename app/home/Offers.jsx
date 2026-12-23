'use client';

// Four running offers in the cards of /promotions, as on /emigrants. Here they are for everyone: first the ones picked below, then any
// other that is not only for one group, so a finished one is replaced by the next.
import D from '../promotions/promo-bank.json';
import { timing, useNow } from '../promotions/promo-card';
import { BankCards } from '../promotions/promo-cards';

const FIRST = ['b13', 'b1', 'b6', 'b0'];
const place = o => { const i = FIRST.indexOf(o.id); return i < 0 ? FIRST.length : i; };

export default function Offers() {
  const now = useNow();
  const offers = D.offers.filter(o => !o.segs?.length && o.status !== 'done' && timing(o, now).state !== 'done').sort((a, b) => place(a) - place(b)).slice(0, 4);
  return <BankCards even offers={offers} title={o => o.title.replaceAll('%-', '%\u2011')} href={o => `/promotions#offer-${o.id}`} />;
}
