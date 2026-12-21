'use client';

// Icons for the term and the place on the და-ყა-ვი and shop cards, beside the clock of the days left (21 Dec 2026: marketing asked).
// Set 1 (calendar, globe, shop) is the default since 21 Dec 2026; its switch left DialKit the same day; the others open by address only (?marks=…), ?marks=now has none. Paths are Central Icons,
// square outlined, stroke 1.5, the set the clock comes from (components/icons.jsx), drawn at 14 like it.
import { useId } from 'react';
import c from '../../components/Cards.module.css';

const I = {
  calendar: [{"d":"M3.75 4.75H20.25V20.25H3.75V4.75Z","cap":"square"},{"d":"M3.75 9.75H20.25","cap":"square","join":"round"},{"d":"M7.75 4.75V2.75","cap":"square","join":"round"},{"d":"M16.25 4.75V2.75","cap":"square","join":"round"}],
  globe: [{"d":"M21.25 12C21.25 17.1086 17.1086 21.25 12 21.25C6.89137 21.25 2.75 17.1086 2.75 12C2.75 6.89137 6.89137 2.75 12 2.75C17.1086 2.75 21.25 6.89137 21.25 12Z","cap":"square"},{"d":"M12 21C9.79086 21 8 16.9706 8 12C8 7.02944 9.79086 3 12 3C14.2091 3 16 7.02944 16 12C16 16.9706 14.2091 21 12 21Z","cap":"square"},{"d":"M21 12H3","cap":"square"}],
  store: [{"d":"M3.75 10.5V20.25H20.25V10.5","cap":"square"},{"d":"M14.6173 3.75H9.49961L9.20073 8.23319C9.09189 9.86584 10.3868 11.25 12.0231 11.25C13.6419 11.25 14.9305 9.89404 14.8481 8.27736L14.6173 3.75Z"},{"d":"M9.49958 3.75H3.74958L3.20245 7.85351C2.96265 9.65196 4.37099 11.25 6.18536 11.25C7.76475 11.25 9.08122 10.0255 9.18628 8.44956L9.49958 3.75Z"},{"d":"M20.1734 3.75H14.6182L14.8568 8.43099C14.9373 10.0106 16.2415 11.25 17.8232 11.25C19.6315 11.25 21.0203 9.64764 20.7632 7.85761L20.1734 3.75Z"}],
  storeDoor: [{"d":"M3.75 10.5V20.25H10V15.25H14V20.25H20.25V10.5","cap":"square"},{"d":"M14.6173 3.75H9.49961L9.20073 8.23319C9.09189 9.86584 10.3868 11.25 12.0231 11.25C13.6419 11.25 14.9305 9.89404 14.8481 8.27736L14.6173 3.75Z"},{"d":"M9.49958 3.75H3.74958L3.20245 7.85351C2.96265 9.65196 4.37099 11.25 6.18536 11.25C7.76475 11.25 9.08122 10.0255 9.18628 8.44956L9.49958 3.75Z"},{"d":"M20.1734 3.75H14.6182L14.8568 8.43099C14.9373 10.0106 16.2415 11.25 17.8232 11.25C19.6315 11.25 21.0203 9.64764 20.7632 7.85761L20.1734 3.75Z"}],
  bag: [{"d":"M15.25 7.75V6C15.25 4.20507 13.7949 2.75 12 2.75C10.2051 2.75 8.75 4.20507 8.75 6V7.75M6.25 7.75H17.75L19.75 21.25H4.25L6.25 7.75Z","cap":"square"}],
  card: [{"d":"M2.75 9.75005V19.2461H21.2461V9.75005M2.75 9.75005V4.75293H21.2422C21.247 6.41863 21.2461 8.08434 21.2461 9.75005M2.75 9.75005H21.2461","cap":"round"}],
  laptop: [{"d":"M0.75 16.75H23.25V18.25C23.25 19.3546 22.3546 20.25 21.25 20.25H2.75C1.64543 20.25 0.75 19.3546 0.75 18.25V16.75Z","cap":"square"},{"d":"M21.25 16.75V4.75C21.25 4.19772 20.8023 3.75 20.25 3.75H3.75C3.19772 3.75 2.75 4.19772 2.75 4.75V16.75","cap":"square"}],
  pin: [{"d":"M14.75 10C14.75 11.5188 13.5188 12.75 12 12.75C10.4812 12.75 9.25 11.5188 9.25 10C9.25 8.48122 10.4812 7.25 12 7.25C13.5188 7.25 14.75 8.48122 14.75 10Z"},{"d":"M19.25 10C19.25 16.0755 12 21.3929 12 21.3929C12 21.3929 4.75 16.0755 4.75 10C4.75 5.99594 7.99594 2.75 12 2.75C16.0041 2.75 19.25 5.99594 19.25 10Z"}],
  browser: [{"d":"M21.25 12.25V4.75H2.75V20.25H12.25M22 17.1538L15 15L17.1538 22L18.7692 18.7692L22 17.1538Z","cap":"square"},{"d":"M5.75 8.5C5.75 8.91421 6.08579 9.25 6.5 9.25C6.91421 9.25 7.25 8.91421 7.25 8.5C7.25 8.08579 6.91421 7.75 6.5 7.75C6.08579 7.75 5.75 8.08579 5.75 8.5ZM9.25 8.5C9.25 8.91421 9.58579 9.25 10 9.25C10.4142 9.25 10.75 8.91421 10.75 8.5C10.75 8.08579 10.4142 7.75 10 7.75C9.58579 7.75 9.25 8.08579 9.25 8.5ZM12.75 8.5C12.75 8.91421 13.0858 9.25 13.5 9.25C13.9142 9.25 14.25 8.91421 14.25 8.5C14.25 8.08579 13.9142 7.75 13.5 7.75C13.0858 7.75 12.75 8.08579 12.75 8.5Z","cap":"square","fill":1,"w":0.5}],
  shopBag: [{"d":"M4.75 3.75L3.75 20.25H20.25L19.25 3.75H4.75Z","cap":"square"},{"d":"M15 8C15 9.65685 13.6569 11 12 11C10.3431 11 9 9.65685 9 8","cap":"square"}],
};
// the cursor of "browser", cut into the bag for "online and in shops", as in marketing's picture
const CURSOR = 'M22 17.1538L15 15L17.1538 22L18.7692 18.7692L22 17.1538Z';

