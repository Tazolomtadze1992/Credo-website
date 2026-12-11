'use client';

// და-ყა-ვის აქციები: offer cards that open in a modal (banking offers go to the lending page instead).
// Modal content and order follow marketing's W-Promo-Shopping board: cover, partner + term, title, income note,
// countdown, addresses by city, how to get the limit, offer terms, then the store / limit actions.
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import { usePhone } from './promo-filter-sheet';
import D from './promo-dayavi.json';
import s from './promotions.module.css';
import m from './promo-dayavi.module.css';
import { CardFoot, Channel, Keepz, MONTH, StatusPill, TermPill, U, WHERE, countdown, timing, useNow } from './promo-card';
import c from './promo-card.module.css';

// Moved to promo-card (shared by all three cards); re-exported for the modules that import them from here.
export { Keepz, MONTH, U, countdown, endOf } from './promo-card';

// Stand-in photos (Unsplash, hotlinked) until marketing sends each partner's campaign image.
export const COVER = {
  o1: '/promotions/dayavi-o1.jpg',
  o2: U('1626806787461-102c1bfaaea1'),  // washing machine
  o3: U('1592890288564-76628a30a657'),  // smartphone
  o4: U('1593784991251-92ded75ea290'),  // TV
  o5: U('1522336284037-91f7da073525'),  // hair dryer
  o6: U('1556911220-bff31c812dba'),     // kitchen
  o7: U('1579586337278-3befd40fd17a'),  // smartwatch
  o8: U('1493711662062-fa541adb3fc8'),  // console
  o9: U('1536353284924-9220c464e262'),  // fridge
  o10: U('1762542646947-9ec79964f738'), // shaver
  o11: U('1434493789847-2f02dc6ca35d'), // watch
  o12: U('1762341123870-d706f257a12e'), // air conditioner
  o13: U('1555041469-a586c61ea9bc'),    // sofa
  o14: U('1578844251758-2f71da64c96f'), // tyres
};
export const partnerOf = o => D.partners[o.partner] ?? { name: '', ch: 'offline', branches: [] };

export const PhotoIcon = () => <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M21 16l-5-5-6 6" /></svg>;
const Caret = ({ open }) => <svg className={m.caret} data-open={open || undefined} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// After the agency's card: photo with the status (top) and Keepz + term (bottom) on it; merchant and channel,
// the title, then the time left and ვრცლად.
export function DayaviGrid({ offers, onOpen }) {
  const now = useNow();
  return <ul className={s.grid}>
    {offers.map(o => {
      const p = partnerOf(o), t = timing(o, now);
      return <li key={o.id}>
        <button type="button" className={m.card} data-done={t.state === 'done' || undefined} onClick={() => onOpen(o.id)} aria-haspopup="dialog">
          <span className={`${m.cover} ${c.cover}`} style={COVER[o.id] ? { backgroundImage: `url(${COVER[o.id]})` } : undefined}>
            {!COVER[o.id] && <PhotoIcon />}
            <StatusPill state={t.state} />
            <TermPill term={o.term} keepz={p.ch !== 'online'} at="bottom" />
          </span>
          <span className={`${m.cardBody} ${c.body}`}>
            <span className={c.meta}><span>{p.name}</span><Channel ch={p.ch} /></span>
            <span className={`${s.cardTitle} ${c.title}`}>{o.title}</span>
            <CardFoot offer={o} t={t} />
          </span>
        </button>
      </li>;
    })}
  </ul>;
}

