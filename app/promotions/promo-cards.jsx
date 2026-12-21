'use client';

// Fills the shared cards (components/Cards.jsx) with the offers of the three tabs.
// Each fact stands once: a partner's logo is its name. The term keeps და-ყა-ვი before its months, as "10 თვემდე" alone was unclear (21 Dec 2026).
import { Fragment } from 'react';
import { CardList, DayaviCard, OfferCard, PartnerCard } from '../../components/Cards';
import { COVER as BANK_COVER } from './bank-offer-card';
import { COVER as DAYAVI_COVER, partnerOf } from './promo-dayavi';
import { WHERE, endOfOffer, logoOf, termText, timing, useNow } from './promo-card';
import { marked } from './promo-marks';

// `href` and `title` can be changed by a page that shows a few of them (/emigrants); `className` goes to the list, `card` to each card
export function BankCards({ offers, even, className, card, href = o => `#offer-${o.id}`, title = o => o.title }) {
  const now = useNow();
  return <CardList even={even} className={className}>{offers.map(o => <OfferCard key={o.id} {...card} href={href(o)} title={title(o)} photo={BANK_COVER[o.id]} end={endOfOffer(o, timing(o, now))} />)}</CardList>;
}

export function DayaviCards({ offers, onOpen, className, card, marks }) {
  const now = useNow();
  return <CardList className={className}>{offers.map(o => {
    const p = partnerOf(o);
    return <DayaviCard key={o.id} {...card} onOpen={() => onOpen(o.id)} title={o.title} photo={DAYAVI_COVER[o.id]} logo={logoOf(o.partner)} shop={p.name}
      keepz={p.ch !== 'online'} terms={[termText(o.term), WHERE[p.ch]]} rows={marked(marks, termText(o.term), WHERE[p.ch], p.ch)} end={endOfOffer(o, timing(o, now))} endOnPhoto />;
  })}</CardList>;
}

// `insert` puts a card of another kind among the shops.
export function PartnerCards({ partners, onOpen, insert, className, card, marks }) {
  const cards = partners.map(p => <PartnerCard key={p.id} {...card} onOpen={() => onOpen(p.id)} shop={p.name} logo={logoOf(p.id)} keepz={p.ch !== 'online'} terms={[termText(p.term), WHERE[p.ch]]} rows={marked(marks, termText(p.term), WHERE[p.ch], p.ch)} />);
  if (insert) cards.splice(Math.min(insert.at, partners.length - 1), 0, <Fragment key="insert">{insert.node}</Fragment>);
  return <CardList className={className}>{cards}</CardList>;
}
