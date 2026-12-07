'use client';

// და-ყა-ვის აქციები: offer cards that open in a modal (banking offers go to the lending page instead).
// Modal content and order follow marketing's W-Promo-Shopping board: cover, partner + term, title, income note,
// countdown, addresses by city, how to get the limit, offer terms, then the store / limit actions.
import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import D from './promo-dayavi.json';
import s from './promotions.module.css';
import m from './promo-dayavi.module.css';

const COVER = { o1: '/promotions/dayavi-o1.jpg' };
const MI = { იან: 1, თებ: 2, მარ: 3, აპრ: 4, მაი: 5, ივნ: 6, ივლ: 7, აგვ: 8, სექ: 9, ოქტ: 10, ნოე: 11, დეკ: 12 };
const MONTH = { იან: 'იანვრამდე', თებ: 'თებერვლამდე', მარ: 'მარტამდე', აპრ: 'აპრილამდე', მაი: 'მაისამდე', ივნ: 'ივნისამდე', ივლ: 'ივლისამდე', აგვ: 'აგვისტომდე', სექ: 'სექტემბრამდე', ოქტ: 'ოქტომბრამდე', ნოე: 'ნოემბრამდე', დეკ: 'დეკემბრამდე' };
const pad = n => String(n).padStart(2, '0');

// "14 იან" ends at the close of the next 14 January.
function endOf(d, now) {
  const [n, mon] = (d ?? '').split(' ');
  if (!MI[mon]) return null;
  let end = new Date(now.getFullYear(), MI[mon] - 1, parseInt(n, 10) || 1, 23, 59, 59);
  if (end < now && end.getMonth() < now.getMonth()) end = new Date(now.getFullYear() + 1, MI[mon] - 1, parseInt(n, 10) || 1, 23, 59, 59);
  return end;
}
function countdown(o, now) {
  const end = endOf(o.end, now);
  const sec = end ? Math.floor((end - now) / 1000) : 0;
  return sec > 0 ? { d: Math.floor(sec / 86400), h: Math.floor(sec % 86400 / 3600), m: Math.floor(sec % 3600 / 60), s: sec % 60 } : null;
}
const termLabel = t => (D.terms[t] ? `და-ყა-ვი ${D.terms[t]}` : 'სტანდარტული განვადება');
const partnerOf = o => D.partners[o.partner] ?? { name: '', ch: 'offline', branches: [] };

function Keepz() {
  return <span className={m.keepz}><svg width="15" height="15" viewBox="0 0 12 12" aria-hidden="true"><circle cx="2" cy="2.7" r="1.6" fill="#6A5CF5" /><circle cx="2" cy="9.3" r="1.6" fill="#6A5CF5" /><circle cx="6.3" cy="6" r="1.5" fill="#6A5CF5" /><circle cx="10" cy="2.7" r="1.5" fill="#3DBE8B" /><circle cx="10" cy="9.3" r="1.5" fill="#F2C230" /></svg>keepz</span>;
}
const PhotoIcon = () => <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M21 16l-5-5-6 6" /></svg>;
const Caret = ({ open }) => <svg className={m.caret} data-open={open || undefined} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function useDayaviOffers(needle, normalise) {
  const live = D.offers.filter(o => o.status !== 'done' && (!needle || normalise(`${o.title} ${partnerOf(o).name}`).includes(needle)));
  const done = D.offers.filter(o => o.status === 'done' && (!needle || normalise(`${o.title} ${partnerOf(o).name}`).includes(needle)));
  return [...live, ...done];
}

