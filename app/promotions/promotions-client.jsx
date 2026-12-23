'use client';

// შეთავაზებები — საბანკო (claude.ai/artifact/BHk843Qzwa4f9aebQNhthV, W-Promo-Bank): the prototype's offers with two
// filter presentations to compare (?v=1 Drawer like და-ყა-ვი, ?v=2 Sidebar rail). Cards, search and sort are shared.
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import HeaderSwitch from '../../components/nav-variants/HeaderSwitch';
import SiteFooter from '../../components/SiteFooter';
import { normaliseSearch } from '../../data/site-search.mjs';
import D from './promo-bank.json';
import { Icon, L, LINE_ICON, P } from './bank-offer-card';
import PromoFilterDrawer from './promo-filter-drawer';
import PromoFilterSheet, { usePhone } from './promo-filter-sheet';
import PromoSidebar, { PanelIcon } from './promo-sidebar';
import PromoSort from './promo-sort';
import { endOf, timing } from './promo-card';
import { pickDayavi, useDayaviFilters } from './promo-dayavi-filters';
import { OfferSheet, PartnerSheet } from './promo-modal';
import { PARTNER_SORTS, pickPartner, usePartnerFilters } from './promo-partners-filters';
import { EndJoin, JOIN_AT, JoinCard } from './promo-join';
import { LIMITS } from './promo-limit';
import { PLACES } from './promo-addresses';
import { BankCards, DayaviCards, PartnerCards } from './promo-cards';
import pc from './promo-cards.module.css';
import { useLook } from './promo-swiss';
import { WINDOWS } from './promo-windows';
import { FACTS } from './promo-info';
import { MARKS } from './promo-marks';
import PromoTop from './promo-top';
import s from './promotions.module.css';
import topCss from './promo-top.module.css';

const PromoDial = dynamic(() => import('./promo-dial'), { ssr: false });

const S = Object.fromEntries(D.status);
// [id, label]: all three switch in place.
const TABS = [['bank', 'საბანკო'], ['partners', 'პარტნიორები'], ['dayavi', 'და-ყა-ვი']];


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

const pickOf = (defs, v) => (defs.some(d => d[0] === v) ? v : 'all');
const PRODUCT_LINE = Object.fromEntries(D.products.map(([k, line]) => [k, line]));

export const VARIANTS = ['Drawer', 'Sidebar'];
// Marketing's rule: the page opens with active offers only; the ended ones come with the დასრულებული filter.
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

