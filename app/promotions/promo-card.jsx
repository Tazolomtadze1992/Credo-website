'use client';

// The parts all three offer cards share, after the agency's Figma cards: the pill on the cover (და-ყა-ვი term with
// Keepz), the channel, and a footer with the deadline, the one place a card says until when.
// Dates are "14 იან 2027" strings until the CMS sends real ones; time is worked out on the client after mount.
import { useEffect, useState } from 'react';
import D from './promo-dayavi.json';
import m from './promo-dayavi.module.css';
import c from './promo-card.module.css';

// Partner logos from each shop's own site (Beko: the Figma offer card, Alta: its Wolt store), until marketing sends
// the agreed files. A partner without one shows a shop icon.
export const LOGO = {
  zoommer: 'zoommer.webp', eege: 'eege.png', iplus: 'iplus.png', senses: 'senses.svg', amboli: 'amboli.svg',
  alta: 'alta.png', ispace: 'ispace.webp', teget: 'teget.svg', itechnics: 'itechnics.svg', gorgia: 'gorgia.png', technoboom: 'technoboom.png', citrus: 'citrus.png', veli: 'veli.svg',
  extra: 'extra.svg', megatechnica: 'megatechnica.png', beko: 'beko.svg',
};
export const logoSrc = id => (LOGO[id] ? `/promotions/partners/${LOGO[id]}` : null);
// The partner's logo in a circle, beside its name on the offer card and in the offer modal.
export function PartnerLogo({ id }) {
  const src = logoSrc(id);
  return <span className={c.logo} aria-hidden="true">{src ? <img src={src} alt="" /> : <StoreIcon size={18} />}</span>;
}

// Stand-in photos (Unsplash, hotlinked) until marketing sends the campaign images.
export const U = id => `https://images.unsplash.com/photo-${id}?w=1200&q=70&auto=format&fit=crop`;

const MI = { იან: 1, თებ: 2, მარ: 3, აპრ: 4, მაი: 5, ივნ: 6, ივლ: 7, აგვ: 8, სექ: 9, ოქტ: 10, ნოე: 11, დეკ: 12 };
const MONTH = { იან: 'იანვრამდე', თებ: 'თებერვლამდე', მარ: 'მარტამდე', აპრ: 'აპრილამდე', მაი: 'მაისამდე', ივნ: 'ივნისამდე', ივლ: 'ივლისამდე', აგვ: 'აგვისტომდე', სექ: 'სექტემბრამდე', ოქტ: 'ოქტომბრამდე', ნოე: 'ნოემბრამდე', დეკ: 'დეკემბრამდე' };
// "დასრულდა 30 ნოემბერს"
const ON = { იან: 'იანვარს', თებ: 'თებერვალს', მარ: 'მარტს', აპრ: 'აპრილს', მაი: 'მაისს', ივნ: 'ივნისს', ივლ: 'ივლისს', აგვ: 'აგვისტოს', სექ: 'სექტემბერს', ოქტ: 'ოქტომბერს', ნოე: 'ნოემბერს', დეკ: 'დეკემბერს' };
// Marketing's deadline rule: the days left from two weeks, coral for the last three days; before that, the date.
export const SOON_DAYS = 14, LAST_DAYS = 3;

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

// live · soon (two weeks or less) · last (three days or less) · done. Before the clock is known, the CMS status stands.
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

export function Keepz() {
  return <span className={m.keepz}><svg width="15" height="15" viewBox="0 0 12 12" aria-hidden="true"><circle cx="2" cy="2.7" r="1.6" fill="#6A5CF5" /><circle cx="2" cy="9.3" r="1.6" fill="#6A5CF5" /><circle cx="6.3" cy="6" r="1.5" fill="#6A5CF5" /><circle cx="10" cy="2.7" r="1.5" fill="#3DBE8B" /><circle cx="10" cy="9.3" r="1.5" fill="#F2C230" /></svg>keepz</span>;
}

export const termText = t => (D.terms[t] ? `და-ყა-ვი ${D.terms[t]}` : 'სტანდარტული განვადება');

// Keepz and the term in one pill, Keepz first, wherever Keepz takes it; else the term alone.
export function TermPill({ term, keepz, at = 'top' }) {
  return <span className={c.pill} data-at={at}>
    {keepz && <><Keepz /><span className={c.sep} aria-hidden="true" /></>}
    {termText(term)}
  </span>;
}

// Keepz alone, on a partner's cover (its term is in the card's text).
export const KeepzPill = () => <span className={c.pill} data-at="top"><Keepz /></span>;

// The time left in words.
export const leftText = ({ days }) => (days === 0 ? 'დღეს სრულდება' : days === 1 ? 'ხვალ სრულდება' : `დარჩა ${days} დღე`);
// Until when, in one phrase: how long is left once it is close, the full date before that and after the end.
export function deadlineText(o, t) {
  if (t.state === 'done') return `დასრულდა ${dateText(o.end, ON)}`;
  return t.state === 'live' ? dateText(o.end) : leftText(t);
}

export const WHERE = { online: 'ონლაინ', offline: 'მაღაზიებში', both: 'ონლაინ და მაღაზიებში' };
const GlobeIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
export const StoreIcon = ({ size = 15, stroke = 1.7 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" /><path d="M5.5 12.5V20h13v-7.5M10 20v-4.5h4V20" /></svg>;
export function Channel({ ch, as: Tag = 'span', className = c.channel }) {
  return <Tag className={className}>{ch === 'online' ? <GlobeIcon /> : <StoreIcon />}{WHERE[ch]}</Tag>;
}

export const Timer = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5" /><path d="M12 10v3.5l2 1.5M9.5 3h5M19 6.5l-1.3 1.3" /></svg>;

// Footer: the deadline. The whole card is the link, so it needs no "more" link of its own.
export function CardFoot({ offer, t }) {
  return <span className={`${m.cardEnd} ${c.foot}`}>
    <span className={c.time} data-tone={t.state}><Timer />{deadlineText(offer, t)}</span>
  </span>;
}
