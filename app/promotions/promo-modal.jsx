'use client';

// One modal for both და-ყა-ვი offers and partner stores, after the agency's Figma: the offer modal is the partner
// modal plus the offer's own layers. Marketing's brief decides the contents:
//   partner: logo, name, და-ყა-ვი term, Keepz (in-store), 1–2 sentence description, addresses by city (folding),
//            the limit (their 15 Dec file), "იყიდე ონლაინ" only with an online store. No timer.
//   offer:   title, body text, the deadline, addresses from the partner, the limit. No terms (the bank's review).
//            No "How it works" (it repeats the body text).
// Top to bottom, each one shows only its own parts:
//   cover (photo with the term and the place in a pill / logo) → who, with Keepz (as on the card)
//   → title → text → (offer) until when, one line → the ways to a limit
//   → (partner) offers in this store → addresses as a folding row → (partner) the same ways to a limit → the same two buttons.
// Each fact is said once: the term and the place on the cover, what in the body, until when under it.
// Type: 21 title · 15 content · 13 notes (buttons keep the site's 16). Space: 8–12 inside a group, 40 between
// groups (one body line); a 20px edge on phones.
import { useEffect, useRef, useState } from 'react';
import Button from '../../components/Button';
import D from './promo-dayavi.json';
import { COVER, LIMIT_URL, PhotoIcon, Row, partnerOf } from './promo-dayavi';
import { Cover, PARTNERS } from './promo-partners';
import { statusOf } from './promo-dayavi-filters';
import { CloseIcon, Sheet } from './promo-sheet';
import { KeepzMark } from '../../components/Cards';
import { endText, isUrgent, termText, timing } from './promo-card';
import { Facts, Info, UntilPill } from './promo-info';
import { Limit } from './promo-limit';
import { AskButton } from './promo-limit-ideas';
import { Places } from './promo-addresses';
import { LINED_WINDOW } from './promo-swiss';
import { windowClass } from './promo-windows';
import m from './promo-dayavi.module.css';
import x from './promo-modal.module.css';
import w from './promo-window.module.css';

// The card opened up: the photo from edge to edge and always in view (23 Dec 2026), the card's own rows and type scroll under it
const WINDOW = `${w.card} ${w.full}`;
const classOf = (lined, look) => [WINDOW, lined && LINED_WINDOW, windowClass[look]].filter(Boolean).join(' ');

// Placeholder body text until the API sends each offer's own (marketing's brief: title + main text).
// It says what is on offer; the term and the place are on the cover, until when under the text.
const OFFER_TEXT = {
  o1: 'EA7 Emporio Armani-ის ტანსაცმელი, ფეხსაცმელი და აქსესუარები უპროცენტოდ, მაღაზიის მიმდინარე ფასდაკლებით სრულ ასორტიმენტზე.',
  o2: 'Beko-ს სარეცხი მანქანები 20%-იანი ფასდაკლებით, დარჩენილი თანხის თვეებზე განაწილებით.',
  o3: 'ახალი სმარტფონები iSpace-ის მაღაზიებში, ფასის თვეებზე განაწილებით.',
  o4: 'იყიდე ორი ტელევიზორი და მეორე ნახევარ ფასად მიიღე.',
  o5: 'თმის საშრობები, უთოები და სტაილერები 15%-იანი ფასდაკლებით.',
  o6: 'ქურები, ღუმელები და სამზარეულოს სხვა ტექნიკა Gorgia-ს მაღაზიებში.',
  o7: 'სმარტ საათები Citrus-ში, ფასის თვეებზე განაწილებით, დამატებითი ხარჯის გარეშე.',
  o8: 'PlayStation, Xbox და Nintendo კონსოლები და აქსესუარები Veli.store-ზე.',
  o9: 'მაცივრები ზამთრის ფასებით Extra.ge-ზე.',
  o10: 'შერჩეული ტექნიკის ყიდვისას საპარსს საჩუქრად მიიღებ.',
  o11: 'Apple Watch და სხვა სმარტ საათები iPlus-ის მაღაზიებში.',
  o12: 'კონდიციონერები ყველა ზომის ოთახისთვის Megatechnica-ს მაღაზიებში.',
  o13: 'დივნები, საწოლები და ლეიბები Amboli-ს მაღაზიებში.',
  o14: 'ზამთრისა და ზაფხულის საბურავები Teget Motors-ში, სეზონურ ფასად.',
};
// A campaign banner with its subject off centre needs its own crop in the small square.
const THUMB_CROP = { o1: { backgroundSize: 'auto 150%', backgroundPosition: '75% 32%' } };
const shops = n => `${n} მაღაზია`;

// Keep showing the last item while the sheet / dialog animates out, so it leaves with its content.
function useLast(current) {
  const [last, setLast] = useState(current);
  if (current && current !== last) setLast(current);
  return current ?? last;
}

const Chevron = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>;

// The same two buttons on both, side by side in the site's secondary style (the bank's review): the store when there
// is an online one, then the limit.
function Actions({ url, over, ask }) {
  return <div className={`${m.actions} ${x.footer}`} data-pair={url ? '' : undefined} data-over={over || undefined}>
    {url && <Button variant="secondary" href={url} target="_blank" rel="noopener">იყიდე ონლაინ</Button>}
    {ask ? <AskButton /> : <Button variant="secondary" href={LIMIT_URL}>მოითხოვე ლიმიტი</Button>}
  </div>;
}

