'use client';

// Fills the shared cards (components/Cards.jsx) with the offers of the three tabs.
// Each fact stands once: a partner's logo is its name, and the tab already says და-ყა-ვი, so the term is only its months.
import { Fragment } from 'react';
import { CardList, DayaviCard, OfferCard, PartnerCard } from '../../components/Cards';
import { COVER as BANK_COVER } from './bank-offer-card';
import D from './promo-dayavi.json';
import { COVER as DAYAVI_COVER, partnerOf } from './promo-dayavi';
import { WHERE, endOfOffer, logoOf, termText, timing, useNow } from './promo-card';

// `href` and `title` can be changed by a page that shows a few of them (/emigrants)
export function BankCards({ offers, even, href = o => `#offer-${o.id}`, title = o => o.title }) {
  const now = useNow();
  return <CardList even={even}>{offers.map(o => <OfferCard key={o.id} href={href(o)} title={title(o)} photo={BANK_COVER[o.id]} end={endOfOffer(o, timing(o, now))} />)}</CardList>;
}

export function DayaviCards({ offers, onOpen }) {
  const now = useNow();
  return <CardList>{offers.map(o => {
    const p = partnerOf(o);
    return <DayaviCard key={o.id} onOpen={() => onOpen(o.id)} title={o.title} photo={DAYAVI_COVER[o.id]} logo={logoOf(o.partner)} shop={p.name}
      keepz={p.ch !== 'online'} terms={[D.terms[o.term] ?? termText(o.term), WHERE[p.ch]]} end={endOfOffer(o, timing(o, now))} />;
  })}</CardList>;
}

// `insert` puts a card of another kind among the shops.
export function PartnerCards({ partners, onOpen, insert }) {
  const cards = partners.map(p => <PartnerCard key={p.id} onOpen={() => onOpen(p.id)} shop={p.name} logo={logoOf(p.id)} keepz={p.ch !== 'online'} terms={[termText(p.term), WHERE[p.ch]]} />);
  if (insert) cards.splice(Math.min(insert.at, partners.length - 1), 0, <Fragment key="insert">{insert.node}</Fragment>);
  return <CardList>{cards}</CardList>;
}