export function DayaviGrid({ offers, onOpen }) {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(new Date()), []);
  return <ul className={s.grid}>
    {offers.map(o => {
      const p = partnerOf(o), cd = now && o.status !== 'done' ? countdown(o, now) : null;
      const soon = cd && cd.d < 14;
      return <li key={o.id}>
        <button type="button" className={m.card} data-done={o.status === 'done' || undefined} onClick={() => onOpen(o.id)} aria-haspopup="dialog">
          <span className={m.cover} style={COVER[o.id] ? { backgroundImage: `url(${COVER[o.id]})` } : undefined}>{!COVER[o.id] && <PhotoIcon />}</span>
          <span className={m.cardBody}>
            <span className={m.partner}>{p.name}</span>
            <span className={s.cardTitle}>{o.title}</span>
            <span className={m.cardMeta}>
              <span className={m.term} data-term={o.term}>{termLabel(o.term)}</span>
              {p.ch !== 'online' && <Keepz />}
            </span>
            <span className={m.cardEnd}>
              {o.status === 'done' ? <span className={s.badge} data-tone="done">დასრულდა</span>
                : soon ? <span className={s.badge} data-tone="soon">{cd.d === 0 ? 'სრულდება დღეს' : `დარჩა ${cd.d} დღე`}</span>
                : <span>{o.end.split(' ')[0]} {MONTH[o.end.split(' ')[1]]}</span>}
            </span>
          </span>
        </button>
      </li>;
    })}
  </ul>;
}

function Countdown({ offer }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const cd = offer.status !== 'done' ? countdown(offer, now) : null;
  if (!cd) return <div className={m.box} data-row><ClockIcon /><span className={m.muted}>{offer.status === 'done' ? 'აქცია დასრულდა' : 'აქცია სრულდება დღეს'}</span></div>;
  return <div className={m.box} data-row>
    <span className={m.boxLabel}><ClockIcon />დარჩენილი დრო</span>
    <span className={m.clock} role="timer" aria-label={`დარჩა ${cd.d} დღე, ${cd.h} საათი`}>
      {[[cd.d, 'დღე'], [pad(cd.h), 'საათი'], [pad(cd.m), 'წუთი'], [pad(cd.s), 'წამი']].map(([v, l], i) => <span key={l} className={m.unitWrap}>
        {i > 0 && <span className={m.colon} aria-hidden="true">:</span>}
        <span className={m.unit} aria-hidden="true"><b>{v}</b><small>{l}</small></span>
      </span>)}
    </span>
  </div>;
}
const ClockIcon = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8.2" /><path d="M12 9v4.3l2.8 1.7" /><path d="M9 2.6h6" /></svg>;
const PinIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21.5s7-6.1 7-11.1A7 7 0 0 0 5 10.4c0 5 7 11.1 7 11.1z" /><circle cx="12" cy="10.1" r="2.6" /></svg>;

function Addresses({ branches }) {
  const [openCity, setOpenCity] = useState('');
  const cities = [...new Set(branches.map(b => b.city))];
  return <div className={m.box}>
    <h3 className={m.boxTitle}>მისამართები ({branches.length})</h3>
    <div className={m.stack}>
      {cities.map(c => {
        const list = branches.filter(b => b.city === c), open = openCity === c;
        return <div key={c} className={m.inner}>
          <button type="button" className={m.innerHead} aria-expanded={open} onClick={() => setOpenCity(open ? '' : c)}>
            <span><PinIcon />{D.cities[c]} ({list.length})</span><Caret open={open} />
          </button>
          {open && <ul className={m.addrs}>{list.map(b => <li key={b.addr}>{D.cities[c]}, {b.addr}</li>)}</ul>}
        </div>;
      })}
    </div>
  </div>;
}

function Terms() {
  const [open, setOpen] = useState(false);
  return <div className={m.box}>
    <button type="button" className={m.termsHead} aria-expanded={open} onClick={() => setOpen(!open)}>
      <h3 className={m.boxTitle}>შეთავაზების პირობები</h3><Caret open={open} />
    </button>
    {open && <div className={m.terms}>
      <p>1.1 შეთავაზების პერიოდში „EA7 Emporio Armani"-ის ფიზიკურ მაღაზიებში, Keepz-ის QR ტერმინალით გადახდისას კრედო ბანკის „და-ყა-ვი" სერვისის არჩევის შემთხვევაში, მომხმარებელი ისარგებლებს ღირებულების უპროცენტოდ 6 ან 8 თვეზე დაყოფის შესაძლებლობით (ეფექტური 0%-დან), ხოლო ონლაინ, www.paradisi.ge-ზე შოპინგისას — ღირებულების უპროცენტოდ 3-დან 10 თვემდე დაყოფის შესაძლებლობით (ეფექტური 0%-დან).</p>
      <p>1.2 შეთავაზება ვრცელდება პარტნიორის ფიზიკურ მაღაზიებში, ონლაინ პლატფორმაზე www.paradisi.ge და ითვალისწინებს მერჩანტის მიმდინარე ფასდაკლებას სრულ ასორტიმენტზე.</p>
      <p>1.3 შეთავაზების მოქმედების ვადა: 2027 წლის 14 იანვრამდე.</p>
      <p>1.4 1.3 პუნქტით გათვალისწინებული ვადების ნაწილში, ბანკი იტოვებს უფლებას გააგრძელოს „და-ყა-ვი" პირობის ვადა.</p>
    </div>}
  </div>;
}

