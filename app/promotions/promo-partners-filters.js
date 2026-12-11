'use client';

// პარტნიორი მაღაზიების ფილტრი, from marketing's brief: არხი (ოფლაინი → ქალაქი, the location surfaces only with
// in-store), კატეგორია (→ ქვეკატეგორია, two levels) and და-ყა-ვის ვადა. No status or dates: partners don't expire.
// Same group shape as the აქციები filters, so the drawer, the sheet and the rail render it as they are.
import { useState } from 'react';
import D from './promo-dayavi.json';
import { PARTNERS } from './promo-partners';

export const PARTNER_BASE = { ch: [], city: [], cat: [], subcat: [], term: [] };
export const PARTNER_SORTS = [['popular', 'პოპულარული'], ['term', 'ყველაზე გრძელი ვადა'], ['az', 'ანბანით']];
const TERMS = Object.entries(D.terms);
const MONTHS = t => parseInt(D.terms[t], 10) || 0;
const CAT_OF = Object.fromEntries(D.subcats.map(([k, cat]) => [k, cat]));
const byKey = list => Object.fromEntries(list.map(([k, v]) => [k, v]));
const LABEL = { ch: byKey(D.channels), city: D.cities, cat: byKey(D.cats), subcat: byKey(D.subcats.map(([k, , l]) => [k, l])), term: D.terms };
// Cities with an in-store partner, in the order of D.cities (თბილისი first).
const CITIES = Object.entries(D.cities).filter(([c]) => PARTNERS.some(p => p.ch !== 'online' && p.branches.some(b => b.city === c)));
const kidDefs = (groupId, v) => (groupId === 'ch' ? (v === 'offline' ? CITIES : []) : groupId === 'cat' ? D.subcats.filter(([, c]) => c === v).map(([k, , l]) => [k, l]) : []);

function matches(p, f, needle, normalise) {
  return (!f.ch.length || f.ch.some(c => p.ch === c || p.ch === 'both'))
    && (!f.city.length || p.branches.some(b => f.city.includes(b.city)))
    && (!f.cat.length || f.cat.includes(p.cat))
    && (!f.subcat.length || f.subcat.includes(p.subcat))
    && (!f.term.length || f.term.includes(p.term))
    && (!needle || normalise(`${p.name} ${LABEL.cat[p.cat] ?? ''} ${LABEL.subcat[p.subcat] ?? ''}`).includes(needle));
}

function toggle(f, key, v) {
  const next = { ...f, [key]: f[key].includes(v) ? f[key].filter(x => x !== v) : [...f[key], v] };
  if (key === 'ch' && !next.ch.includes('offline')) next.city = [];
  if (key === 'cat') next.subcat = next.subcat.filter(x => next.cat.includes(CAT_OF[x]));
  return next;
}
export const pickPartner = (f, group, v) => toggle(f, group.id, v);

function fromUrl(initial) {
  const keep = (list, labels) => (list ?? []).filter(v => labels[v]);
  return { ch: keep(initial.channel, LABEL.ch), city: keep(initial.city, LABEL.city), cat: keep(initial.line, LABEL.cat), subcat: keep(initial.subcat, LABEL.subcat), term: keep(initial.term, LABEL.term) };
}

export function usePartnerFilters(initial, needle, normalise, sort) {
  const [f, setF] = useState(() => (initial.tab === 'partners' ? fromUrl(initial) : PARTNER_BASE));
  const run = st => PARTNERS.filter(p => matches(p, st, needle, normalise));
  const countFor = (key, v) => run({ ...f, [key]: [v], ...(key === 'ch' ? { city: [] } : key === 'cat' ? { subcat: [] } : {}) }).length;

  let results = run(f);
  if (sort === 'term') results = [...results].sort((a, b) => MONTHS(b.term) - MONTHS(a.term));
  else if (sort === 'az') results = [...results].sort((a, b) => a.name.localeCompare(b.name, 'ka'));

  const opts = (key, defs) => defs.map(([v, label]) => ({ v, label, count: countFor(key, v), on: f[key].includes(v) }));
  const G = {
    ch: { id: 'ch', label: 'არხი', kind: 'check', reset: [], kidsId: 'city', options: opts('ch', D.channels) },
    cat: { id: 'cat', label: 'კატეგორია', kind: 'check', reset: [], kidsId: 'subcat', options: opts('cat', D.cats) },
    term: { id: 'term', label: 'და-ყა-ვის ვადა', kind: 'check', reset: [], options: opts('term', TERMS) },
  };
  const ORDER = ['ch', 'cat', 'term'];
  const usable = g => g.options.length > 0;

  // Rail: live counts; an option that matches nothing goes away unless it is on. A checked parent opens its kids.
  const sidebarGroups = ORDER.map(id => ({ ...G[id], options: G[id].options.filter(o => o.count > 0 || o.on) })).filter(usable)
    .map(g => !g.kidsId ? g : { ...g, options: g.options.map(o => !o.on ? o : {
      ...o, kids: kidDefs(g.id, o.v).map(([k, label]) => ({ v: k, label, count: countFor(g.kidsId, k), on: f[g.kidsId].includes(k) })).filter(k => k.count > 0 || k.on),
    }) });
  // Drawer / sheet: options that match any partner at all (a draft is open, so live counts would mislead).
  const any = st => PARTNERS.some(p => matches(p, { ...PARTNER_BASE, ...st }, '', normalise));
  const drawerGroups = ORDER.map(id => G[id])
    .map(g => ({ ...g, options: g.options.filter(o => any({ [g.id]: [o.v] })) })).filter(usable)
    .map(g => !g.kidsId ? g : { ...g, options: g.options.map(o => ({ ...o, kids: kidDefs(g.id, o.v).filter(([k]) => any({ [g.id]: [o.v], [g.kidsId]: [k] })).map(([k, label]) => ({ v: k, label })) })) });

  const applied = ['ch', 'city', 'cat', 'subcat', 'term'].flatMap(key => f[key].map(v => ({ key, label: LABEL[key][v], remove: () => setF(x => toggle(x, key, v)) })));
  // Same address-bar keys as the აქციები tab, so a link reads the same on both.
  const params = [['channel', f.ch.join(',')], ['city', f.city.join(',')], ['category', f.cat.join(',')], ['subcat', f.subcat.join(',')], ['term', f.term.join(',')]];

  return { f, setF, results, sidebarGroups, drawerGroups, applied, params, countAll: st => run(st).length, clear: () => setF(PARTNER_BASE), extraReset: { city: [], subcat: [] } };
}
