'use client';

// და-ყა-ვის აქციების ფილტრი, marketing's set from W-Promo-Shopping: აქციის სტატუსი, არხი (ოფლაინი → ქალაქი),
// კატეგორია (→ ქვეკატეგორია), და-ყა-ვის ვადა, პაკეტები. Same group shape as the banking filters, so the
// drawer and the sidebar render both. Within a group choices are OR, across groups AND; an empty group means all.
import { useMemo, useState } from 'react';
import D from './promo-dayavi.json';
import { countdown, endOf, partnerOf } from './promo-dayavi';
import { SOON_DAYS } from './promo-card';

// As in the bank's tab: active offers only, until the filter asks for the ended ones.
export const DAYAVI_BASE = { status: ['live', 'soon'], ch: [], city: [], cat: [], subcat: [], term: [], pkg: 'all' };
const PKG = [['all', 'ყველა პაკეტი'], ['digital', 'დიჯითალი', '#2F6F86'], ['kredoeli', 'კრედოელი', '#D85842'], ['partniori', 'პარტნიორი', '#C9A33A'], ['rcheuli', 'რჩეული', '#023042']];
const TERMS = Object.entries(D.terms);
const SUBS = D.subcats.map(([k, , label]) => [k, label]);
const CAT_OF = Object.fromEntries(D.subcats.map(([k, cat]) => [k, cat]));
const byKey = list => Object.fromEntries(list.map(([k, v]) => [k, v]));
const LABEL = { status: byKey(D.status), ch: byKey(D.channels), city: D.cities, cat: byKey(D.cats), subcat: byKey(SUBS), term: D.terms, pkg: byKey(PKG) };
// Cities with a shop that takes და-ყა-ვი in person, in the order of D.cities (თბილისი first).
const CITIES = Object.entries(D.cities).filter(([c]) => Object.values(D.partners).some(p => p.ch !== 'online' && p.branches.some(b => b.city === c)));
const kidDefs = (groupId, v) => (groupId === 'ch' ? (v === 'offline' ? CITIES : []) : groupId === 'cat' ? D.subcats.filter(([, c]) => c === v).map(([k, , l]) => [k, l]) : []);

export function statusOf(o, now) {
  if (o.status === 'done') return 'done';
  const cd = countdown(o, now);
  return !cd ? 'done' : cd.d <= SOON_DAYS ? 'soon' : 'live';
}

function matches(o, f, needle, now, normalise) {
  const p = partnerOf(o);
  return (!f.status.length || f.status.includes(statusOf(o, now)))
    && (!f.ch.length || f.ch.some(c => p.ch === c || p.ch === 'both'))
    && (!f.city.length || p.branches.some(b => f.city.includes(b.city)))
    && (!f.cat.length || f.cat.includes(o.cat))
    && (!f.subcat.length || f.subcat.includes(o.subcat))
    && (!f.term.length || f.term.includes(o.term))
    && (f.pkg === 'all' || (o.pkg ?? []).includes(f.pkg))
    && (!needle || normalise(`${o.title} ${p.name}`).includes(needle));
}

function toggle(f, key, v) {
  const next = { ...f, [key]: f[key].includes(v) ? f[key].filter(x => x !== v) : [...f[key], v] };
  // Cities sit under ოფლაინი and sub-categories under their category, so they go when their parent does.
  if (key === 'ch' && !next.ch.includes('offline')) next.city = [];
  if (key === 'cat') next.subcat = next.subcat.filter(s => next.cat.includes(CAT_OF[s]));
  return next;
}
export const pickDayavi = (f, group, v) => (group.kind === 'radio' ? { ...f, [group.id]: v } : toggle(f, group.id, v));

function fromUrl(initial) {
  const keep = (list, labels) => (list ?? []).filter(v => labels[v]);
  return {
    status: initial.status?.filter(v => LABEL.status[v]) ?? DAYAVI_BASE.status,
    ch: keep(initial.channel, LABEL.ch), city: keep(initial.city, LABEL.city),
    cat: keep(initial.line, LABEL.cat), subcat: keep(initial.subcat, LABEL.subcat),
    term: keep(initial.term, LABEL.term), pkg: LABEL.pkg[initial.pkg] ? initial.pkg : 'all',
  };
}