export default function Promotions({ initial }) {
  // The filters in a drawer, or in a rail with ?v=2. Like the limit and the addresses below, only the address picks it now.
  const variant = initial.v ?? 0;
  // The Swiss grid or the design before it (?design=now); three or four cards in a row (?row=4)
  const { design, chooseDesign, row, chooseRow, columns, setColumns, sides, setSides, corners, setCorners, corner, swiss, three, list } = useLook(initial);
  // this page's card photos are 16:9 (promo-cards.module.css); /emigrants keeps its 4:3 with the same cards
  const cards = { ...list, className: `${pc.short} ${list.className ?? ''}`.trim() };
  // The redesigned windows to compare: ?window=…
  const [look, setLook] = useState(WINDOWS.some(o => o.value === initial.window) ? initial.window : 'now');
  // Icons on the cards' term and place lines: calendar, globe, shop by default (picked 21 Dec 2026); the others by ?marks=…
  // The window's term and place: one line, or two: ?lines=two
  const [lines, setLines] = useState(FACTS.some(o => o.value === initial.lines) ? initial.lines : 'one');
  const [marks] = useState(MARKS.some(o => o.value === initial.marks) ? initial.marks : 'fable');
  // The და-ყა-ვი limit in both windows: ?limit=…
  const limit = LIMITS.some(o => o.value === initial.limit) ? initial.limit : 'buttons';
  // The addresses in both windows: ?where=…
  const where = PLACES.some(o => o.value === initial.where) ? initial.where : 'now';
  // და-ყა-ვი offers and partners open in a modal; banking offers go to their lending page.
  const [tab, setTab] = useState(initial.tab === 'dayavi' || initial.tab === 'partners' ? initial.tab : 'bank');
  const [offerId, setOfferId] = useState(initial.tab === 'dayavi' ? initial.offer ?? null : null);
  const [partnerId, setPartnerId] = useState(initial.tab === 'partners' ? initial.partner ?? null : null);
  const view = VARIANTS[variant], sidebar = view === 'Sidebar';
  // Inside the prototype's phone frame there is no real safe area, but the frame draws a home indicator:
  // give sheets the iPhone's 34px bottom inset so their last line clears it.
  useEffect(() => {
    if (!initial.embed) return;
    document.documentElement.style.setProperty('--safe-bottom', '34px');
    return () => document.documentElement.style.removeProperty('--safe-bottom');
  }, [initial.embed]);
  // Phones open the filters as a Vaul bottom sheet instead of the side drawer. The Sidebar view keeps its own layout.
  const phone = usePhone();
  const Filters = phone ? PromoFilterSheet : PromoFilterDrawer;
  // The order is inside the filters, on a computer as on a phone; the rail has no room for it, so there it stands over the cards.
  const sortInSheet = !sidebar;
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
  // The end date decides, not the CMS status: an offer that has ended leaves the active list by itself (marketing's rule).
  const dated = useMemo(() => { const today = new Date(); return OFFERS.map(o => ({ ...o, status: timing(o, today).state === 'done' ? 'done' : 'live' })); }, []);

  const needle = normaliseSearch(query);
  const run = st => dated.filter(o => matches(o, st, aud, needle));
  // An option's count is what the list would hold with that option alone chosen in its group.
  const countFor = (key, v) => run({ ...f, [key]: Array.isArray(f[key]) ? [v] : v, ...(key === 'line' ? { product: [] } : {}) }).length;
  const update = next => setF(next);
  const clearAll = () => { setF(BASE); setQuery(''); if (sortInSheet) setSort('popular'); };
  const dv = useDayaviFilters(initial, needle, normaliseSearch, sort);
  const clearDayavi = () => { dv.clear(); setQuery(''); if (sortInSheet) setSort('popular'); };
  const pv = usePartnerFilters(initial, needle, normaliseSearch, tabSort);
  const clearPartners = () => { pv.clear(); setQuery(''); if (sortInSheet) setSort('popular'); };

  let results = run(f);
  if (sort === 'ending') results = [...results].sort((a, b) => endOf(a.end) - endOf(b.end));
  // No publish date in the CMS yet — newest-added stands in for it.
  else if (sort === 'new') results = [...results].reverse();
  // Finished offers always sit after the live ones, the latest to end first, whatever the order chosen.
  results = [...results.filter(o => o.status === 'live'), ...results.filter(o => o.status !== 'live').sort((a, b) => endOf(b.end) - endOf(a.end))];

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
    .map(g => ({ ...g, label: g.id === 'line' ? 'კატეგორია' : g.label, options: g.options.filter(o => o.v === 'all' || dated.some(x => x.aud.includes(aud) && matches(x, { ...BASE, status: [], [g.id]: Array.isArray(BASE[g.id]) ? [o.v] : o.v }, aud, ''))) })).filter(usable)
    // პროდუქტი → კონკრეტული პროდუქტი: a checked category opens its products.
    .map(g => g.id !== 'line' ? g : { ...g, options: g.options.map(o => ({ ...o, kids: D.products.filter(([k, line]) => line === o.v && dated.some(x => x.aud.includes(aud) && x.product === k)).map(([k, , label]) => ({ v: k, label })) })) });

  const applied = [
    ...WHO.filter(([v]) => v !== 'all' && v === f.seg).map(([, label]) => ({ key: 'seg', label, remove: () => setF(x => ({ ...x, seg: 'all' })) })),
    ...PKG.filter(([v]) => v !== 'all' && v === f.pkg).map(([, label]) => ({ key: 'pkg', label, remove: () => setF(x => ({ ...x, pkg: 'all' })) })),
    ...(biz ? SIZE.filter(([v]) => v !== 'all' && v === f.size).map(([, label]) => ({ key: 'size', label, remove: () => setF(x => ({ ...x, size: 'all' })) })) : []),
    // The default is not something the visitor chose, so it shows no chip.
    ...(f.status.join() === BASE.status.join() ? [] : D.status.filter(([v]) => f.status.includes(v)).map(([v, label]) => ({ key: 'status', label, remove: () => setF(x => toggle(x, 'status', v)) }))),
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
    // only what differs from the defaults (promo-swiss.jsx)
    if (!swiss) p.set('design', 'now');
    if (!three) p.set('row', '4');
    if (swiss && !columns) p.set('columns', '0');
    if (swiss && !sides) p.set('sides', '0');
    if (swiss && corners !== '8') p.set('corners', corners);
    if (look !== 'now') p.set('window', look);
    if (lines !== 'one') p.set('lines', lines);
    if (marks !== 'fable') p.set('marks', marks);
    if (limit !== 'buttons') p.set('limit', limit);
    if (where !== 'now') p.set('where', where);
    if (biz) p.set('audience', 'business');
    if (tab === 'dayavi') dv.params.forEach(([k, v]) => { if (v) p.set(k, v); });
    else if (tab === 'partners') pv.params.forEach(([k, v]) => { if (v) p.set(k, v); });
    else {
      if (biz && f.size !== 'all') p.set('size', f.size);
      if (f.seg !== 'all') p.set('filter', f.seg);
      if (f.pkg !== 'all') p.set('pkg', f.pkg);
      if (f.status.join() !== BASE.status.join()) p.set('status', f.status.join(','));
      if (f.line.length) p.set('category', f.line.join(','));
      if (f.product.length) p.set('product', f.product.join(','));
    }
    if (tabSort !== 'popular') p.set('sort', tabSort);
    if (query.trim()) p.set('q', query.trim());
    return p.toString().replaceAll('%2C', ',');
  }, [variant, swiss, three, columns, sides, corner, look, lines, marks, limit, where, tab, offerId, partnerId, biz, f, dvKey, pvKey, tabSort, query]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const url = new URL(window.location.href);
    const footer = url.searchParams.get('footer'), phone = url.searchParams.get('phone'); // written by components/FooterPanel.jsx and phone-version/PhonePanel.jsx
    url.search = qs;
    if (footer) url.searchParams.set('footer', footer);
    if (phone) url.searchParams.set('phone', phone);
    window.history.replaceState(null, '', url);
  }, [qs]);

  const searchBox = look => <form className={look} data-wide={sidebar || undefined} role="search" onSubmit={e => e.preventDefault()}>
    <Icon name="search" />
    <label className="site-sr-only" htmlFor="promo-search">შეთავაზების ძებნა</label>
    <input id="promo-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="ძიება"
      onKeyDown={e => { if (e.key === 'Escape') { setQuery(''); e.currentTarget.blur(); } }} />
    {query && <button type="button" className={s.clear} aria-label="ძებნის გასუფთავება" onClick={e => { setQuery(''); e.currentTarget.form.querySelector('input').focus(); }}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button>}
  </form>;

  // What each tab shows: its list, the number of cards in it, the chips and, beside the Sidebar, its rail.
  const none = (text, onClear) => <div className={s.empty}><p>{text}</p><button type="button" className={s.emptyAction} onClick={onClear}>ყველას ჩვენება</button></div>;
  const joinAmong = !partnerChips.length && !query.trim() ? { at: three ? JOIN_AT - 1 : JOIN_AT, node: <JoinCard {...list.card} /> } : null;
  const here = {
    bank: { id: 'promo-count', label: `${results.length} შეთავაზება`, chips: bankChips, onClear: clearAll,
      rail: { groups: sidebarGroups, appliedCount: applied.length, onPick: (g, v) => setF(x => pick(x, g, v)) },
      body: results.length ? <BankCards {...cards} offers={results} /> : none('შეთავაზება ვერ მოიძებნა', clearAll) },
    dayavi: { id: 'dayavi-count', label: `${dv.results.length} აქცია`, chips: dayaviChips, onClear: clearDayavi,
      rail: { groups: dv.sidebarGroups, appliedCount: dv.applied.length, onPick: (g, v) => dv.setF(x => pickDayavi(x, g, v)) },
      body: dv.results.length ? <DayaviCards {...cards} marks={marks} offers={dv.results} onOpen={setOfferId} /> : none('აქცია ვერ მოიძებნა', clearDayavi) },
    partners: { id: 'partners-count', label: `${pv.results.length} პარტნიორი`, chips: partnerChips, onClear: clearPartners,
      rail: { groups: pv.sidebarGroups, appliedCount: pv.applied.length, onPick: (g, v) => pv.setF(x => pickPartner(x, g, v)) },
      body: pv.results.length ? <><PartnerCards {...cards} marks={marks} partners={pv.results} onOpen={setPartnerId} insert={joinAmong} />{!joinAmong && <EndJoin />}</> : none('პარტნიორი ვერ მოიძებნა', clearPartners) },
  }[tab];
  // One filters button per tab.
  const shared = { ...(sortInSheet && sortProps), renderIcon: name => <Icon name={name} size={18} /> };
  const filters = {
    bank: <Filters key="bank" {...shared} applied={f} groups={drawerGroups} count={bankChips.length} countFor={st => run(st).length} onApply={update} pick={pick} extraReset={{ product: [] }} />,
    dayavi: <Filters key="dayavi" {...shared} applied={dv.f} groups={dv.drawerGroups} count={dayaviChips.length} countFor={dv.countAll} onApply={dv.setF} pick={pickDayavi} extraReset={dv.extraReset} applyLabel="აქციების ჩვენება" />,
    partners: <Filters key="partners" {...shared} applied={pv.f} groups={pv.drawerGroups} count={partnerChips.length} countFor={pv.countAll} onApply={pv.setF} pick={pickPartner} extraReset={pv.extraReset} applyLabel="პარტნიორების ჩვენება" />,
  }[tab];
  const chooseTab = id => { setTab(id); setOfferId(null); setPartnerId(null); };
  // From a partner's panel to one of its offers: the აქციები tab, with that offer open.
  const openOffer = id => { setPartnerId(null); setTab('dayavi'); setOfferId(id); };

  return <div className={s.root}>
    <a className="skip-link" href="#promotions-main">გადასვლა შინაარსზე</a>
    <HeaderSwitch position="above" />
    <main id="promotions-main" className={s.main}>
      {!sidebar ? <>
        <PromoTop title="შეთავაზებები" tabs={TABS} tab={tab} onTab={chooseTab} search={searchBox(topCss.search)} filters={filters}
          countId={here.id} count={here.label} asked={here.chips.length > 0 || needle !== ''} chips={here.chips} onClear={here.onClear} />
        <section id="promo-list-panel" className={s.results} aria-labelledby={here.id}>{here.body}</section>
      </> : <>
        <div className={s.head}>
          <h1 className={s.title}>შეთავაზებები</h1>
          <nav className={s.tabs} aria-label="შეთავაზებების ტიპი">
            {TABS.map(([id, label]) => <a key={id} className={s.tab} aria-current={id === tab ? 'page' : undefined} href={id === 'bank' ? '/promotions' : `?tab=${id}`}
              onClick={e => { e.preventDefault(); chooseTab(id); }}>{label}</a>)}
          </nav>
        </div>
        <div className={s.body} data-collapsed={!railOpen || undefined}>
          {railOpen && <PromoSidebar key={tab} {...here.rail} onClear={here.onClear} onHide={() => setRailOpen(false)} />}
          <section className={s.results} aria-labelledby={here.id}>
            <div className={s.railBar}>
              {!railOpen && <button type="button" className={s.showRail} aria-expanded={false} onClick={() => setRailOpen(true)}><PanelIcon /><span>ფილტრები</span>{here.chips.length > 0 && <span className={s.showRailCount}>{here.chips.length}</span>}</button>}
              {searchBox(s.search)}
            </div>
            <div className={s.bar}>
              <h2 id={here.id} className={s.countLabel} aria-live="polite">{here.label}</h2>
              {here.chips.map(c => <button key={`${c.key}:${c.label}`} type="button" className={s.chip} onClick={c.remove} aria-label={`${c.label} — მოხსნა`}>{c.label}<span aria-hidden="true">×</span></button>)}
              <PromoSort value={tabSort} options={sorts} onChange={setSort} />
            </div>
            {here.body}
          </section>
        </div>
      </>}
      <OfferSheet lined={swiss} look={look} lines={lines} limit={limit} where={where} id={offerId} onClose={() => setOfferId(null)} />
      <PartnerSheet lined={swiss} look={look} lines={lines} limit={limit} where={where} id={partnerId} onClose={() => setPartnerId(null)} onOffer={openOffer} />
    </main>
    <SiteFooter />
    {!initial.embed && <PromoDial design={design} onDesign={chooseDesign} row={row} onRow={chooseRow} columns={columns} onColumns={setColumns} sides={sides} onSides={setSides} corners={corners} onCorners={setCorners} look={look} onLook={setLook} lines={lines} onLines={setLines} />}
  </div>;
}
