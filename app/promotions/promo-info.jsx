'use client';

// The facts of an offer in its window, between the photo and the buttons: who sells it, the title, the text, until when, the
// limit, the addresses. The term and the place stand on the photo. 8 inside a group, 24 between groups. Picked 16 Dec 2026.
import D from './promo-dayavi.json';
import { Brand, Deadline, KeepzMark } from '../../components/Cards';
import { Clock } from '../../components/icons';
import { WHERE, dateText, endOfOffer, endText, isUrgent, logoOf, termText } from './promo-card';
import m from './promo-dayavi.module.css';
import x from './promo-modal.module.css';
import w from './promo-window.module.css';
import f from './promo-info.module.css';

// "31 დეკემბრამდე", the year only when the end is most of a year away
const untilDate = (offer, t) => dateText(offer.end).replace(/^\d+ წლის /, t.days > 300 ? '$&' : '');

// The card's deadline, with the date beside it: the window has the room the card has not
function Until({ offer, t }) {
  if (t.state === 'done') return <p><Deadline {...endOfOffer(offer, t)} /></p>;
  const counted = t.days != null;
  return <p className={w.until} data-urgent={(counted && isUrgent(t)) || undefined}><Clock />
    <span><span>{endText(offer, t)}</span>{counted && <>{' '}<small>· {untilDate(offer, t)}</small></>}</span>
  </p>;
}

// The term and the place on the photo, white like the close button above it
export const TermsPill = ({ offer, p }) => <span className={f.pill}>{D.terms[offer.term] ?? termText(offer.term)}&nbsp;· {WHERE[p.ch]}</span>;

export function Info({ K, offer, p, t, text, limit, addresses }) {
  return <div className={`${m.content} ${x.body} ${f.info}`} data-end={addresses ? undefined : ''}>
    <div className={w.row}><Brand logo={logoOf(p.id)} name={p.name} />{p.ch !== 'online' && <KeepzMark />}</div>
    <K.Title className={x.title}>{offer.title}</K.Title>
    <p id="sheet-text" className={f.text}>{text}</p>
    <div className={f.gap}><Until offer={offer} t={t} /></div>
    {limit}
    {addresses}
  </div>;
}
