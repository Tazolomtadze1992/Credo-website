'use client';

// Review only: which steps, offers, grid and tabs the page shows, picked in a DialKit panel and kept in the address
// (?steps=…&look=…&container=…&background=…&offers=…&loans=…&grid=…&tabs=…) so a link opens the same design. Once picked, remove this file, ReviewPanel.jsx and what lost.
import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';

const ReviewPanel = dynamic(() => import('./ReviewPanel'), { ssr: false });

export const GRIDS = [{ value: 'new', label: 'New' }, { value: 'current', label: 'Current' }];
// By address (?tabs=flat)
export const TAB_LOOKS = [
  { value: 'pills', label: 'Now' },
  { value: 'flat', label: 'Flat (Shift Nudge)' },
  { value: 'title', label: 'Title (Interface Craft)' },
  { value: 'dash', label: 'Dashes (Claude)' },
  { value: 'dark', label: 'Dark (Claude)' },
];
// with the earlier ones, which still open by address (?tabs=gray)
export const TABS = [...TAB_LOOKS, ...['gray', 'square', 'outline', 'rings', 'pair', 'underline'].map(value => ({ value }))];
export const STEPS = [{ value: 'grid', label: 'Three pictures' }, { value: 'one', label: 'A · One object' }, { value: 'before', label: 'Before' }];
export const STEP_LOOKS = [{ value: 'icons', label: 'Icons' }, { value: 'list', label: 'List on the left' }, { value: 'window', label: 'List, small window' }];
export const STEP_CONTAINERS = [{ value: 'frame', label: 'Dashed frame (now)' }, { value: 'box', label: 'Gray box' }, { value: 'open', label: 'No box, faint lines' }, { value: 'mirror', label: 'Mirrored, no box' }, { value: 'ground', label: 'Gray ground' }, { value: 'globe', label: 'Globe runs down' }];
export const STEP_GRAYS = [{ value: 'token', label: 'Light gray token' }, { value: 'pure', label: 'Pure gray, no blue' }, { value: 'darker', label: 'One step darker' }];
export const OFFERS = [
  { value: 'line', label: '1 · One line (Fable)' },
  { value: 'open', label: '3 · Open (Shift Nudge)' },
  { value: 'wide', label: '4 · Wide first (Interface Craft)' },
  { value: 'cards', label: 'Before: cards' },
];
export const LOANS = [{ value: 'six', label: 'All six' }, { value: 'tabs', label: 'Two tabs (now)' }, { value: 'photo', label: 'Before: photo' }];
// The cells of loans and deposits, by address (?cards=before)
export const CARDS = [{ value: 'shift-nudge', label: 'Now (Shift Nudge)' }, { value: 'before', label: 'Before' }, { value: 'interface-craft', label: 'Interface Craft' }, { value: 'claude', label: 'Claude' }];
// Ideas for the stretch from transfers to products (../sections/ideas.module.css), by address (?idea=tickets, ?app=end)
export const IDEAS = [{ value: 'now', label: 'Now' }, { value: 'tickets', label: 'Tickets (yours)' }, { value: 'receipt', label: 'Receipt (Interface Craft)' }, { value: 'route', label: 'Route (Fable)' }, { value: 'lead', label: 'Photo lead (Shift Nudge)' }];
// The რჩეული block (../rcheuli/Rcheuli.jsx), by address (?rcheuli=dark)
export const RCHEULI = [{ value: 'lounge', label: 'Now' }, { value: 'dark', label: 'Before' }, { value: 'card', label: 'One card (Fable)' }, { value: 'slim', label: 'Slim (Interface Craft)' }, { value: 'pass', label: 'Pass (Claude)' }];
// The booking form (../booking/Booking.jsx), in DialKit; picks only by address (?form=picks)
export const FORMS = [{ value: 'soft', label: 'Now' }, { value: 'picks', label: 'Picks (Shift Nudge)' }];
// The fields of the form as it is now, in DialKit. names: where a field says what it is, above its box or inside
export const FIELDS = [
  { value: 'now', label: 'Now' },
  { value: 'app', label: '1 · Mycredo (Claude)', names: 'inside' },
  { value: 'edge', label: '2 · Clear edge (Shift Nudge)' },
  { value: 'capsule', label: '3 · Capsule (Interface Craft)', names: 'inside' },
  { value: 'calc', label: '4 · Calculator (Fable)', names: 'inside' },
  { value: 'line', label: '5 · One line (Fable)' },
];
export const APP_PLACES = [{ value: 'between' }, { value: 'end' }];
// The page's whole look, by address (?version=before), ../versions
export const VERSIONS = [{ value: 'now', label: 'Now' }, { value: 'before', label: 'Before' }, { value: 'shift-nudge', label: 'Shift Nudge' }, { value: 'interface-craft', label: 'Interface Craft' }, { value: 'claude', label: 'Claude' }, { value: 'fable', label: 'Fable' }];
const DEFAULTS = { version: 'now', steps: 'grid', look: 'icons', container: 'frame', background: 'token', offers: 'line', loans: 'tabs', grid: 'new', tabs: 'pills', cards: 'shift-nudge', idea: 'now', app: 'between', rcheuli: 'lounge', form: 'soft', field: 'now' };
const listeners = new Set();
let state = null;
function read() {
  if (state) return state;
  const query = new URLSearchParams(window.location.search);
  const pick = (key, options) => options.some(o => o.value === query.get(key)) ? query.get(key) : DEFAULTS[key];
  return state = { version: pick('version', VERSIONS), steps: pick('steps', STEPS), look: pick('look', STEP_LOOKS), container: pick('container', STEP_CONTAINERS), background: pick('background', STEP_GRAYS), offers: pick('offers', OFFERS), loans: pick('loans', LOANS), grid: pick('grid', GRIDS), tabs: pick('tabs', TABS), cards: pick('cards', CARDS), idea: pick('idea', IDEAS), app: pick('app', APP_PLACES), rcheuli: pick('rcheuli', RCHEULI), form: pick('form', FORMS), field: pick('field', FIELDS) };
}
const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };

export const getReview = read;
export function setReview(next) {
  if (Object.entries(next).every(([key, value]) => read()[key] === value)) return;
  state = { ...read(), ...next };
  const url = new URL(window.location.href);
  Object.entries(next).forEach(([key, value]) => url.searchParams.set(key, value));
  window.history.replaceState(window.history.state, '', url);
  listeners.forEach(fn => fn());
}
export const useReview = () => useSyncExternalStore(subscribe, read, () => DEFAULTS);
export const useGridVersion = () => useReview().grid;

export default function GridReview() { return <ReviewPanel />; }
