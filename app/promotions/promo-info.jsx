'use client';

// The facts of an offer in its window, between the photo and the buttons: who sells it, the title and its text, then the term
// and the place (the card's lines, 16 under the text), the limit, the addresses. The days left stand on the photo, as on the card (21 Dec 2026: the card and its window say
// the same thing in the same places). 8 inside a group, 24 between groups.
import { Brand, Deadline, KeepzMark } from '../../components/Cards';
import c from '../../components/Cards.module.css';
import { Clock } from '../../components/icons';
import { WHERE, dateText, endOfOffer, endText, isUrgent, logoOf, termText } from './promo-card';
import { marked } from './promo-marks';
import m from './promo-dayavi.module.css';
import x from './promo-modal.module.css';
import w from './promo-window.module.css';
import f from './promo-info.module.css';

// "31 დეკემბრამდე", the year only when the end is most of a year away
const untilDate = (offer, t) => dateText(offer.end).replace(/^\d+ წლის /, t.days > 300 ? '$&' : '');

// The card's pill of days left, on the window's photo, with the date beside it: the window has the room the card has not
export function UntilPill({ offer, t }) {
  if (t.state === 'done') return <span className={f.pill}><Deadline {...endOfOffer(offer, t)} /></span>;
  const counted = t.days != null;
  return <span className={`${f.pill} ${w.until}`} data-urgent={(counted && isUrgent(t)) || undefined}><Clock />
    <span><span>{endText(offer, t)}</span>{counted && <>{' '}<small>· {untilDate(offer, t)}</small></>}</span>
  </span>;
}

// The term and the place in the card's two lines, with the card's icons
export const FACTS = [{ value: 'one', label: 'One line' }, { value: 'two', label: 'Two lines' }];
export const Facts = ({ term, p, lines = 'one' }) => <div className={f.facts} data-lines={lines}>
  {marked('fable', term, WHERE[p.ch], p.ch).map(r => <span key={r.text} className={c.row}>{r.icon}<span>{r.text}</span></span>)}
</div>;
export const offerTerm = offer => termText(offer.term);

export function Info({ K, offer, p, t, text, limit, addresses, lines }) {
  return <div className={`${m.content} ${x.body} ${f.info}`}>
    <div className={w.row}><Brand logo={logoOf(p.id)} name={p.name} />{p.ch !== 'online' && <KeepzMark className={w.keepz} />}</div>
    <K.Title className={x.title}>{offer.title}</K.Title>
    <p id="sheet-text" className={f.text}>{text}</p>
    <Facts term={offerTerm(offer)} p={p} lines={lines} />
    {/* the parts after the offer, together: a look in promo-windows.module.css may set them on their own ground */}
    <div data-after="">{limit}{addresses}</div>
  </div>;
}