export function DayaviModal({ id, onClose }) {
  const offer = D.offers.find(o => o.id === id);
  const p = offer ? partnerOf(offer) : null;
  const online = p && p.ch !== 'offline';
  return <Dialog.Root open={!!offer} onOpenChange={open => { if (!open) onClose(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className={m.overlay} />
      <Dialog.Content className={m.modal} aria-describedby={undefined}>
        {offer && <>
          <div className={m.scroll}>
            <div className={m.modalCover} style={COVER[offer.id] ? { backgroundImage: `url(${COVER[offer.id]})` } : undefined}>
              {!COVER[offer.id] && <><PhotoIcon /><span>აქციის ფოტო</span></>}
              <Dialog.Close className={m.close} aria-label="დახურვა"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></Dialog.Close>
            </div>
            <div className={m.content}>
              <div className={m.who}>
                <span className={m.merchant}><span className={m.logo} aria-hidden="true">{p.name.slice(0, 1)}</span>{p.name}</span>
                <span className={m.tags}>{p.ch !== 'online' && <Keepz />}<span className={m.term} data-term={offer.term}>{termLabel(offer.term)}</span></span>
              </div>
              <Dialog.Title className={m.title}>{offer.title}</Dialog.Title>
              <div className={m.box}>
                <h3 className={m.boxTitle}>ნებისმიერი შემოსავლის ტიპისთვის</h3>
                <p className={m.text}>ფიქსირებული ხელფასი არ არის აუცილებელი. მიიღება ნებისმიერი სტაბილური შემოსავალი: ანაბარი, ფულადი გზავნილი, ბიზნეს შემოსავალი, აგრო ან ტურისტული საქმიანობა, ასევე ნაღდი შემოსავალი თვითდასაქმებულისთვის.</p>
              </div>
              <Countdown offer={offer} />
              {p.branches.length > 0 && <Addresses branches={p.branches} />}
              <div className={m.box}>
                <p className={m.text}>მეტი კომფორტისთვის, წინასწარ მოითხოვე 12 000 ლარამდე და-ყა-ვის ლიმიტი კრედო ბანკისგან, ნებისმიერი ტიპის შემოსავლის საფუძველზე.</p>
              </div>
              <div className={m.box}>
                <h3 className={m.boxTitle}>და-ყა-ვის ლიმიტის წინასწარ მიღებას შეძლებ</h3>
                <ol className={m.steps}>
                  <li><span>1</span>კრედო ბანკის&nbsp;<a href="https://lending.credo.ge/loans/loan-limits">ვებ-გვერდიდან</a></li>
                  <li><span>2</span><a href="https://mycredo.ge/landing/main/authorization">mycredo</a>&nbsp;მობაილ ბანკიდან</li>
                  <li><span>3</span>კრედო ბანკის სასურველ&nbsp;<a href="/contact">სერვისცენტრში</a></li>
                </ol>
              </div>
              <Terms />
            </div>
          </div>
          <div className={m.actions}>
            {online ? <>
              <a className={m.primary} href="#go">გადადი მაღაზიაში <span aria-hidden="true">↗</span></a>
              <a className={m.secondary} href="https://lending.credo.ge/loans/loan-limits">მოითხოვე განვადების ლიმიტი</a>
            </> : <a className={m.primary} href="https://lending.credo.ge/loans/loan-limits">მოითხოვე განვადების ლიმიტი</a>}
          </div>
        </>}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
