'use client';

// The და-ყა-ვი limit in an offer's and a shop's window: up to 12 000 ₾ in advance, for any kind of income, and the three ways to get it
// (marketing's brief; the same in every window). They are ways to choose from, not steps: no numbers.
// White tiles is on trial as the page's own (16 Dec 2026), One panel was before it; the others open by address (?limit=…) and the rest can go when Tazo says so.
import { LIMIT_URL, Row } from './promo-dayavi';
import { GlobeIcon } from './promo-card';
import { LimitCells } from './promo-swiss';
import { LimitFable } from './promo-limit-fable';
import { LimitAsk, LimitList, LimitOne, LimitRound, LimitSum } from './promo-limit-ideas';
import s from './promo-limit.module.css';

export const LIMITS = [
  { value: 'list', label: 'A · List (Shift Nudge, Fable)' },
  { value: 'sum', label: 'B · Sum and links (Fable)' },
  { value: 'ask', label: 'C · Button asks (Interface Craft)' },
  { value: 'round', label: 'D · Round, as in the app (me)' },
  { value: 'one', label: 'E · One box (me)' },
  { value: 'buttons', label: '8 · White tiles (now)' },
  { value: 'panel', label: '3 · One panel' },
  { value: 'fable', label: '1 · Fable' },
  { value: 'number', label: '2 · Big number (Shift Nudge)' },
  { value: 'fold', label: '4 · Folded (Interface Craft)' },
  { value: 'card', label: '5 · Limit card (me)' },
  { value: 'photo', label: '6 · Picture from the app (me)' },
  { value: 'rows', label: '7 · Figma, cleaned up' },
  { value: 'text', label: 'Before: plain text' },
];

const PhoneIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="3" /><path d="M10.5 18.5h3" /></svg>;
const PinIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21.500s7-6.100 7-11.500a7 7 0 0 0-14 0c0 5.400 7 11.500 7 11.500Z" /><circle cx="12" cy="10" r="2.500" /></svg>;
const Chevron = () => <svg className={s.chevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>;

const out = { target: '_blank', rel: 'noopener' };
const WAYS = [
  { short: 'ვებ-გვერდი', words: 'კრედო ბანკის ვებ-გვერდიდან', Icon: GlobeIcon, link: { href: LIMIT_URL } },
  { short: 'mycredo', words: 'mycredo მობაილ ბანკიდან', Icon: PhoneIcon, link: { href: 'https://onelink.to/mycredo', ...out } },
  { short: 'სერვისცენტრი', words: 'სასურველ სერვისცენტრში', Icon: PinIcon, link: { href: 'https://credobank.ge/contact', ...out } },
];

const Ways = ({ icons, short }) => <ul className={s.ways}>
  {WAYS.map(({ words, short: name, Icon, link }) => <li key={name}><a {...link}>{icons && <Icon />}<span>{short ? name : words}</span><Chevron /></a></li>)}
</ul>;
// data-group: one of the window's parts after the offer (promo-windows.module.css)
const Part = ({ kind, children }) => <section className={`${s.limit} ${s[kind] ?? ''}`} aria-labelledby="sheet-limit" data-group="">{children}</section>;
const TITLE = 'წინასწარ მოითხოვე და-ყა-ვის ლიმიტი';
const SUM = '12 000 ₾-მდე';

const KINDS = {
  list: LimitList,
  sum: LimitSum,
  one: LimitOne,
  ask: LimitAsk,
  round: LimitRound,
  fable: () => <div className={s.limit}><LimitFable /></div>,

  // Scale does the work: the sum is the one big thing, the rest is quiet
  number: () => <Part kind="number">
    <h3 id="sheet-limit">{SUM}</h3>
    <p>და-ყა-ვის ლიმიტი წინასწარ, ნებისმიერი ტიპის შემოსავლით</p>
    <Ways />
  </Part>,

  // One region holds what belongs together; the three ways stand side by side because they are equal
  panel: () => <Part kind="panel">
    <h3 id="sheet-limit">{TITLE}</h3>
    <p>12{' '}000 ლარამდე, ნებისმიერი ტიპის შემოსავლით</p>
    <ul className={s.three}>{WAYS.map(({ short, Icon, link }) => <li key={short}><a {...link}><Icon /><span>{short}</span></a></li>)}</ul>
  </Part>,

  // No panel: the words on white, and the three ways as the panel had them, icon over word, each a white tile with the partner thumbnail's stroke, so the one light blue button is the window's own
  buttons: () => <Part kind="buttons">
    <h3 id="sheet-limit">{TITLE}</h3>
    <p>12{' '}000 ლარამდე, ნებისმიერი ტიპის შემოსავლით</p>
    <ul className={`${s.three} ${s.tiles}`}>{WAYS.map(({ short, Icon, link }) => <li key={short}><a {...link}><Icon /><span>{short}</span></a></li>)}</ul>
  </Part>,

  // The same in the Swiss grid: the ways are cells of it
  cells: () => <Part kind="buttons">
    <h3 id="sheet-limit">{TITLE}</h3>
    <p>12{' '}000 ლარამდე, ნებისმიერი ტიპის შემოსავლით</p>
    <LimitCells ways={WAYS} />
  </Part>,

  // Said in one line; the ways come when asked for, in the same row as the addresses
  fold: () => <div className={`${s.limit} ${s.fold}`}>
    <Row label="და-ყა-ვის ლიმიტი წინასწარ" summary={`${SUM} · ნებისმიერი ტიპის შემოსავლით`}><Ways icons /></Row>
  </div>,

  // The limit as a thing you hold: და-ყა-ვი's own mark and the sum
  card: () => <Part kind="card">
    <div className={s.plate}>
      <strong>{SUM}</strong>
      <img src="/assets/dayavi/dayavi-mark.png" width="430" height="139" alt="და-ყა-ვი" />
    </div>
    <div>
      <h3 id="sheet-limit">მიიღე ლიმიტი წინასწარ</h3>
      <p>ნებისმიერი ტიპის შემოსავლით</p>
      <Ways short />
    </div>
  </Part>,

  // The app's own picture for this limit
  photo: () => <Part kind="photo">
    <img src="/assets/dayavi/limit-tile.webp" width="291" height="381" alt="" loading="lazy" />
    <div>
      <h3 id="sheet-limit">{TITLE}</h3>
      <p>12{' '}000 ლარამდე, ნებისმიერი ტიპის შემოსავლით</p>
      <p className={s.inline}>{WAYS.map(({ short, link }) => <a key={short} {...link}>{short}</a>)}</p>
    </div>
  </Part>,

  // Marketing's Figma: a gray panel with white rows, without the red numbers
  rows: () => <Part kind="rows">
    <h3 id="sheet-limit">{TITLE}</h3>
    <p>12{' '}000 ლარამდე, ნებისმიერი ტიპის შემოსავლით</p>
    <Ways icons />
  </Part>,
};

const Before = () => <section className={`${s.limit} ${s.before}`} aria-labelledby="sheet-limit">
  <p>მეტი კომფორტისთვის, წინასწარ მოითხოვე 12{' '}000 ლარამდე და-ყა-ვის ლიმიტი კრედო ბანკისგან, ნებისმიერი ტიპის შემოსავლის საფუძველზე.</p>
  <h3 id="sheet-limit">და-ყა-ვის ლიმიტის წინასწარ მიღებას შეძლებ</h3>
  <ul>
    <li>კრედო ბანკის <a {...WAYS[0].link}>ვებ-გვერდიდან</a></li>
    <li><a {...WAYS[1].link}>mycredo</a> მობაილ ბანკიდან</li>
    <li>კრედო ბანკის სასურველ <a {...WAYS[2].link}>სერვისცენტრში</a></li>
  </ul>
</section>;

export function Limit({ kind, lined }) {
  const Kind = KINDS[lined && kind === 'buttons' ? 'cells' : kind] ?? Before;
  return <Kind />;
}