const draw = (p, i) => p.r ? <circle key={i} cx={p.cx} cy={p.cy} r={p.r} stroke="currentColor" strokeWidth="1.5" />
  : <path key={i} d={p.d} stroke="currentColor" strokeWidth={p.w ?? 1.5} strokeLinecap={p.cap} strokeLinejoin={p.join} fill={p.fill ? 'currentColor' : undefined} />;

function Glyph({ parts, cut }) {
  const id = useId();
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {cut && <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="white" /><path d={cut} fill="black" stroke="black" strokeWidth="5" strokeLinejoin="round" /></mask>}
    <g mask={cut ? `url(#${id})` : undefined}>{parts.map(draw)}</g>
    {cut && <path d={cut} stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />}
  </svg>;
}

// Each set: the term's icon, and the place's for online, in shops and both (a list: side by side). one: term and place in one line.
const SETS = {
  fable: { term: [I.calendar], online: [I.globe], offline: [I.store], both: [I.bag] },
  nudge: { term: [I.card], online: [I.laptop], offline: [I.storeDoor], both: [I.laptop, I.storeDoor] },
  craft: { term: [I.card], online: [I.globe], offline: [I.pin], both: [I.globe, I.pin] },
  one: { term: [I.card], one: true },
  brief: { term: [I.card], online: [I.browser], offline: [I.shopBag], both: [{ parts: I.shopBag, cut: CURSOR }] },
};
export const MARKS = [
  { value: 'now', label: 'No icons' },
  { value: 'fable', label: '1 · Calendar, globe, shop' },
  { value: 'nudge', label: '2 · Card, laptop, shop' },
  { value: 'craft', label: '3 · As in the window' },
  { value: 'one', label: '4 · One line' },
  { value: 'brief', label: "5 · Marketing's picture" },
];

const Marks = ({ list }) => <span className={c.marks}>{list.map((m, i) => (m.parts ? <Glyph key={i} parts={m.parts} cut={m.cut} /> : <Glyph key={i} parts={m} />))}</span>;

// The card's lines with their icons, or nothing to keep the cards as they are
export function marked(set, term, place, ch) {
  const s = SETS[set];
  if (!s) return undefined;
  if (s.one) return [{ text: `${term} · ${place}`, icon: <Marks list={s.term} /> }];
  return [{ text: term, icon: <Marks list={s.term} /> }, { text: place, icon: <Marks list={s[ch]} /> }];
}
