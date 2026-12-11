'use client';

// One modal for both და-ყა-ვი offers and partner stores, after the agency's Figma: the offer modal is the partner
// modal plus the offer's own layers. Marketing's brief decides the contents:
//   partner: logo, name, და-ყა-ვი term, Keepz (in-store), 1–2 sentence description, addresses by city (folding),
//            "გადადი მაღაზიაში" only with an online store. No timer.
//   offer:   title, body text, the deadline, addresses from the partner, the limit, the terms' main points.
//            No "How it works" (it repeats the body text).
// Top to bottom, each one shows only its own parts:
//   cover (photo / logo; status, Keepz and the term in the card's own pill) → who and where (as on the card)
//   → title → (offer) until when, one line → text
//   → addresses and (offer) terms as folding rows → (partner) offers in this store → the same two buttons.
// Each fact is said once: the term on the cover, where beside the store, what in the body, until when under it.
// Type: 21 title · 15 content · 13 notes (buttons keep the site's 16). Space: 8–12 inside a group, 24 between
// groups (one body line); a 20px edge on phones.
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Drawer } from 'vaul';
import { usePhone } from './promo-filter-sheet';
import D from './promo-dayavi.json';
import { COVER, LIMIT_URL, PhotoIcon, Row, partnerOf } from './promo-dayavi';
import { Cover, PARTNERS } from './promo-partners';
import { statusOf } from './promo-dayavi-filters';
import { Channel, MONTH, StatusPill, TermPill, Timer, countdown, logoSrc, timing } from './promo-card';
import m from './promo-dayavi.module.css';
import p$ from './promo-partners.module.css';
import x from './promo-modal.module.css';

// Placeholder body text until the API sends each offer's own (marketing's brief: title + main text).
// It says what is on offer; the term is on the cover, where beside the store, until when under the title.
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
const shops = n => `${n} მაღაზია`;

// Keep showing the last item while the sheet / dialog animates out, so it leaves with its content.
function useLast(current) {
  const [last, setLast] = useState(current);
  if (current && current !== last) setLast(current);
  return current ?? last;
}

const CloseIcon = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
const Chevron = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>;

// The frame both share: a centred dialog on larger screens, a Vaul bottom sheet on phones; body scrolls, buttons stay.
function Sheet({ open, onClose, describedBy, children }) {
  const K = usePhone() ? Drawer : Dialog;
  return <K.Root open={open} onOpenChange={o => { if (!o) onClose(); }}>
    <K.Portal>
      <K.Overlay className={m.overlay} />
      <K.Content className={m.modal} aria-describedby={describedBy}>
        {K === Drawer && <span className={m.handle} aria-hidden="true" />}
        {children(K)}
      </K.Content>
    </K.Portal>
  </K.Root>;
}

// The same two buttons on both: the store when there is an online one, then the limit.
function Actions({ url }) {
  return <div className={`${m.actions} ${x.footer}`} data-pair={url ? '' : undefined}>
    {url
      ? <a className="action" href={url} target="_blank" rel="noopener">გადადი მაღაზიაში</a>
      : <a className="action" href={LIMIT_URL}>მოითხოვე განვადების ლიმიტი</a>}
    {url
      ? <a className="action action-secondary" href={LIMIT_URL}>მიიღე ლიმიტი 12 000 ₾-მდე</a>
      : <p className={m.limit}>12 000 ₾-მდე, ნებისმიერი შემოსავლით.</p>}
  </div>;
}

// Addresses and terms are folding rows (as in the first modal): closed, they are one line each.
// Addresses: the count and cities on the row, the streets by city inside.
function Addresses({ branches }) {
  const cities = [...new Set(branches.map(b => b.city))];
  return <Row label="მისამართები" summary={`${shops(branches.length)} · ${cities.map(c => D.cities[c]).join(', ')}`}>
    {cities.map(city => <div key={city}>
      <h4>{D.cities[city]}</h4>
      <ul>{branches.filter(b => b.city === city).map(b => <li key={b.addr}>{b.addr}</li>)}</ul>
    </div>)}
  </Row>;
}

// Terms: the main points inside, no download. Only o1 has its real text so far;
// the rest get stand-in points built from their own term and end date.
const O1_TERMS = [
  'შეთავაზების პერიოდში „EA7 Emporio Armani"-ის ფიზიკურ მაღაზიებში, Keepz-ის QR ტერმინალით გადახდისას კრედო ბანკის „და-ყა-ვი" სერვისის არჩევის შემთხვევაში, მომხმარებელი ისარგებლებს ღირებულების უპროცენტოდ 6 ან 8 თვეზე დაყოფის შესაძლებლობით (ეფექტური 0%-დან), ხოლო ონლაინ, www.paradisi.ge-ზე შოპინგისას — 3-დან 10 თვემდე.',
  'შეთავაზება ვრცელდება პარტნიორის ფიზიკურ მაღაზიებში, ონლაინ პლატფორმაზე www.paradisi.ge და ითვალისწინებს მერჩანტის მიმდინარე ფასდაკლებას სრულ ასორტიმენტზე.',
  'შეთავაზების მოქმედების ვადა: 2027 წლის 14 იანვრამდე.',
];
function Terms({ offer }) {
  const [day, mon] = offer.end.split(' ');
  const points = offer.id === 'o1' ? O1_TERMS : [
    `შეთავაზება მოქმედებს ${day} ${MONTH[mon] ?? mon}.`,
    D.terms[offer.term] ? `და-ყა-ვით გადახდისას ღირებულება ${D.terms[offer.term]} ნაწილდება.` : 'გადახდა სტანდარტული განვადების პირობებით.',
    'ბანკი იტოვებს უფლებას გააგრძელოს შეთავაზების ვადა.',
  ];
  return <Row label="აქციის პირობები">
    <ol className={x.points}>{points.map(t => <li key={t}>{t}</li>)}</ol>
  </Row>;
}

