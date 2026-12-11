'use client';

// შეთავაზებები — საბანკო (claude.ai/artifact/BHk843Qzwa4f9aebQNhthV, W-Promo-Bank): the prototype's offers with three
// filter presentations to compare (?v=1 Drawer like და-ყა-ვი, ?v=2 Sidebar rail, ?v=3 Chips: the offer-type tabs as chips). Cards, search and sort are shared.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import HeaderSwitch from '../../components/nav-variants/HeaderSwitch';
import { normaliseSearch } from '../../data/site-search.mjs';
import D from './promo-bank.json';
import { BankOfferCard, Icon, L, LINE_ICON, P } from './bank-offer-card';
import PromoFilterDrawer from './promo-filter-drawer';
import PromoFilterSheet, { usePhone } from './promo-filter-sheet';
import PromoSidebar, { PanelIcon } from './promo-sidebar';
import PromoGrid from './promo-grid';
import { DayaviGrid, DayaviModal } from './promo-dayavi';
import { timing, useNow } from './promo-card';
import { pickDayavi, useDayaviFilters } from './promo-dayavi-filters';
import { PartnerGrid, PartnerModal } from './promo-partners';
import { OfferSheet, PartnerSheet } from './promo-modal';
import { PARTNER_SORTS, pickPartner, usePartnerFilters } from './promo-partners-filters';
import s from './promotions.module.css';
import '../prototypes/dayavi/picker.css';

const S = Object.fromEntries(D.status);
// [id, label]: all three switch in place.
const TABS = [['bank', 'საბანკო'], ['partners', 'პარტნიორები'], ['dayavi', 'და-ყა-ვის აქციები']];


// ვისთვის — all · emigrants · expats. პაკეტები is the offer's own tag, not the product's.
const WHO = [['all', 'ყველა'], ['emigrants', 'ემიგრანტები'], ['expats', 'ექსპატები']];
const PKG = [['all', 'ყველა პაკეტი'], ['digital', 'დიჯითალი', '#2F6F86'], ['kredoeli', 'კრედოელი', '#D85842'], ['partniori', 'პარტნიორი', '#C9A33A'], ['rcheuli', 'რჩეული', '#023042']];
const SIZE = [['all', 'ყველა'], ['micro', 'მიკრო ბიზნესი'], ['small', 'მცირე ბიზნესი'], ['medium', 'საშუალო ბიზნესი']];
const SORTS = [['popular', 'პოპულარული'], ['new', 'უახლესი'], ['ending', 'ვადა იწურება']];
// Business size: demo tags until the CMS has the field.
const SIZE_DEMO = { b5: ['micro', 'small', 'medium'], b8: ['small', 'medium'], b9: ['medium'], b11: ['micro', 'small'] };
// Small/medium fold into one "business" audience (Menu D's binary model).
const OFFERS = D.offers.map(o => {
  const aud = o.aud ?? [];
  return { ...o, size: o.size ?? SIZE_DEMO[o.id] ?? [], aud: (aud.includes('small') || aud.includes('medium')) && !aud.includes('business') ? [...aud, 'business'] : aud };
});

const MONTH = { იან: 'იანვრამდე', თებ: 'თებერვლამდე', მარ: 'მარტამდე', აპრ: 'აპრილამდე', მაი: 'მაისამდე', ივნ: 'ივნისამდე', ივლ: 'ივლისამდე', აგვ: 'აგვისტომდე', სექ: 'სექტემბრამდე', ოქტ: 'ოქტომბრამდე', ნოე: 'ნოემბრამდე', დეკ: 'დეკემბრამდე' };
const MI = { იან: 1, თებ: 2, მარ: 3, აპრ: 4, მაი: 5, ივნ: 6, ივლ: 7, აგვ: 8, სექ: 9, ოქტ: 10, ნოე: 11, დეკ: 12 };
const until = d => { const [n, m] = (d ?? '').split(' '); return m ? `${n} ${MONTH[m] ?? `${m}-მდე`}` : d; };
// "25 დეკ" sorts by real date; months before July belong to the next year.
const endKey = o => { const [n, m] = (o.end ?? '').split(' '); const mi = MI[m] ?? 12; return (mi <= 6 ? 10000 : 0) + mi * 100 + (parseInt(n, 10) || 1); };
// Days until a live offer ends ("15 დეკ" is the next 15 December from today).
const DAY = 864e5;
function daysLeft(o, today) {
  const [n, m] = (o.end ?? '').split(' ');
  if (!MI[m]) return Infinity;
  let end = new Date(today.getFullYear(), MI[m] - 1, parseInt(n, 10) || 1);
  if (end < today) end = new Date(today.getFullYear() + 1, MI[m] - 1, parseInt(n, 10) || 1);
  return Math.round((end - today) / DAY);
}
const SOON_DAYS = 14;