// The window's photo or logo (`cover`), its scrolling part and its buttons: only the middle scrolls. Groups are set apart by space, not lines; over the
// buttons the content fades out, and only while there is more of it under them.
function Frame({ cover, url, ask, children }) {
  const [over, setOver] = useState(false);
  const scroller = useRef(null), end = useRef(null);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setOver(!e.isIntersecting), { root: scroller.current, rootMargin: '0px 0px -6px' });
    seen.observe(end.current);
    return () => seen.disconnect();
  }, []);
  return <>
    {cover}
    <div ref={scroller} className={`${m.scroll} ${x.scroller}`}>{children}<div ref={end} className={x.end} /></div>
    <Actions url={url} over={over} ask={ask} />
  </>;
}

// Addresses are a folding row (as in the first modal): the count and cities on the row, the streets by city inside.
function Addresses({ branches }) {
  const cities = [...new Set(branches.map(b => b.city))];
  return <Row label="მისამართები" summary={`${shops(branches.length)} · ${cities.map(c => D.cities[c]).join(', ')}`}>
    {cities.map(city => <div key={city}>
      <h4>{D.cities[city]}</h4>
      <ul>{branches.filter(b => b.city === city).map(b => <li key={b.addr}>{b.addr}</li>)}</ul>
    </div>)}
  </Row>;
}

// ?where=… the ideas for this block (promo-addresses.jsx)
const Where = ({ p, kind }) => (kind === 'now' ? <div className={x.rows} data-group="fold"><Addresses branches={p.branches} /></div> : <Places p={p} kind={kind} />);

export function OfferSheet({ id, onClose, limit = 'buttons', where = 'now', lined, look = 'now', lines }) {
  const current = D.offers.find(o => o.id === id);
  const offer = useLast(current);
  const p = offer ? { id: offer.partner, ...partnerOf(offer) } : null;
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  const t = offer ? timing(offer, now) : null;
  return <Sheet open={!!current} onClose={onClose} describedBy={offer ? 'sheet-text' : undefined} overlayClassName={w.shade} className={classOf(lined, look)}>
    {K => offer && <Frame url={p.url} ask={limit === 'ask'} cover={
        <div className={`${m.modalCover} ${w.photo}`} style={COVER[offer.id] ? { backgroundImage: `url(${COVER[offer.id]})` } : undefined}>
          {!COVER[offer.id] && <><PhotoIcon /><span>აქციის ფოტო</span></>}
          <K.Close className={`${m.close} ${x.close}`} aria-label="დახურვა"><CloseIcon /></K.Close>
          <UntilPill offer={offer} t={t} />
        </div>}>
        <Info K={K} offer={offer} p={p} t={t} text={OFFER_TEXT[offer.id]} limit={<Limit kind={limit} lined={lined} />} addresses={p.branches.length > 0 && <Where p={p} kind={where} />} lines={lines} />
    </Frame>}
  </Sheet>;
}

// The partner's live და-ყა-ვი offers ("what can I buy here now?"), each opening its own offer.
function StoreOffers({ p, onOffer }) {
  // Only ever drawn in an open window, never on the server, so the clock is known from the first frame.
  const [now] = useState(() => new Date());
  const offers = D.offers.filter(o => o.partner === p.id && statusOf(o, now) !== 'done');
  if (!offers.length) return null;
  return <section className={x.section} aria-labelledby="sheet-offers" data-group="">
    <h3 id="sheet-offers" className={x.sectionTitle}>აქციები ამ მაღაზიაში</h3>
    <ul className={x.links}>
      {offers.map(o => { const t = timing(o, now); return <li key={o.id}><button type="button" onClick={() => onOffer(o.id)}>
          {/* The offer's own photo: the shop's logo is already the cover above */}
          <i className={x.thumb} style={COVER[o.id] ? { backgroundImage: `url(${COVER[o.id]})`, ...THUMB_CROP[o.id] } : undefined} aria-hidden="true">{!COVER[o.id] && <PhotoIcon />}</i>
          <span>{o.title}<small data-urgent={isUrgent(t) || undefined}>{endText(o, t)}</small></span><Chevron />
        </button></li>; })}
    </ul>
  </section>;
}

export function PartnerSheet({ id, onClose, onOffer, limit = 'buttons', where = 'now', lined, look = 'now', lines }) {
  const p = useLast(PARTNERS.find(q => q.id === id));
  return <Sheet open={!!PARTNERS.find(q => q.id === id)} onClose={onClose} describedBy={p ? 'sheet-text' : undefined} overlayClassName={w.shade} className={classOf(lined, look)}>
    {K => p && <Frame url={p.url} ask={limit === 'ask'} cover={
        <Cover p={p} className={`${m.modalCover} ${w.photo} ${w.logo}`}>
          <K.Close className={`${m.close} ${x.close}`} aria-label="დახურვა"><CloseIcon /></K.Close>
        </Cover>}>
        <div className={`${m.content} ${x.body}`} data-end="">
          <div className={x.head}>
            <K.Title className={x.name}>{p.name}</K.Title>
            {p.ch !== 'online' && <KeepzMark className={w.keepz} />}
          </div>
          <p id="sheet-text" className={x.text}>{p.desc}</p>
          <Facts term={termText(p.term)} p={p} lines={lines} />
          <div data-after="">
            <StoreOffers p={p} onOffer={onOffer} />
            {p.branches.length > 0 && <Where p={p} kind={where} />}
            <Limit kind={limit} lined={lined} />
          </div>
        </div>
    </Frame>}
  </Sheet>;
}