// Until when, one line under the title, as the cards do it: the date first while there is time
// ("14 იანვრამდე · დარჩა 34 დღე"), the count first and coral in the last two weeks, the live hours on the last day.
function Until({ offer }) {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  const cd = now && offer.status !== 'done' ? countdown(offer, now) : null;
  const lastDay = cd && cd.d === 0;
  useEffect(() => {
    if (!lastDay) return;
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, [lastDay]);
  const [day, mon] = offer.end.split(' ');
  const date = `${day} ${MONTH[mon] ?? mon}`;
  const t = timing(offer, now);
  let lead = date, rest = cd ? `დარჩა ${cd.d} დღე` : null, tone;
  if (t.state === 'done') { lead = 'აქცია დასრულებულია'; rest = null; tone = 'done'; }
  else if (lastDay) { lead = `დარჩა ${cd.h} სთ ${cd.m} წთ`; rest = 'ბოლო დღე'; tone = 'soon'; }
  else if (t.state === 'soon') { lead = rest; rest = date; tone = 'soon'; }
  return <p className={x.until} data-tone={tone}><Timer /><span>{lead}{rest && <small> · {rest}</small>}</span></p>;
}

export function OfferSheet({ id, onClose }) {
  const current = D.offers.find(o => o.id === id);
  const offer = useLast(current);
  const p = offer ? { id: offer.partner, ...partnerOf(offer) } : null;
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  const state = offer ? timing(offer, now).state : 'live';
  const logo = p && logoSrc(p.id);
  return <Sheet open={!!current} onClose={onClose} describedBy={offer ? 'sheet-text' : undefined}>
    {K => offer && <>
      <div className={m.scroll}>
        <div className={m.modalCover} style={COVER[offer.id] ? { backgroundImage: `url(${COVER[offer.id]})` } : undefined}>
          {!COVER[offer.id] && <><PhotoIcon /><span>აქციის ფოტო</span></>}
          <K.Close className={`${m.close} ${x.close}`} aria-label="დახურვა"><CloseIcon /></K.Close>
          {/* The card's own pills: status, and Keepz with the term in one */}
          <span className={x.coverPills}>
            <StatusPill state={state} />
            <TermPill term={offer.term} keepz={p.ch !== 'online'} />
          </span>
        </div>
        <div className={`${m.content} ${x.body}`}>
          <div className={x.head}>
            <span className={x.who}>
              <span className={x.avatar} aria-hidden="true">{logo ? <img src={logo} alt="" /> : p.name.slice(0, 1)}</span>
              {p.name}
            </span>
            <Channel ch={p.ch} className={x.channel} />
          </div>
          <K.Title className={x.title}>{offer.title}</K.Title>
          <Until offer={offer} />
          <p id="sheet-text" className={x.text}>{OFFER_TEXT[offer.id]}</p>
          <div className={x.rows}>
            {p.branches.length > 0 && <Addresses branches={p.branches} />}
            <Terms offer={offer} />
          </div>
        </div>
      </div>
      <Actions url={p.url} />
    </>}
  </Sheet>;
}

// The partner's live და-ყა-ვი offers ("what can I buy here now?"), each opening its own offer.
function StoreOffers({ p, onOffer }) {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  const offers = now ? D.offers.filter(o => o.partner === p.id && statusOf(o, now) !== 'done') : [];
  if (!offers.length) return null;
  return <section className={x.section} aria-labelledby="sheet-offers">
    <h3 id="sheet-offers" className={x.sectionTitle}>აქციები ამ მაღაზიაში{' '}<small>{offers.length}</small></h3>
    <ul className={x.links}>
      {offers.map(o => {
        const [day, mon] = o.end.split(' ');
        return <li key={o.id}><button type="button" onClick={() => onOffer(o.id)}>
          <span>{o.title}<small>{day} {MONTH[mon]}</small></span><Chevron />
        </button></li>;
      })}
    </ul>
  </section>;
}

export function PartnerSheet({ id, onClose, onOffer }) {
  const p = useLast(PARTNERS.find(q => q.id === id));
  return <Sheet open={!!PARTNERS.find(q => q.id === id)} onClose={onClose} describedBy={p ? 'sheet-text' : undefined}>
    {K => p && <>
      <div className={m.scroll}>
        <Cover p={p} className={`${m.modalCover} ${p$.modalCover}`}>
          <K.Close className={`${m.close} ${x.close}`} aria-label="დახურვა"><CloseIcon /></K.Close>
          <span className={x.coverPills}><TermPill term={p.term} keepz={p.ch !== 'online'} /></span>
        </Cover>
        <div className={`${m.content} ${x.body}`}>
          <div className={x.head}>
            <K.Title className={x.name}>{p.name}</K.Title>
            <Channel ch={p.ch} className={x.channel} />
          </div>
          <p id="sheet-text" className={x.text}>{p.desc}</p>
          {p.branches.length > 0 && <div className={x.rows}><Addresses branches={p.branches} /></div>}
          <StoreOffers p={p} onOffer={onOffer} />
        </div>
      </div>
      <Actions url={p.url} />
    </>}
  </Sheet>;
}