const pickOf = (defs, v) => (defs.some(d => d[0] === v) ? v : 'all');
const PRODUCT_LINE = Object.fromEntries(D.products.map(([k, line]) => [k, line]));

export const VARIANTS = ['Drawer', 'Sidebar', 'Chips'];
const BASE = { seg: 'all', pkg: 'all', size: 'all', status: ['live'], line: [], product: [] };

// Within a group choices are OR, across groups AND; an empty check group means all.
function matches(o, f, aud, needle) {
  return o.aud.includes(aud)
    && (f.seg === 'all' || (o.segs ?? []).includes(f.seg))
    && (f.pkg === 'all' || (o.pkg ?? []).includes(f.pkg))
    && (aud !== 'business' || f.size === 'all' || o.size.includes(f.size))
    && (!needle || normaliseSearch(`${o.title} ${L[o.line]} ${P[o.product]}`).includes(needle))
    && (!f.status.length || f.status.includes(o.status))
    && (!f.line.length || f.line.includes(o.line))
    && (!f.product.length || f.product.includes(o.product));
}

function toggle(f, key, v) {
  const next = { ...f, [key]: f[key].includes(v) ? f[key].filter(x => x !== v) : [...f[key], v] };
  // A product only makes sense under its line, so a line change drops the products of lines no longer chosen.
  if (key === 'line') next.product = next.product.filter(p => next.line.includes(PRODUCT_LINE[p]));
  return next;
}
const pick = (f, group, v) => (group.kind === 'radio' ? { ...f, [group.id]: v } : toggle(f, group.id, v));

// The filter + search row. On phones it is sticky (CSS); a sentinel just above it tells when it has stuck,
// so it can show a hairline under itself only while it floats over the cards.
function StickyBar({ view, children }) {
  const sentinel = useRef(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <>
    <span ref={sentinel} className={s.sentinel} aria-hidden="true" />
    <div className={s.toolbar} data-view={view} data-stuck={stuck || undefined}>{children}</div>
  </>;
}

// The prototype picker from და-ყა-ვი (floating pill, sliding highlight).
// Keys: 1–3 pick the filters, ← → step through them.
function VariantPicker({ groups }) {
  const itemRefs = useRef({}), highlightRefs = useRef({});
  const [ready, setReady] = useState(false);
  const filters = groups[0];
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const selection = groups.map(g => g.selected).join();
  useLayoutEffect(() => {
    const measure = () => groups.forEach(g => {
      const item = itemRefs.current[`${g.id}:${g.selected}`], hl = highlightRefs.current[g.id];
      if (!item || !hl) return;
      hl.style.width = `${item.offsetWidth}px`;
      hl.style.transform = `translateX(${item.offsetLeft}px)`;
    });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [selection]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let second;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setReady(true)); });
    const keyDown = event => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const { items, selected, onChoose } = filtersRef.current;
      const n = items.length;
      const number = Number.parseInt(event.key, 10);
      if (number >= 1 && number <= n) onChoose(number - 1);
      else if (event.key === 'ArrowRight') { event.preventDefault(); onChoose((selected + 1) % n); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); onChoose((selected - 1 + n) % n); }
    };
    document.addEventListener('keydown', keyDown);
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); document.removeEventListener('keydown', keyDown); };
  }, []);
  return <nav className="proto-picker" aria-label="Prototype variants" data-ready={ready ? '' : undefined}>
    {groups.map((g, gi) => [
      gi > 0 && <span key={`${g.id}-divider`} className="proto-picker-divider" aria-hidden="true" />,
      <span key={`${g.id}-hl`} ref={el => { highlightRefs.current[g.id] = el; }} className="proto-picker-highlight" aria-hidden="true" />,
      ...g.items.map((name, i) => <button key={`${g.id}:${name}`} ref={el => { itemRefs.current[`${g.id}:${i}`] = el; }} type="button" className="proto-picker-item" data-active={i === g.selected ? '' : undefined} aria-current={i === g.selected ? 'true' : undefined} aria-label={`${g.label}: ${name}`} onClick={() => g.onChoose(i)}>{name}</button>),
    ])}
  </nav>;
}

