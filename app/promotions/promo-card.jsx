'use client';

// What the offer cards and their windows share: the partners' logos, the term, the place and the time left; and the foot of
// the rounded banking card, which /emigrants-swiss still shows.
// Dates are "14 იან 2027" strings until the CMS sends real ones; time is worked out on the client after mount.
import { useEffect, useState } from 'react';
import D from './promo-dayavi.json';
import m from './promo-dayavi.module.css';
import c from './promo-card.module.css';

// Partner logos from each shop's own site (Beko: the Figma offer card, Alta: its Wolt store), until marketing sends
// the agreed files. A partner without one shows a shop icon.
const LOGO = {
  zoommer: 'zoommer.webp', eege: 'eege.png', iplus: 'iplus.png', senses: 'senses.svg', amboli: 'amboli.svg',
  alta: 'alta.png', ispace: 'ispace.webp', teget: 'teget.svg', itechnics: 'itechnics.svg', gorgia: 'gorgia.png', technoboom: 'technoboom.png', citrus: 'citrus.png', veli: 'veli.svg',
  extra: 'extra.svg', megatechnica: 'megatechnica.png', beko: 'beko.svg',
};
export const logoSrc = id => (LOGO[id] ? `/promotions/partners/${LOGO[id]}` : null);
// For the shared cards; `symbol`: the logo has no name in it, so the card writes it out
export const logoOf = id => ({ id, src: logoSrc(id), symbol: id === 'citrus' });
// Stand-in photos (Unsplash, hotlinked) until marketing sends the campaign images.
export const U = id => `https://images.unsplash.com/photo-${id}?w=1200&q=70&auto=format&fit=crop`;

const MI = { იან: 1, თებ: 2, მარ: 3, აპრ: 4, მაი: 5, ივნ: 6, ივლ: 7, აგვ: 8, სექ: 9, ოქტ: 10, ნოე: 11, დეკ: 12 };
const MONTH = { იან: 'იანვრამდე', თებ: 'თებერვლამდე', მარ: 'მარტამდე', აპრ: 'აპრილამდე', მაი: 'მაისამდე', ივნ: 'ივნისამდე', ივლ: 'ივლისამდე', აგვ: 'აგვისტომდე', სექ: 'სექტემბრამდე', ოქტ: 'ოქტომბრამდე', ნოე: 'ნოემბრამდე', დეკ: 'დეკემბრამდე' };
// "დასრულდა 30 ნოემბერს"
const ON = { იან: 'იანვარს', თებ: 'თებერვალს', მარ: 'მარტს', აპრ: 'აპრილს', მაი: 'მაისს', ივნ: 'ივნისს', ივლ: 'ივლისს', აგვ: 'აგვისტოს', სექ: 'სექტემბერს', ოქტ: 'ოქტომბერს', ნოე: 'ნოემბერს', დეკ: 'დეკემბერს' };
// Two weeks or less: the days left are counted; before that, the date (marketing's rule). Six days or less: red, on every
// card and in every window (marketing wrote three).
export const SOON_DAYS = 14, LAST_DAYS = 6;

// "14 იან 2027" ends at the close of that day.
export function endOf(d) {
  const [n, mon, year] = (d ?? '').split(' ');
  return MI[mon] ? new Date(Number(year), MI[mon] - 1, parseInt(n, 10) || 1, 23, 59, 59) : null;
}
// The date in words, always with its year: "2027 წლის 14 იანვრამდე" (as in marketing's terms), or with ON "… 14 იანვარს".
export function dateText(d, form = MONTH) {
  const [n, mon, year] = (d ?? '').split(' ');
  return MI[mon] ? `${year} წლის ${n} ${form[mon]}` : d;
}
export function countdown(o, now) {
  const end = endOf(o.end);
  const sec = end ? Math.floor((end - now) / 1000) : 0;
  return sec > 0 ? { d: Math.floor(sec / 86400), h: Math.floor(sec % 86400 / 3600), m: Math.floor(sec % 3600 / 60), s: sec % 60 } : null;
}

// live · soon (two weeks or less) · last (six days or less) · done. Before the clock is known, the CMS status stands.
// An offer runs to the end of its last day, so whole days left are calendar days: 0 is today, 1 is tomorrow.
export function timing(o, now) {
  if (o.status === 'done') return { state: 'done' };
  if (!now) return { state: 'live' };
  const cd = countdown(o, now);
  if (!cd) return { state: 'done' };
  return { state: cd.d <= LAST_DAYS ? 'last' : cd.d <= SOON_DAYS ? 'soon' : 'live', days: cd.d };
}

// The current time, set after mount so server and client render the same first frame.
export function useNow() {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  return now;
}

export const termText = t => (D.terms[t] ? `და-ყა-ვი ${D.terms[t]}` : 'სტანდარტული განვადება');

// The time left in words.
export const leftText = ({ days }) => (days === 0 ? 'დღეს სრულდება' : days === 1 ? 'ხვალ სრულდება' : `დარჩა ${days} დღე`);
// Until when, in one phrase: how long is left once it is close, the full date before that and after the end.
export function deadlineText(o, t) {
  if (t.state === 'done') return `დასრულდა ${dateText(o.end, ON)}`;
  return t.state === 'live' ? dateText(o.end) : leftText(t);
}

// The end of an offer, worded alike everywhere: "დარჩა 15 დღე", "დასრულდა 30 ნოემბერს"; the date until the clock is known.
export function endText(offer, t) {
  if (t.state !== 'done' && t.days != null) return leftText(t);
  return (t.state === 'done' ? deadlineText(offer, t) : dateText(offer.end)).replace(/\d+ წლის /, '');
}
// The last days turn red; the weight stays the same
export const isUrgent = t => t.state === 'last';
// The same, as the shared cards take it (components/Cards.jsx)
export const endOfOffer = (offer, t) => ({ text: endText(offer, t), urgent: isUrgent(t), ended: t.state === 'done' });

export const WHERE = { online: 'ონლაინ', offline: 'მაღაზიებში', both: 'ონლაინ და მაღაზიებში' };
export const GlobeIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
const Timer = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5" /><path d="M12 10v3.5l2 1.5M9.5 3h5M19 6.5l-1.3 1.3" /></svg>;

// Footer: the deadline. The whole card is the link, so it needs no "more" link of its own.
export function CardFoot({ offer, t }) {
  return <span className={`${m.cardEnd} ${c.foot}`}>
    <span className={c.time} data-tone={t.state}><Timer />{deadlineText(offer, t)}</span>
  </span>;
}
