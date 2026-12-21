'use client';

// Icons for the term and the place on the და-ყა-ვი and shop cards, beside the clock of the days left (21 Dec 2026: marketing asked).
// Set 1 (calendar, globe, shop) is the default since 21 Dec 2026; its switch left DialKit the same day; the others open by address only (?marks=…), ?marks=now has none. Paths are Central Icons,
// round outlined, radius 2, stroke 1.5 (21 Dec 2026: the square set looked too sharp), like the clock (components/icons.jsx), drawn at 14.
import { useId } from 'react';
import c from '../../components/Cards.module.css';

const I = {
  calendar: [{"d":"M3.75 6.75C3.75 5.64543 4.64543 4.75 5.75 4.75H18.25C19.3546 4.75 20.25 5.64543 20.25 6.75V18.25C20.25 19.3546 19.3546 20.25 18.25 20.25H5.75C4.64543 20.25 3.75 19.3546 3.75 18.25V6.75Z","cap":"round","join":"round"},{"d":"M3.75 9.75H20.25","cap":"round","join":"round"},{"d":"M7.75 4.75V2.75","cap":"round","join":"round"},{"d":"M16.25 4.75V2.75","cap":"round","join":"round"}],
  globe: [{"d":"M21.25 12C21.25 17.1086 17.1086 21.25 12 21.25C6.89137 21.25 2.75 17.1086 2.75 12C2.75 6.89137 6.89137 2.75 12 2.75C17.1086 2.75 21.25 6.89137 21.25 12Z","cap":"square"},{"d":"M12 21C9.79086 21 8 16.9706 8 12C8 7.02944 9.79086 3 12 3C14.2091 3 16 7.02944 16 12C16 16.9706 14.2091 21 12 21Z","cap":"square"},{"d":"M21 12H3","cap":"square"}],
  store: [{"d":"M3.75 10V18.2499C3.75 19.3545 4.64543 20.2499 5.75 20.2499H18.25C19.3546 20.2499 20.25 19.3545 20.25 18.2499V10","cap":"round","join":"round"},{"d":"M14.6173 3.75H9.49961L9.20073 8.23319C9.09189 9.86584 10.3868 11.25 12.0231 11.25C13.6419 11.25 14.9305 9.89404 14.8481 8.27736L14.6173 3.75Z","cap":"round","join":"round"},{"d":"M9.49958 3.75H5.50061C4.49821 3.75 3.65064 4.49206 3.51816 5.48567L3.20245 7.85351C2.96265 9.65196 4.37099 11.25 6.18536 11.25C7.76475 11.25 9.08122 10.0255 9.18628 8.44956L9.49958 3.75Z","cap":"round","join":"round"},{"d":"M18.4391 3.75H14.6172L14.8558 8.43099C14.9363 10.0106 16.2405 11.25 17.8222 11.25C19.6306 11.25 21.0193 9.64764 20.7622 7.85761L20.4188 5.46574C20.2774 4.48108 19.4339 3.75 18.4391 3.75Z","cap":"round","join":"round"}],
  storeDoor: [{"d":"M14.6173 3.75H9.49961L9.20073 8.23319C9.09189 9.86584 10.3868 11.25 12.0231 11.25C13.6419 11.25 14.9305 9.89404 14.8481 8.27736L14.6173 3.75Z","cap":"round","join":"round"},{"d":"M9.49958 3.75H5.50061C4.49821 3.75 3.65064 4.49206 3.51816 5.48567L3.20245 7.85351C2.96265 9.65196 4.37099 11.25 6.18536 11.25C7.76475 11.25 9.08122 10.0255 9.18628 8.44956L9.49958 3.75Z","cap":"round","join":"round"},{"d":"M18.4391 3.75H14.6172L14.8558 8.43099C14.9363 10.0106 16.2405 11.25 17.8222 11.25C19.6306 11.25 21.0193 9.64764 20.7622 7.85761L20.4188 5.46574C20.2774 4.48108 19.4339 3.75 18.4391 3.75Z","cap":"round","join":"round"},{"d":"M3.75 10.5V18.25C3.75 19.3546 4.64543 20.25 5.75 20.25H10V17.25C10 16.1454 10.8954 15.25 12 15.25C13.1046 15.25 14 16.1454 14 17.25V20.25H18.25C19.3546 20.25 20.25 19.3546 20.25 18.25V10.5","cap":"round","join":"round"}],
  bag: [{"d":"M15.2487 7.75V6C15.2487 4.20507 13.7936 2.75 11.9987 2.75C10.2038 2.75 8.74868 4.20507 8.74868 6V7.75M6.56681 21.25H17.4306C18.6518 21.25 19.5879 20.165 19.409 18.9569L18.0016 9.4569C17.8563 8.47624 17.0145 7.75 16.0232 7.75H7.97421C6.98285 7.75 6.14109 8.47624 5.99581 9.4569L4.5884 18.9569C4.40942 20.165 5.34553 21.25 6.56681 21.25Z","cap":"round"}],
  card: [{"d":"M2.75 9.75005V17.2461C2.75 18.3507 3.64543 19.2461 4.75 19.2461L19.2461 19.2461C20.3507 19.2461 21.2461 18.3507 21.2461 17.2461V9.75005M2.75 9.75005V6.75293C2.75 5.64836 3.64543 4.75293 4.75 4.75293H19.248C20.3503 4.75293 21.2448 5.64482 21.2457 6.74712C21.2464 7.74809 21.2461 8.74907 21.2461 9.75005M2.75 9.75005H21.2461","cap":"round","join":"round"}],
  laptop: [{"d":"M0.75 16.75H23.25V18.25C23.25 19.3546 22.3546 20.25 21.25 20.25H2.75C1.64543 20.25 0.75 19.3546 0.75 18.25V16.75Z","cap":"square","join":"round"},{"d":"M21.25 16.75V5.75C21.25 4.64543 20.3546 3.75 19.25 3.75H4.75C3.64543 3.75 2.75 4.64543 2.75 5.75V16.75","cap":"square","join":"round"},{"d":"M11.5 5H12.5A.5.5 0 0 1 12.5 6H11.5A.5.5 0 0 1 11.5 5Z","fill":1}],
  pin: [{"d":"M14.75 10C14.75 11.5188 13.5188 12.75 12 12.75C10.4812 12.75 9.25 11.5188 9.25 10C9.25 8.48122 10.4812 7.25 12 7.25C13.5188 7.25 14.75 8.48122 14.75 10Z","join":"round"},{"d":"M19.25 10C19.25 14.5547 15.1753 18.6833 13.1354 20.4648C12.4778 21.0392 11.5222 21.0392 10.8646 20.4648C8.82471 18.6833 4.75 14.5547 4.75 10C4.75 5.99594 7.99594 2.75 12 2.75C16.0041 2.75 19.25 5.99594 19.25 10Z","join":"round"}],
  browser: [{"d":"M21.25 9.25V6.75C21.25 5.64543 20.3546 4.75 19.25 4.75H4.75C3.64543 4.75 2.75 5.64543 2.75 6.75V17.25C2.75 18.3546 3.64543 19.25 4.75 19.25H10.25","cap":"round","join":"round"},{"d":"M7 8C7 8.55228 6.55228 9 6 9C5.44772 9 5 8.55228 5 8C5 7.44772 5.44772 7 6 7C6.55228 7 7 7.44772 7 8Z","fill":1},{"d":"M10 8C10 8.55228 9.55228 9 9 9C8.44772 9 8 8.55228 8 8C8 7.44772 8.44772 7 9 7C9.55228 7 10 7.44772 10 8Z","fill":1},{"d":"M13 8C13 8.55228 12.5523 9 12 9C11.4477 9 11 8.55228 11 8C11 7.44772 11.4477 7 12 7C12.5523 7 13 7.44772 13 8Z","fill":1}],
  shopBag: [{"d":"M4.63631 5.62901L3.87874 18.129C3.80904 19.2791 4.72293 20.25 5.87508 20.25H18.1253C19.2775 20.25 20.1913 19.279 20.1216 18.129L19.3641 5.62901C19.3001 4.57336 18.4253 3.75 17.3677 3.75H6.63265C5.57507 3.75 4.70029 4.57336 4.63631 5.62901Z","cap":"round","join":"round"},{"d":"M15 8C15 9.65685 13.6569 11 12 11C10.3431 11 9 9.65685 9 8","cap":"round","join":"round"}],
};
// the cursor of "browser", cut into the bag for "online and in shops", as in marketing's picture
const CURSOR = 'M18.4234 17.0056L21.506 15.7726C22.1652 15.5089 22.123 14.5619 21.4429 14.3579L14.0841 12.1502C13.512 11.9786 12.9786 12.512 13.1502 13.0841L15.3579 20.4429C15.5619 21.123 16.5089 21.1652 16.7726 20.506L18.0056 17.4234C18.0819 17.2329 18.2329 17.0819 18.4234 17.0056Z';

const draw = (p, i) => p.r ? <circle key={i} cx={p.cx} cy={p.cy} r={p.r} stroke="currentColor" strokeWidth="1.5" />
  : <path key={i} d={p.d} stroke="currentColor" strokeWidth={p.w ?? 1.5} strokeLinecap={p.cap} strokeLinejoin={p.join} fill={p.fill ? 'currentColor' : undefined} />;

function Glyph({ parts, cut }) {
  const id = useId();
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {cut && <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="white" /><path d={cut} fill="black" stroke="black" strokeWidth="5" strokeLinejoin="round" /></mask>}
    <g mask={cut ? `url(#${id})` : undefined}>{parts.map(draw)}</g>
    {cut && <path d={cut} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />}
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