export default function Promotions({ initial }) {
  const [variant, setVariant] = useState(initial.v ?? 0);
  const [layout, setLayout] = useState(initial.layout === 'grid' ? 1 : 0);
  // Before / after for the offer and partner modals: 0 the first two (?modal=old), 1 the shared one.
  const [modalV, setModalV] = useState(initial.modal === 'old' ? 0 : 1);
  // და-ყა-ვი offers and partners open in a modal; banking offers go to their lending page.
  const [tab, setTab] = useState(initial.tab === 'dayavi' || initial.tab === 'partners' ? initial.tab : 'bank');
  const [offerId, setOfferId] = useState(initial.tab === 'dayavi' ? initial.offer ?? null : null);
  const [partnerId, setPartnerId] = useState(initial.tab === 'partners' ? initial.partner ?? null : null);
  const view = VARIANTS[variant];
  // Inside the prototype's phone frame there is no real safe area, but the frame draws a home indicator:
  // give sheets the iPhone's 34px bottom inset so their last line clears it.
  useEffect(() => {
    if (!initial.embed) return;
    document.documentElement.style.setProperty('--safe-bottom', '34px');
    return () => document.documentElement.style.removeProperty('--safe-bottom');
  }, [initial.embed]);
  // Phones open the filters as a Vaul bottom sheet instead of the side drawer, and sort moves into it
  // (a lone "პოპულარული" on the count row read like another filter). The Sidebar view keeps its own layout.
  const phone = usePhone();
  const Filters = phone ? PromoFilterSheet : PromoFilterDrawer;
  const sortInSheet = phone && view !== 'Sidebar';
  const aud = initial.aud;
  const biz = aud === 'business';
  // The URL's filters belong to the tab it was shared from.
  const bi = initial.tab === 'dayavi' || initial.tab === 'partners' ? {} : initial;
  const [f, setF] = useState(() => ({
    seg: pickOf(WHO, bi.seg), pkg: pickOf(PKG, bi.pkg), size: biz ? pickOf(SIZE, bi.size) : 'all',
    status: bi.status?.filter(v => S[v]) ?? BASE.status, line: (bi.line ?? []).filter(v => L[v]), product: (bi.product ?? []).filter(v => P[v]),
  }));
  const [sort, setSort] = useState([...SORTS, ...PARTNER_SORTS].some(([v]) => v === initial.sort) ? initial.sort : 'popular');
  // Partners sort by their own keys (no end dates); a key the tab doesn't know reads as პოპულარული.
  const sorts = tab === 'partners' ? PARTNER_SORTS : SORTS;
  const tabSort = sorts.some(([v]) => v === sort) ? sort : 'popular';
  const [query, setQuery] = useState(initial.q ?? '');
  // Sidebar only: the rail can be hidden so the offers take the full width.
  const [railOpen, setRailOpen] = useState(true);
  const today = useMemo(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }, []);
  const now = useNow();

  const needle = normaliseSearch(query);
  const run = st => OFFERS.filter(o => matches(o, st, aud, needle));
  // An option's count is what the list would hold with that option alone chosen in its group.
  const countFor = (key, v) => run({ ...f, [key]: Array.isArray(f[key]) ? [v] : v, ...(key === 'line' ? { product: [] } : {}) }).length;
  const update = next => setF(next);
  const clearAll = () => { setF(BASE); setQuery(''); if (sortInSheet) setSort('popular'); };
  const dv = useDayaviFilters(initial, needle, normaliseSearch, sort);
  const clearDayavi = () => { dv.clear(); setQuery(''); if (sortInSheet) setSort('popular'); };
  const pv = usePartnerFilters(initial, needle, normaliseSearch, tabSort);
  const clearPartners = () => { pv.clear(); setQuery(''); if (sortInSheet) setSort('popular'); };

  let results = run(f);
  if (sort === 'ending') results = [...results].sort((a, b) => endKey(a) - endKey(b));
  // No publish date in the CMS yet — newest-added stands in for it.
  else if (sort === 'new') results = [...results].reverse();
  // Finished offers always sit after the live ones.
  results = [...results.filter(o => o.status === 'live'), ...results.filter(o => o.status !== 'live')];

  const opts = (key, defs) => defs.map(([v, label, color]) => ({ v, label, color, icon: key === 'line' ? LINE_ICON[v] : undefined, count: countFor(key, v), on: Array.isArray(f[key]) ? f[key].includes(v) : f[key] === v }));
  const G = {
    seg: { id: 'seg', label: 'ვისთვის', kind: 'radio', reset: 'all', options: opts('seg', WHO).map(o => ({ ...o, off: o.v === 'emigrants' && biz })) },
    status: { id: 'status', label: 'სტატუსი', kind: 'check', reset: BASE.status, options: opts('status', D.status) },
    line: { id: 'line', label: 'პროდუქტი', kind: 'check', reset: [], options: opts('line', D.lines) },
    size: { id: 'size', label: 'ბიზნესის ზომა', kind: 'radio', reset: 'all', options: opts('size', SIZE) },
    pkg: { id: 'pkg', label: 'პაკეტები', kind: 'radio', reset: 'all', options: opts('pkg', PKG) },
  };
  // An option that matches nothing is not a choice — it goes away unless it is already on ("all" always stays).
  const live = g => ({ ...g, options: g.options.filter(o => o.count > 0 || o.on || o.v === 'all') });
  const usable = g => g.options.length > (g.kind === 'radio' ? 1 : 0);
  const order = ids => ids.filter(id => id !== 'size' || biz).map(id => live(G[id])).filter(usable);
  // Sidebar: who it is for first (it decides eligibility), then what I'm looking for, then package. Lines open their products.
  const sidebarGroups = order(['seg', 'status', 'line', 'size', 'pkg']).map(g => g.id !== 'line' ? g : { ...g, options: g.options.map(o => !o.on ? o : {
    ...o, kids: D.products.filter(([k, line]) => line === o.v && countFor('product', k) > 0).map(([k, , label]) => ({ v: k, label, count: countFor('product', k), on: f.product.includes(k) })),
  }) });
  // Drawer: status on top like და-ყა-ვი, then the accordion groups; options are not hidden while a draft is open.
  const drawerGroups = ['status', 'line', 'seg', 'size', 'pkg'].filter(id => id !== 'size' || biz).map(id => G[id])
    .map(g => ({ ...g, label: g.id === 'line' ? 'კატეგორია' : g.label, options: g.options.filter(o => o.v === 'all' || OFFERS.some(x => x.aud.includes(aud) && matches(x, { ...BASE, status: [], [g.id]: Array.isArray(BASE[g.id]) ? [o.v] : o.v }, aud, ''))) })).filter(usable)
    // პროდუქტი → კონკრეტული პროდუქტი: a checked category opens its products.
    .map(g => g.id !== 'line' ? g : { ...g, options: g.options.map(o => ({ ...o, kids: D.products.filter(([k, line]) => line === o.v && OFFERS.some(x => x.aud.includes(aud) && x.product === k)).map(([k, , label]) => ({ v: k, label })) })) });

  const applied = [
    ...WHO.filter(([v]) => v !== 'all' && v === f.seg).map(([, label]) => ({ key: 'seg', label, remove: () => setF(x => ({ ...x, seg: 'all' })) })),
    ...PKG.filter(([v]) => v !== 'all' && v === f.pkg).map(([, label]) => ({ key: 'pkg', label, remove: () => setF(x => ({ ...x, pkg: 'all' })) })),
    ...(biz ? SIZE.filter(([v]) => v !== 'all' && v === f.size).map(([, label]) => ({ key: 'size', label, remove: () => setF(x => ({ ...x, size: 'all' })) })) : []),
    // The default (live only) is not something the visitor chose, so it shows no chip.
    ...(f.status.join() === 'live' ? [] : D.status.filter(([v]) => f.status.includes(v)).map(([v, label]) => ({ key: 'status', label, remove: () => setF(x => toggle(x, 'status', v)) }))),
    ...D.lines.filter(([v]) => f.line.includes(v)).map(([v, label]) => ({ key: 'line', label, remove: () => setF(x => toggle(x, 'line', v)) })),
    ...D.products.filter(([v]) => f.product.includes(v)).map(([v, , label]) => ({ key: 'product', label, remove: () => setF(x => toggle(x, 'product', v)) })),
  ];
  // The chip rows already show the category and product.
  // In the sheet, a non-default order is shown and removed like a filter, so the order is never a hidden state.
  const sortChip = sortInSheet && tabSort !== 'popular' ? [{ key: 'sort', label: sorts.find(([v]) => v === tabSort)[1], remove: () => setSort('popular') }] : [];
  const bankChips = [...applied, ...sortChip];
  const dayaviChips = [...dv.applied, ...sortChip];
  const partnerChips = [...pv.applied, ...sortChip];
  const sortProps = { sort: tabSort, sorts, onSort: setSort };

  // Keep the address bar in step with the filters and the variant, so either can be shared.
  const dvKey = JSON.stringify(dv.params), pvKey = JSON.stringify(pv.params);
  const qs = useMemo(() => {
    const p = new URLSearchParams();
    p.set('v', variant + 1);
    if (initial.embed) p.set('embed', '1');
    if (tab !== 'bank') p.set('tab', tab);
    if (tab === 'dayavi' && offerId) p.set('offer', offerId);
    if (tab === 'partners' && partnerId) p.set('partner', partnerId);
    if (layout) p.set('layout', 'grid');
    if (!modalV) p.set('modal', 'old');
    if (biz) p.set('audience', 'business');
    if (tab === 'dayavi') dv.params.forEach(([k, v]) => { if (v) p.set(k, v); });
    else if (tab === 'partners') pv.params.forEach(([k, v]) => { if (v) p.set(k, v); });
    else {
      if (biz && f.size !== 'all') p.set('size', f.size);
      if (f.seg !== 'all') p.set('filter', f.seg);
      if (f.pkg !== 'all') p.set('pkg', f.pkg);
      if (f.status.join() !== 'live') p.set('status', f.status.join(','));
      if (f.line.length) p.set('category', f.line.join(','));
      if (f.product.length) p.set('product', f.product.join(','));
    }
    if (tabSort !== 'popular') p.set('sort', tabSort);
    if (query.trim()) p.set('q', query.trim());
    return p.toString().replaceAll('%2C', ',');
  }, [variant, layout, modalV, tab, offerId, partnerId, biz, f, dvKey, pvKey, tabSort, query]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const url = new URL(window.location.href);
    url.search = qs;
    window.history.replaceState(null, '', url);
  }, [qs]);

  const items = results.map(o => {
    const left = o.status === 'live' ? daysLeft(o, today) : Infinity;
    const badge = o.status === 'done' ? { tone: 'done', label: S.done } : left <= SOON_DAYS ? { tone: 'soon', label: left === 0 ? 'მთავრდება დღეს' : `დარჩა ${left} დღე` } : null;
    return { id: o.id, title: o.title, href: `#offer-${o.id}`, line: o.line, cat: L[o.line], icon: LINE_ICON[o.line] ?? 'wallet', done: o.status === 'done', badge, date: o.status === 'done' ? 'დასრულდა' : until(o.end) };
  });

  const search = <form className={s.search} data-wide={view === 'Sidebar' || undefined} role="search" onSubmit={e => e.preventDefault()}>
    <Icon name="search" />
    <label className="site-sr-only" htmlFor="promo-search">შეთავაზების ძებნა</label>
    <input id="promo-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="ძიება" />
    {query && <button type="button" className={s.clear} aria-label="ძებნის გასუფთავება" onClick={() => setQuery('')}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button>}
  </form>;

  // The results column both tabs share: rail toggle + search (Sidebar), count, applied chips, sort, then the list.
  const resultsFor = ({ id, label, chips, onClear, body }) => <section className={s.results} aria-labelledby={id}>
    {view === 'Sidebar' && <div className={s.railBar}>
      {!railOpen && <button type="button" className={s.showRail} aria-expanded={false} onClick={() => setRailOpen(true)}><PanelIcon /><span>ფილტრები</span>{chips.length > 0 && <span className={s.showRailCount}>{chips.length}</span>}</button>}
      {search}
    </div>}
    <div className={s.bar}>
      <h2 id={id} className={s.countLabel} aria-live="polite">{label}</h2>
      {chips.map(c => <button key={`${c.key}:${c.label}`} type="button" className={s.chip} onClick={c.remove} aria-label={`${c.label} — მოხსნა`}>{c.label}<span aria-hidden="true">×</span></button>)}
      {view !== 'Sidebar' && chips.length > 0 && <button type="button" className={s.clearLink} onClick={onClear}>გასუფთავება</button>}
      {!sortInSheet && <label className={s.sort}>
        <span>დალაგება:</span>
        <select value={tabSort} onChange={e => setSort(e.target.value)}>{sorts.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </label>}
    </div>
    {body}
  </section>;

  const results$ = resultsFor({ id: 'promo-count', label: `${results.length} შეთავაზება`, chips: bankChips, onClear: clearAll, body:
    results.length ? layout ? <PromoGrid items={items} narrow={view === 'Sidebar' && railOpen} /> : <ul className={s.grid}>
      {/* After the agency's banking card: photo with the status on it, the product, the title, then time left. */}
      {results.map(o => {
        const t = timing(o, now);
        return <li key={o.id}><BankOfferCard offer={o} t={t} href={`#offer-${o.id}`} /></li>;
      })}
    </ul> : <div className={s.empty}>
      <p>შეთავაზება ვერ მოიძებნა</p>
      <button type="button" className={s.emptyAction} onClick={clearAll}>ყველას ჩვენება</button>
    </div> });

  const dayavi$ = resultsFor({ id: 'dayavi-count', label: `${dv.results.length} აქცია`, chips: dayaviChips, onClear: clearDayavi, body:
    dv.results.length ? <DayaviGrid offers={dv.results} onOpen={setOfferId} />
      : <div className={s.empty}><p>აქცია ვერ მოიძებნა</p><button type="button" className={s.emptyAction} onClick={clearDayavi}>ყველას ჩვენება</button></div> });

  const partners$ = resultsFor({ id: 'partners-count', label: `${pv.results.length} პარტნიორი`, chips: partnerChips, onClear: clearPartners, body:
    pv.results.length ? <PartnerGrid partners={pv.results} onOpen={setPartnerId} />
      : <div className={s.empty}><p>პარტნიორი ვერ მოიძებნა</p><button type="button" className={s.emptyAction} onClick={clearPartners}>ყველას ჩვენება</button></div> });
  // From a partner's panel to one of its offers: the აქციები tab, with that offer open.
  const openOffer = id => { setPartnerId(null); setTab('dayavi'); setOfferId(id); };

  return <div className={s.root}>
    <a className="skip-link" href="#promotions-main">გადასვლა შინაარსზე</a>
    <HeaderSwitch position="above" />
    <main id="promotions-main" className={s.main}>
      <div className={s.head}>
        <h1 className={s.title}>შეთავაზებები</h1>
        <nav className={view === 'Chips' ? s.tabChips : s.tabs} aria-label="შეთავაზებების ტიპი">
          {TABS.map(([id, label]) => <a key={id} className={view === 'Chips' ? s.cat : s.tab} aria-current={id === tab ? 'page' : undefined} href={id === 'bank' ? '/promotions' : `?tab=${id}`}
            onClick={e => { e.preventDefault(); setTab(id); setOfferId(null); setPartnerId(null); }}>{label}</a>)}
        </nav>
      </div>

      {tab === 'dayavi' ? <>
        {view === 'Sidebar' ? <div className={s.body} data-collapsed={!railOpen || undefined}>
          {railOpen && <PromoSidebar groups={dv.sidebarGroups} appliedCount={dv.applied.length} onPick={(g, v) => dv.setF(x => pickDayavi(x, g, v))} onClear={clearDayavi} onHide={() => setRailOpen(false)} />}
          {dayavi$}
        </div> : <>
          <StickyBar view={view}>
            <Filters key="dayavi" {...sortProps} applied={dv.f} groups={dv.drawerGroups} count={dayaviChips.length} countFor={dv.countAll} onApply={dv.setF} pick={pickDayavi} renderIcon={name => <Icon name={name} size={18} />} extraReset={dv.extraReset} applyLabel="აქციების ჩვენება" />
            {search}
          </StickyBar>
          {dayavi$}
        </>}
      </> : tab === 'partners' ? <>
        {view === 'Sidebar' ? <div className={s.body} data-collapsed={!railOpen || undefined}>
          {railOpen && <PromoSidebar groups={pv.sidebarGroups} appliedCount={pv.applied.length} onPick={(g, v) => pv.setF(x => pickPartner(x, g, v))} onClear={clearPartners} onHide={() => setRailOpen(false)} />}
          {partners$}
        </div> : <>
          <StickyBar view={view}>
            <Filters key="partners" {...sortProps} applied={pv.f} groups={pv.drawerGroups} count={partnerChips.length} countFor={pv.countAll} onApply={pv.setF} pick={pickPartner} renderIcon={name => <Icon name={name} size={18} />} extraReset={pv.extraReset} applyLabel="პარტნიორების ჩვენება" />
            {search}
          </StickyBar>
          {partners$}
        </>}
      </> : view === 'Sidebar' ? <div className={s.body} data-collapsed={!railOpen || undefined}>
        {railOpen && <PromoSidebar groups={sidebarGroups} appliedCount={applied.length} onPick={(g, v) => setF(x => pick(x, g, v))} onClear={clearAll} onHide={() => setRailOpen(false)} />}
        {results$}
      </div> : <>
        <StickyBar view={view}>
          <Filters key="bank" {...sortProps} applied={f} groups={drawerGroups} count={bankChips.length} countFor={st => run(st).length} onApply={update} pick={pick} renderIcon={name => <Icon name={name} size={18} />} extraReset={{ product: [] }} />
          {search}
        </StickyBar>
        {results$}
      </>}
      {modalV ? <>
        <OfferSheet id={offerId} onClose={() => setOfferId(null)} />
        <PartnerSheet id={partnerId} onClose={() => setPartnerId(null)} onOffer={openOffer} />
      </> : <>
        <DayaviModal id={offerId} onClose={() => setOfferId(null)} />
        <PartnerModal id={partnerId} onClose={() => setPartnerId(null)} onOffer={openOffer} />
      </>}
    </main>
    {!initial.embed && <VariantPicker groups={[
      { id: 'filters', label: 'ფილტრები', items: VARIANTS, selected: variant, onChoose: setVariant },
      { id: 'layout', label: 'განლაგება', items: ['ბარათები', 'ბადე'], selected: layout, onChoose: setLayout },
      { id: 'modal', label: 'მოდალი', items: ['ძველი მოდალი', 'ახალი'], selected: modalV, onChoose: setModalV },
    ]} />}
  </div>;
}