export function useDayaviFilters(initial, needle, normalise, sort) {
  const [f, setF] = useState(() => (initial.tab === 'dayavi' ? fromUrl(initial) : DAYAVI_BASE));
  const now = useMemo(() => new Date(), []);
  const run = st => D.offers.filter(o => matches(o, st, needle, now, normalise));
  // An option's count is what the list would hold with that option alone chosen in its group.
  const countFor = (key, v) => run({ ...f, [key]: Array.isArray(f[key]) ? [v] : v, ...(key === 'ch' ? { city: [] } : key === 'cat' ? { subcat: [] } : {}) }).length;

  let results = run(f);
  if (sort === 'ending') results = [...results].sort((a, b) => (endOf(a.end) ?? 0) - (endOf(b.end) ?? 0));
  else if (sort === 'new') results = [...results].reverse();
  // Finished offers always sit after the live ones, the latest to end first, as in the bank's tab.
  results = [...results.filter(o => statusOf(o, now) !== 'done'), ...results.filter(o => statusOf(o, now) === 'done').map(o => ({ ...o, status: 'done' })).sort((a, b) => endOf(b.end) - endOf(a.end))];

  const opts = (key, defs) => defs.map(([v, label, color]) => ({ v, label, color, count: countFor(key, v), on: Array.isArray(f[key]) ? f[key].includes(v) : f[key] === v }));
  const G = {
    status: { id: 'status', label: 'აქციის სტატუსი', kind: 'check', reset: DAYAVI_BASE.status, options: opts('status', D.status) },
    ch: { id: 'ch', label: 'არხი', kind: 'check', reset: [], kidsId: 'city', options: opts('ch', D.channels) },
    cat: { id: 'cat', label: 'კატეგორია', kind: 'check', reset: [], kidsId: 'subcat', options: opts('cat', D.cats) },
    term: { id: 'term', label: 'და-ყა-ვის ვადა', kind: 'check', reset: [], options: opts('term', TERMS) },
    pkg: { id: 'pkg', label: 'პაკეტები', kind: 'radio', reset: 'all', options: opts('pkg', PKG) },
  };
  const ORDER = ['status', 'ch', 'cat', 'term', 'pkg'];
  const usable = g => g.options.length > (g.kind === 'radio' ? 1 : 0);

  // Sidebar: live counts; an option that matches nothing goes away unless it is on. A checked parent opens its kids.
  const sidebarGroups = ORDER.map(id => ({ ...G[id], options: G[id].options.filter(o => o.count > 0 || o.on || o.v === 'all') })).filter(usable)
    .map(g => !g.kidsId ? g : { ...g, options: g.options.map(o => !o.on ? o : {
      ...o, kids: kidDefs(g.id, o.v).map(([k, label]) => ({ v: k, label, count: countFor(g.kidsId, k), on: f[g.kidsId].includes(k) })).filter(k => k.count > 0 || k.on),
    }) });
  // Drawer: options that match any offer at all (a draft is open, so live counts would mislead).
  const any = st => D.offers.some(o => matches(o, { ...DAYAVI_BASE, status: [], ...st }, '', now, normalise));
  const drawerGroups = ORDER.map(id => G[id])
    .map(g => ({ ...g, options: g.options.filter(o => o.v === 'all' || any({ [g.id]: Array.isArray(g.reset) ? [o.v] : o.v })) })).filter(usable)
    .map(g => !g.kidsId ? g : { ...g, options: g.options.map(o => ({ ...o, kids: kidDefs(g.id, o.v).filter(([k]) => any({ [g.id]: [o.v], [g.kidsId]: [k] })).map(([k, label]) => ({ v: k, label })) })) });

  const chip = (key, v) => ({ key, label: LABEL[key][v], remove: () => setF(x => toggle(x, key, v)) });
  const applied = [
    // The default is not something the visitor chose, so it shows no chip.
    ...(String(f.status) === String(DAYAVI_BASE.status) ? [] : f.status.map(v => chip('status', v))),
    ...['ch', 'city', 'cat', 'subcat', 'term'].flatMap(key => f[key].map(v => chip(key, v))),
    ...(f.pkg === 'all' ? [] : [{ key: 'pkg', label: LABEL.pkg[f.pkg], remove: () => setF(x => ({ ...x, pkg: 'all' })) }]),
  ];

  // Address-bar params, so a filtered list can be shared (category reuses the banking key).
  const params = [
    ['status', String(f.status) === String(DAYAVI_BASE.status) ? '' : f.status.join(',')],
    ['channel', f.ch.join(',')], ['city', f.city.join(',')], ['category', f.cat.join(',')],
    ['subcat', f.subcat.join(',')], ['term', f.term.join(',')], ['pkg', f.pkg === 'all' ? '' : f.pkg],
  ];

  return {
    f, setF, results, sidebarGroups, drawerGroups, applied, params,
    countAll: st => run(st).length, clear: () => setF(DAYAVI_BASE), extraReset: { city: [], subcat: [] },
  };
}
