'use client';

// პარტნიორი მაღაზიები: "where can I pay with და-ყა-ვი?" (the აქციები tab answers "what is on offer right now?").
// Marketing's brief: the card shows the agreed logo, name, the general და-ყა-ვი term, the channel
// and Keepz for in-store partners; no dates, status, phones or hours. The panel adds a 1–2 sentence description,
// branches grouped by city (each city folds), and "მაღაზიაში გადასვლა" only when the partner sells online. No timer.
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import { usePhone } from './promo-filter-sheet';
import { LIMIT_URL, Row } from './promo-dayavi';
import { Channel, Keepz, MONTH, TermPill, logoSrc, termText } from './promo-card';
import c from './promo-card.module.css';
import { statusOf } from './promo-dayavi-filters';
import D from './promo-dayavi.json';
import s from './promotions.module.css';
import m from './promo-dayavi.module.css';
import p$ from './promo-partners.module.css';

export const PARTNERS = Object.entries(D.partners).map(([id, p]) => ({ id, ...p }));
const shops = n => `${n} მაღაზია`;

// The cover is the partner's logo on a soft field (as in the agency's partner cards).
export function Cover({ p, className, children }) {
  return <span className={className}>
    {logoSrc(p.id)
      ? <img className={p$.logoImg} src={logoSrc(p.id)} alt="" />
      : <span className={p$.wordmark} style={{ color: p.color }} aria-hidden="true">{p.name}</span>}
    {children}
  </span>;
}

export function PartnerGrid({ partners, onOpen }) {
  return <ul className={s.grid}>
    {partners.map(p => <li key={p.id}>
      <button type="button" className={m.card} onClick={() => onOpen(p.id)} aria-haspopup="dialog">
        <Cover p={p} className={`${m.cover} ${c.cover} ${p$.cover}`}><TermPill term={p.term} keepz={p.ch !== 'online'} /></Cover>
        <span className={`${m.cardBody} ${p$.body}`}>
          <span className={s.cardTitle}>{p.name}</span>
          <Channel ch={p.ch} />
        </span>
      </button>
    </li>)}
  </ul>;
}

// Branches by city; one city opens by default, several start folded.
function Branches({ p }) {
  const cities = [...new Set(p.branches.map(b => b.city))];
  return <section className={p$.section} aria-labelledby="partner-branches">
    <h3 id="partner-branches" className={p$.sectionTitle}>მისამართები{' '}<small>{shops(p.branches.length)}</small></h3>
    <div className={p$.cities}>
      {cities.map(c => {
        const list = p.branches.filter(b => b.city === c);
        return <Row key={c} label={D.cities[c]} summary={shops(list.length)} defaultOpen={cities.length === 1}>
          <ul>{list.map(b => <li key={b.addr}>{b.addr}</li>)}</ul>
        </Row>;
      })}
    </div>
  </section>;
}

// The partner's live და-ყა-ვი offers, each opening its own modal on the აქციები tab.
function Offers({ p, onOffer }) {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  const offers = now ? D.offers.filter(o => o.partner === p.id && statusOf(o, now) !== 'done') : [];
  if (!offers.length) return null;
  return <section className={p$.section} aria-labelledby="partner-offers">
    <h3 id="partner-offers" className={p$.sectionTitle}>მიმდინარე აქციები{' '}<small>{offers.length}</small></h3>
    <ul className={p$.offers}>
      {offers.map(o => {
        const [day, mon] = o.end.split(' ');
        return <li key={o.id}><button type="button" onClick={() => onOffer(o.id)}>
          <span>{o.title}<small>{day} {MONTH[mon]}</small></span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button></li>;
      })}
    </ul>
  </section>;
}

export function PartnerModal({ id, onClose, onOffer }) {
  const current = PARTNERS.find(p => p.id === id);
  // Keep the last partner while the dialog animates out, so it leaves with its content.
  const [last, setLast] = useState(current);
  if (current && current !== last) setLast(current);
  const p = current ?? last;
  const K = usePhone() ? Drawer : Dialog;
  return <K.Root open={!!current} onOpenChange={open => { if (!open) onClose(); }}>
    <K.Portal>
      <K.Overlay className={m.overlay} />
      <K.Content className={m.modal} aria-describedby={p ? 'partner-desc' : undefined}>
        {K === Drawer && <span className={m.handle} aria-hidden="true" />}
        {p && <>
          <div className={m.scroll}>
            <Cover p={p} className={`${m.modalCover} ${p$.modalCover}`}>
              <K.Close className={m.close} aria-label="დახურვა"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></K.Close>
            </Cover>
            <div className={m.content}>
              <K.Title className={p$.name}>{p.name}</K.Title>
              <div className={p$.meta}>
                <span className={m.term} data-term={p.term}>{termText(p.term)}</span>
                {p.ch !== 'online' && <Keepz />}
              </div>
              <p id="partner-desc" className={p$.desc}>{p.desc}</p>
              <Channel ch={p.ch} as="p" className={`${c.channel} ${p$.channelLine}`} />
              {p.branches.length > 0 && <Branches p={p} />}
              <Offers p={p} onOffer={onOffer} />
            </div>
          </div>
          <div className={m.actions}>
            {/* The store link comes from the CMS; with none, there is no store button. */}
            {p.url
              ? <a className="action" href={p.url} target="_blank" rel="noopener">მაღაზიაში გადასვლა</a>
              : <a className="action" href={LIMIT_URL}>მოითხოვე განვადების ლიმიტი</a>}
            {p.url
              ? <a className="action action-secondary" href={LIMIT_URL}>მიიღე ლიმიტი 12 000 ₾-მდე</a>
              : <p className={m.limit}>12 000 ₾-მდე, ნებისმიერი შემოსავლით.</p>}
          </div>
        </>}
      </K.Content>
    </K.Portal>
  </K.Root>;
}