// The deadline as words; a live countdown only in the last 24 hours (updated each minute, not each second).
function Deadline({ offer }) {
  const [now, setNow] = useState(() => new Date());
  const cd = offer.status !== 'done' ? countdown(offer, now) : null;
  const lastDay = cd && cd.d === 0;
  useEffect(() => {
    if (!lastDay) return;
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, [lastDay]);
  if (!cd) return <dd>{offer.status === 'done' ? 'დასრულდა' : 'სრულდება დღეს'}</dd>;
  const [day, mon] = offer.end.split(' ');
  if (lastDay) return <dd data-tone="soon">დარჩა {cd.h} სთ {cd.m} წთ</dd>;
  return <dd>{day} {MONTH[mon]}<small>დარჩა {cd.d} დღე</small></dd>;
}


export function Row({ label, summary, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return <div className={m.row}>
    <button type="button" className={m.rowHead} aria-expanded={open} onClick={() => setOpen(!open)}>
      <span className={m.rowLabel}>{label}{summary && <small>{summary}</small>}</span><Caret open={open} />
    </button>
    {/* Height eases open with the caret (grid 0fr → 1fr), so the sheet grows instead of jumping. */}
    <div className={m.rowPanel} data-open={open || undefined} inert={!open}><div className={m.rowInner}><div className={m.rowBody}>{children}</div></div></div>
  </div>;
}

function Addresses({ branches }) {
  const cities = [...new Set(branches.map(b => b.city))];
  return <Row label="მისამართები" summary={`${branches.length} მაღაზია · ${cities.map(c => D.cities[c]).join(', ')}`}>
    {cities.map(c => <div key={c}>
      <h4>{D.cities[c]}</h4>
      <ul>{branches.filter(b => b.city === c).map(b => <li key={b.addr}>{b.addr}</li>)}</ul>
    </div>)}
  </Row>;
}

function Terms() {
  return <Row label="შეთავაზების პირობები">
    <p>1.1 შეთავაზების პერიოდში „EA7 Emporio Armani"-ის ფიზიკურ მაღაზიებში, Keepz-ის QR ტერმინალით გადახდისას კრედო ბანკის „და-ყა-ვი" სერვისის არჩევის შემთხვევაში, მომხმარებელი ისარგებლებს ღირებულების უპროცენტოდ 6 ან 8 თვეზე დაყოფის შესაძლებლობით (ეფექტური 0%-დან), ხოლო ონლაინ, www.paradisi.ge-ზე შოპინგისას — ღირებულების უპროცენტოდ 3-დან 10 თვემდე დაყოფის შესაძლებლობით (ეფექტური 0%-დან).</p>
    <p>1.2 შეთავაზება ვრცელდება პარტნიორის ფიზიკურ მაღაზიებში, ონლაინ პლატფორმაზე www.paradisi.ge და ითვალისწინებს მერჩანტის მიმდინარე ფასდაკლებას სრულ ასორტიმენტზე.</p>
    <p>1.3 შეთავაზების მოქმედების ვადა: 2027 წლის 14 იანვრამდე.</p>
    <p>1.4 1.3 პუნქტით გათვალისწინებული ვადების ნაწილში, ბანკი იტოვებს უფლებას გააგრძელოს „და-ყა-ვი" პირობის ვადა.</p>
  </Row>;
}

export const LIMIT_URL = 'https://lending.credo.ge/loans/loan-limits';

// Reads top to bottom as: what (cover, merchant, title), the deal at a glance (term, deadline, where),
// details on demand (addresses, terms), then the action. The limit pitch is one line under the button.
export function DayaviModal({ id, onClose }) {
  const current = D.offers.find(o => o.id === id);
  // On close the id goes to null at once, but the sheet / dialog still animates out for a moment:
  // keep showing the last offer so it leaves with its content instead of as an empty box.
  const [last, setLast] = useState(current);
  if (current && current !== last) setLast(current);
  const offer = current ?? last;
  const p = offer ? partnerOf(offer) : null;
  const online = p && p.ch !== 'offline';
  // Phones get a Vaul bottom sheet (drag down to close); larger screens a centred dialog. Same parts, same API.
  const K = usePhone() ? Drawer : Dialog;
  return <K.Root open={!!current} onOpenChange={open => { if (!open) onClose(); }}>
    <K.Portal>
      <K.Overlay className={m.overlay} />
      <K.Content className={m.modal} aria-describedby={undefined}>
        {K === Drawer && <span className={m.handle} aria-hidden="true" />}
        {offer && <>
          <div className={m.scroll}>
            <div className={m.modalCover} style={COVER[offer.id] ? { backgroundImage: `url(${COVER[offer.id]})` } : undefined}>
              {!COVER[offer.id] && <><PhotoIcon /><span>აქციის ფოტო</span></>}
              <K.Close className={m.close} aria-label="დახურვა"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></K.Close>
            </div>
            <div className={m.content}>
              <span className={m.merchant}><span className={m.logo} aria-hidden="true">{p.name.slice(0, 1)}</span>{p.name}</span>
              <K.Title className={m.title}>{offer.title}</K.Title>
              <dl className={m.facts}>
                <div><dt>განვადება</dt><dd>{D.terms[offer.term] ?? 'სტანდარტული'}</dd></div>
                <div><dt>ვადა</dt><Deadline offer={offer} /></div>
                <div><dt>სად</dt><dd>{WHERE[p.ch] ?? WHERE.offline}{p.ch !== 'online' && <Keepz />}</dd></div>
              </dl>
              {p.branches.length > 0 && <Addresses branches={p.branches} />}
              <Terms />
            </div>
          </div>
          <div className={m.actions}>
            {online
              ? <a className="action" href="#go">გადადი მაღაზიაში</a>
              : <a className="action" href={LIMIT_URL}>მოითხოვე განვადების ლიმიტი</a>}
            {/* No limit yet? The second way in is a real button (the site's secondary), not a link in a sentence. */}
            {online
              ? <a className="action action-secondary" href={LIMIT_URL}>მიიღე ლიმიტი 12 000 ₾-მდე</a>
              : <p className={m.limit}>12 000 ₾-მდე, ნებისმიერი შემოსავლით.</p>}
          </div>
        </>}
      </K.Content>
    </K.Portal>
  </K.Root>;
}
