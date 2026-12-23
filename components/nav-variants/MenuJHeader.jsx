'use client';

// J · "მენიუ J" (claude.ai/artifact/BHk843Qzwa4f9aebQNhthV, W-Menu-J): the prototype's structure and data —
// segments (+ the four business verticals), a section row whose პროდუქტები and პაკეტები open panels, and the products
// panel's credit / non-credit category list (hover or click selects, with menu aim) beside the chosen category's products —
// drawn in the production header's language: its actions, links, hover arrows, gradient underline, panels and motion.
import { useEffect, useRef, useState } from 'react';
import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import { usePathname } from 'next/navigation';
import { Cross2Icon, GlobeIcon, MagnifyingGlassIcon } from '@radix-ui/react-icons';
import Search from '../SiteSearch';
import { Arrow, Brand, Chevron, Destination, Group, MenuLink } from '../SiteHeader';
import { useDesktopNavigationMotion } from '../useDesktopNavigationMotion';
import { englishHref, videoHref } from '../../data/site-navigation.mjs';
import { normaliseSearch } from '../../data/site-search.mjs';
import J from './menu-j.json';
import { Frame, MobileMenu } from './VariantHeader';
import { href } from './data.mjs';
import './nav-variants.css';
import './nav-looks.css';

const PANEL_IDS = ['products', 'packages'];
const bankHref = 'https://onelink.to/mycredo';
// "ყველა - …" goes to the existing category page where Menu-v2 has one.
const CATEGORY_URL = { coins: '/products/loans', percent: '/products/installments', card: '/products/cards', shield: '/products/insurance', piggy: '/products/deposits', swap: '/products/transfers', globe: '/products/remittances', doc: '/products/accounts' };
const categoryHref = c => href(c.name === 'საკრედიტო ბარათები' ? '/products/cards?type=credit' : CATEGORY_URL[c.icon] ?? '');

function Icon({ name, className }) {
  return <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: J.icons[name] }} />;
}

/* ---------- The prototype's data rules ---------- */
// Segments with a page of their own on this site: the menu item opens that page instead of refilling the products panel.
const SEGMENT_PAGES = { emigrants: '/emigrants', expats: '/expats' };
const SEGMENTS = J.segments.map(s => ({ key: s.k, label: s.label }));
/** The segment whose page is open (undefined on the homepage and shared pages such as the offers). */
const segmentAt = pathname => Object.keys(SEGMENT_PAGES).find(key => SEGMENT_PAGES[key] === pathname);
/** Where a segment leads. The open page's own segment stays a button, and ფიზიკური პირები leads back to the homepage. */
const segmentPage = (item, home) => (item.key === home ? undefined : home && item.key === 'personal' ? '/' : SEGMENT_PAGES[item.key]);
const VERTICALS = J.verticals.map(v => ({ key: `v:${v.k}`, label: v.short, vert: v.k }));

/** Left column: groups with their categories. A vertical replaces both groups with its own cards. */
function categories(seg, vert) {
  const v = J.verticals.find(x => x.k === vert);
  if (v) return [{ label: v.label, n: v.n, cats: v.cards.map(c => ({ name: c.name, n: c.n, icon: c.icon, subs: [{ t: '', items: c.items }] })) }];
  return J.grouped[seg] ?? [];
}
/** Right side: typed sub-lists side by side, or one flat list split into 1–3 columns. */
function layout(cat) {
  const subs = cat.subs?.length ? cat.subs : [{ t: '', items: [] }];
  const shown = subs.reduce((n, sb) => n + sb.items.length, 0);
  if (subs.length > 1 || subs[0].t) return { cols: Math.min(3, subs.length), subs };
  const cols = shown <= 4 ? 1 : shown <= 10 ? 2 : 3;
  const per = Math.ceil(subs[0].items.length / cols) || 1;
  const split = [];
  for (let i = 0; i < subs[0].items.length; i += per) split.push({ t: '', items: subs[0].items.slice(i, i + per) });
  return { cols, subs: split };
}
// Groups are keyed by href, and the inventory reuses a URL inside some categories.
const unique = list => list.map((l, n) => (list.findIndex(x => x.href === l.href) === n ? l : { ...l, href: `${l.href}#${n}` }));

/* ---------- Catalog search: scoped to the open segment, unlike the site-wide search dialog ---------- */
// Typed on a Latin layout by mistake ("sesxi"), read as the Georgian keyboard would have produced it ("სესხი").
const GEORGIAN_LAYOUT = { a: 'ა', b: 'ბ', g: 'გ', d: 'დ', e: 'ე', v: 'ვ', z: 'ზ', T: 'თ', i: 'ი', k: 'კ', l: 'ლ', m: 'მ', n: 'ნ', o: 'ო', p: 'პ', J: 'ჟ', r: 'რ', s: 'ს', t: 'ტ', u: 'უ', f: 'ფ', q: 'ქ', R: 'ღ', y: 'ყ', S: 'შ', C: 'ჩ', c: 'ც', Z: 'ძ', w: 'წ', W: 'ჭ', x: 'ხ', j: 'ჯ', h: 'ჰ' };
// Georgian endings change with case and number (იპოთეკა → იპოთეკური, ბარათი → ბარათები): longer words match on their stem.
const stem = word => (word.length >= 4 && /[აეიოუ]$/.test(word) ? word.slice(0, -1) : word);
const searchTerms = query => [...new Set([query, [...query].map(ch => GEORGIAN_LAYOUT[ch] ?? ch).join('')].map(q => normaliseSearch(q).split(' ').map(stem).join(' ')).filter(Boolean))];
/** Each category with only its matching products (a match on the product, its sub-type or the category name). */
function searchCatalog(groups, query) {
  const terms = searchTerms(query);
  const hit = text => { const key = normaliseSearch(text); return terms.find(term => term.split(' ').every(word => key.includes(word))); };
  return groups.map(g => {
    const cats = g.cats.map(c => {
      const seen = new Set();
      const items = c.subs.flatMap(sb => sb.items.filter(x => hit(`${x.name} ${sb.t} ${c.name}`) && !seen.has(x.name) && seen.add(x.name)));
      return { ...c, items, found: items.length };
    });
    return { ...g, cats, found: cats.reduce((n, c) => n + c.found, 0) };
  });
}
function Highlight({ text, query }) {
  const lower = text.toLocaleLowerCase('ka-GE');
  for (const term of searchTerms(query)) {
    const at = lower.indexOf(term);
    if (at >= 0) return <>{text.slice(0, at)}<mark className="nvj-mark">{text.slice(at, at + term.length)}</mark>{text.slice(at + term.length)}</>;
  }
  return text;
}
const SEARCHABLE = [...SEGMENTS, ...VERTICALS];
/** Where else the query has results, so an empty segment can point to the right one. */
function elsewhere(seg, vert, query) {
  return SEARCHABLE.filter(x => (vert ? x.vert !== vert : x.vert || x.key !== seg))
    .map(x => ({ ...x, found: searchCatalog(categories(x.vert ? 'business' : x.key, x.vert ?? ''), query).reduce((n, g) => n + g.found, 0) }))
    .filter(x => x.found > 0);
}

function SearchField({ query, onQuery, label }) {
  const inputRef = useRef(null);
  return <div className="nvj-search">
    <MagnifyingGlassIcon className="nvj-search-icon" aria-hidden="true" />
    <input ref={inputRef} type="search" value={query} placeholder="მოძებნე" aria-label={`პროდუქტის ძებნა: ${label}`} autoComplete="off" spellCheck={false}
      onChange={e => onQuery(e.target.value)}
      onKeyDown={e => { if (e.key === 'Escape' && query) onQuery(''); }} />
    {query && <button type="button" className="nvj-search-clear" aria-label="ძებნის გასუფთავება" onClick={() => { onQuery(''); inputRef.current?.focus({ preventScroll: true }); }}><Cross2Icon /></button>}
  </div>;
}

/* ---------- Menu aim ---------- */
/** Hover selects a category at once, except while the pointer is heading for the product list: the categories it
 *  crosses on the way are skipped, and one it comes to rest on is selected after a short pause. Leaving the
 *  column keeps the selection, so the list stays put while the pointer travels into it. */
function useMenuAim(targetRef, onSelect) {
  const points = useRef([]);
  const timer = useRef(null);
  const over = useRef(-1);
  useEffect(() => () => clearTimeout(timer.current), []);
  const aiming = () => {
    const box = targetRef.current?.getBoundingClientRect();
    const pts = points.current;
    if (!box || pts.length < 2) return false;
    const prev = pts[0], cur = pts[pts.length - 1];
    if (cur.x <= prev.x) return false;
    // The pointer is inside the triangle between its last position and the list's left edge (with some slack).
    const slope = (a, b) => (b.y - a.y) / (b.x - a.x);
    const top = { x: box.left, y: box.top - 40 }, bottom = { x: box.left, y: box.bottom + 40 };
    return slope(cur, top) < slope(prev, top) && slope(cur, bottom) > slope(prev, bottom);
  };
  const attempt = i => {
    clearTimeout(timer.current);
    if (!aiming()) { onSelect(i); return; }
    const at = points.current[points.current.length - 1];
    timer.current = setTimeout(() => {
      if (over.current !== i) return;
      if (points.current[points.current.length - 1] === at) onSelect(i); else attempt(i);
    }, 250);
  };
  const move = event => { points.current = [...points.current.slice(-3), { x: event.clientX, y: event.clientY }]; };
  return {
    move,
    enter: (i, event) => { move(event); over.current = i; attempt(i); },
    leave: () => { over.current = -1; clearTimeout(timer.current); },
  };
}

/* ---------- Panels ---------- */
function ProductsPanel({ seg, vert, query, onQuery, onPick, onChoose }) {
  const groups = categories(seg, vert);
  const all = groups.flatMap(g => g.cats);
  const [lock, setLock] = useState(0);
  const listRef = useRef(null);
  const aim = useMenuAim(listRef, setLock);
  const [only, setOnly] = useState(-1);
  const searching = Boolean(query.trim());
  const found = searching ? searchCatalog(groups, query) : null;
  const foundCats = found?.flatMap(g => g.cats) ?? [];
  const total = found?.reduce((n, g) => n + g.found, 0) ?? 0;
  const scope = (SEARCHABLE.find(x => (vert ? x.vert === vert : x.key === seg)) ?? SEGMENTS[0]).label;
  const setQuery = value => { onQuery(value); setOnly(-1); };
  const index = lock < all.length ? lock : 0;
  const selected = searching ? only : index;
  const cur = all[index] ?? { name: '', n: 0, subs: [] };
  const { cols, subs } = layout(cur);
  const shown = searching ? foundCats.filter((c, i) => c.found && (only < 0 || i === only)) : [];
  let offset = 0;
  return <div className="nvj-products">
    <div className="nvj-rail">
      <SearchField query={query} onQuery={setQuery} label={scope} />
      <div className="nvj-cats" role="tablist" aria-orientation="vertical" aria-label="პროდუქტის კატეგორია" onMouseMove={aim.move} onMouseLeave={aim.leave}>
        {(found ?? groups).map(g => {
          const from = offset;
          offset += g.cats.length;
          return <div key={g.label} className="nvj-group">
            <div className="nvj-group-head"><span>{g.label}</span><span>{searching ? g.found : g.n}</span></div>
            {g.cats.map((c, k) => {
              const i = from + k;
              const empty = searching && !c.found;
              const choose = () => { if (searching) setOnly(only === i ? -1 : i); else setLock(i); };
              return <button key={c.name} type="button" role="tab" className="nvj-cat" aria-selected={i === selected} disabled={empty} data-empty={empty ? '' : undefined} onClick={choose} onMouseEnter={event => { if (!searching) aim.enter(i, event); }}>
                <Icon name={c.icon} className="nvj-cat-icon" />
                <span className="nvj-cat-name">{c.name}</span>
                <span className="nvj-cat-n">{searching ? c.found : c.n}</span>
              </button>;
            })}
          </div>;
        })}
      </div>
    </div>
    {searching
      ? <div className="nvj-list" role="tabpanel" aria-live="polite">
          {total > 0
            ? <div className="nvj-list-body">
                <p className="nvj-list-head">{total} შედეგი<span>„{query.trim()}“ · {scope}{only >= 0 && <> · <button type="button" className="nvj-link-button" onClick={() => setOnly(-1)}>ყველა კატეგორია</button></>}</span></p>
                <div className="nvj-results">
                  {shown.map(c => <section key={c.name} className="nvj-sub">
                    <h3>{c.name} <span>{c.found}</span></h3>
                    <ul>{c.items.map(x => <li key={x.name}><MenuLink item={{ label: <Highlight text={x.name} query={query} />, href: href(x.url) }} desktop onChoose={onChoose} showDetail={false} /></li>)}</ul>
                  </section>)}
                </div>
              </div>
            : <NoResults query={query.trim()} scope={scope} others={elsewhere(seg, vert, query)} onPick={onPick} onClear={() => setQuery('')} />}
        </div>
      : <div ref={listRef} className="nvj-list" role="tabpanel">
          <div key={cur.name} className="nvj-list-body nvj-list-swap">
            <p className="nvj-list-head">{cur.name}<span>{cur.n} პროდუქტი</span></p>
            <div className="nvj-list-grid" style={{ '--nvj-cols': cols }}>
              {subs.map((sb, n) => <section key={`${cur.name}-${n}`} className="nvj-sub">
                {sb.t && <h3>{sb.t}</h3>}
                <ul>{sb.items.map(x => <li key={x.name}><MenuLink item={{ label: x.name, href: href(x.url) }} desktop onChoose={onChoose} showDetail={false} /></li>)}</ul>
              </section>)}
            </div>
          </div>
          <div className="site-menu-footer nvj-list-footer"><NavigationMenu.Link asChild><Destination className="site-footer-link" href={categoryHref(cur)} onClick={onChoose}>ყველა - {cur.name} ({cur.n})<Arrow /></Destination></NavigationMenu.Link></div>
        </div>}
  </div>;
}

/** Mobile drawer: the same scoped search, results as the drawer's own product groups. */
function MobileResults({ seg, vert, query, onQuery, onPick, onChoose }) {
  const found = searchCatalog(categories(seg, vert), query).flatMap(g => g.cats).filter(c => c.found);
  const total = found.reduce((n, c) => n + c.found, 0);
  const scope = (SEARCHABLE.find(x => (vert ? x.vert === vert : x.key === seg)) ?? SEGMENTS[0]).label;
  if (!total) return <div className="nvj-mobile-results" aria-live="polite"><NoResults query={query.trim()} scope={scope} others={elsewhere(seg, vert, query)} onPick={onPick} onClear={() => onQuery('')} /></div>;
  return <div className="nvj-mobile-results" aria-live="polite">
    <p className="nvj-list-head">{total} შედეგი<span>{scope}</span></p>
    <div className="site-mobile-products">
      {found.map((c, i) => <Group key={c.name} group={{ id: `m-search-${i}`, label: `${c.name} (${c.found})`, links: unique(c.items.map(x => ({ label: <Highlight text={x.name} query={query} />, href: href(x.url) }))) }} onChoose={onChoose} />)}
    </div>
  </div>;
}

function NoResults({ query, scope, others, onPick, onClear }) {
  return <div className="nvj-list-body nvj-empty">
    <p className="nvj-list-head">„{query}“<span>{scope} — ვერ მოიძებნა</span></p>
    {others.length > 0
      ? <><p className="nvj-empty-text">ეს პროდუქტი სხვა სეგმენტებშია:</p>
          <ul className="nvj-empty-list">{others.map(x => <li key={x.key}><button type="button" className="site-footer-link" onClick={() => onPick(x)}>{x.label} <span>({x.found})</span><Arrow /></button></li>)}</ul></>
      : <p className="nvj-empty-text">სცადე სხვა სიტყვა ან დაგვიკავშირდი ვიდეო ბანკით.</p>}
    <div className="nvj-empty-actions">
      <button type="button" className="site-action site-action-secondary" onClick={onClear}>ძებნის გასუფთავება</button>
      <Destination className="site-action site-action-secondary" href={videoHref}>ვიდეო ბანკი<Arrow /></Destination>
    </div>
  </div>;
}

function PackagesPanel({ seg, onChoose }) {
  const intro = J.intro[seg] ?? J.intro.personal;
  return <div className="site-compact-panel nvj-packs">
    <div className="nvj-pack-grid">
      {J.packs.map(p => <NavigationMenu.Link key={p.name} asChild><Destination className="nvj-pack" href={href(p.url)} onClick={onChoose}>
        <span className="nvj-plastic" style={{ background: `linear-gradient(135deg, ${p.c1} 0%, ${p.c2} 100%)` }} aria-hidden="true">
          <span className="nvj-plastic-brand">CREDO BANK</span>
          <span className="nvj-plastic-chip" />
          <span className="nvj-plastic-mark"><i /><i /></span>
        </span>
        <span className="site-product-title">{p.name}<Arrow /></span>
        <span className="nvj-pack-short">{p.short}</span>
      </Destination></NavigationMenu.Link>)}
    </div>
    <aside className="site-compact-aside">
      <span className="nvj-kick">{intro.kick}</span>
      <p>შეადარე პირობები და აირჩიე შენზე მორგებული პაკეტი.</p>
      <MenuLink item={{ label: 'პაკეტების შედარება', href: href('/packages') }} desktop onChoose={onChoose} showDetail={false} />
    </aside>
  </div>;
}

/* ---------- Header ---------- */
function SegmentLabel({ label }) {
  return <span className="nvj-seg-label" data-label={label} data-latin={/^[A-Za-z]/.test(label) || undefined}>{label}</span>;
}

/** A segment: a link when it has its own page, otherwise a button that switches the menu to it. */
function SegmentItem({ item, home, on, onPick, className, children }) {
  const page = segmentPage(item, home);
  return page
    ? <Destination className={className} href={page}>{children}</Destination>
    : <button type="button" className={className} aria-pressed={on} onClick={() => onPick(item)}>{children}</button>;
}

// The six segments sit beside the logo; the four business verticals open from "მეტი" (BOG's "···"), which takes the
// chosen vertical's name while one is active.
function Segments({ seg, vert, home, onPick }) {
  const [more, setMore] = useState(false);
  const moreRef = useRef(null);
  useEffect(() => {
    if (!more) return undefined;
    const outside = event => { if (!moreRef.current?.contains(event.target)) setMore(false); };
    const escape = event => { if (event.key === 'Escape') setMore(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [more]);
  const active = VERTICALS.find(v => seg === 'business' && vert === v.vert);
  return <nav className="nvx-segments nvj-segments" aria-label="სეგმენტი" data-nvj-keep-open="">
    {SEGMENTS.map(item => <SegmentItem key={item.key} item={item} home={home} on={item.key === seg && !vert} onPick={onPick} className="nvx-segment"><SegmentLabel label={item.label} /></SegmentItem>)}
    <div className="nvj-more" ref={moreRef}>
      <button type="button" className="nvx-segment nvj-more-trigger" aria-pressed={Boolean(active)} aria-expanded={more} aria-haspopup="true" onClick={() => setMore(m => !m)}>
        <SegmentLabel label={active?.label ?? 'მეტი'} /><Chevron />
      </button>
      {more && <ul className="nvj-more-menu">
        {VERTICALS.map(v => <li key={v.key}><button type="button" aria-pressed={v === active} onClick={() => { setMore(false); onPick(v); }}>{v.label}</button></li>)}
      </ul>}
    </div>
  </nav>;
}

// Yesterday's row: all ten segments in a line, the business verticals after a divider.
function ClassicSegments({ seg, vert, home, onPick }) {
  const tab = item => {
    const on = item.vert ? seg === 'business' && vert === item.vert : item.key === seg && !vert;
    return <SegmentItem key={item.key} item={item} home={home} on={on} onPick={onPick} className="nvx-segment">{item.label}</SegmentItem>;
  };
  return <nav className="nvx-segments nvj-segments" aria-label="სეგმენტი" data-nvj-keep-open="">
    {SEGMENTS.map(tab)}
    <span className="nvj-segment-divider" aria-hidden="true" />
    {VERTICALS.map(tab)}
  </nav>;
}

function mobileSections(seg, vert) {
  const products = { id: 'products', label: 'პროდუქტები', kind: 'compact', groups: categories(seg, vert).flatMap(g => g.cats).map((c, i) => ({ id: `m-${i}`, label: c.name, count: c.n, href: categoryHref(c) === '#' ? undefined : categoryHref(c), links: unique(c.subs.flatMap(sb => sb.items).map(x => ({ label: x.name, href: href(x.url) }))) })) };
  const packages = { id: 'packages', label: 'პაკეტები', kind: 'compact', groups: [{ id: 'm-packs', label: 'პაკეტები', href: href('/packages'), links: J.packs.map(p => ({ label: p.name, href: href(p.url) })) }] };
  const rest = (J.sections[seg] ?? []).filter(s => s.key !== 'packages').map(s => ({ id: s.key, label: s.title, href: href(s.url) }));
  return [products, packages, ...rest];
}

/** The drawer opens with the current segment's chip in view (the row scrolls sideways). */
const showCurrentChip = row => {
  const chip = row?.querySelector('[aria-pressed=true]');
  if (chip) row.scrollLeft += chip.getBoundingClientRect().left - row.getBoundingClientRect().left - 16;
};

// Two mobile drawer proposals, switchable from a floating picker inside the drawer; `?menu=dropdown|slide` picks one.
// It opens with the dropdowns (Tazo's pick, 23 Dec 2026).
const MOBILE_MODES = [{ id: 'dropdown', label: 'Dropdown' }, { id: 'slide', label: 'Slide-in' }];

// From the bank's prototype: all ten in a row with their icons, the chosen one a filled pill. Every item has the pill's room, so nothing moves.
const SEGMENT_ICONS = Object.fromEntries([...J.segments.map(s => [s.k, s.icon]), ...J.verticals.map(v => [`v:${v.k}`, v.icon])]);
function PillSegments({ seg, vert, home, onPick }) {
  return <nav className="nvp-segments" aria-label="სეგმენტი" data-nvj-keep-open="">
    {[...SEGMENTS, ...VERTICALS].map(item => <SegmentItem key={item.key} item={item} home={home} on={item.vert ? seg === 'business' && vert === item.vert : item.key === seg && !vert} onPick={onPick} className="nvp-segment">
      <Icon name={SEGMENT_ICONS[item.key]} className="nvp-segment-icon" />{item.label}
    </SegmentItem>)}
  </nav>;
}

// layout="bar" (default): white row with logo + segments, sections on a Credo-blue bar (BOG-style).
// layout="classic": yesterday's version, logo + actions, a segment row, then the sections, all on white.
// look: three ways to mark the two levels, on top of bar (22 Dec 2026, being tried on /emigrants): 'line', 'plate', 'strip'. Styles in nav-looks.css.
// 'pills' is the row marketing asked for: all ten segments with icons in a row of their own, the chosen one a pill. Kept to compare.
// switchable={false}: a page with its design settled, without the drawer's review switcher.
export function MenuJHeader({ layout = 'bar', look = '', switchable = true }) {
  const [mobileMode, setMobileMode] = useState('dropdown');
  // `?embed=1` comes from the phone-frame showcase (/prototypes/mobile-menu): menu open, no floating switcher, mode set by postMessage.
  const [embedded, setEmbedded] = useState(false);
  // Only the menu screens ask for a mode; other framed pages (the offers screen) load with the menu closed.
  const [openOnLoad, setOpenOnLoad] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('menu');
    if (MOBILE_MODES.some(m => m.id === requested)) setMobileMode(requested);
    if (!params.has('embed')) return;
    setEmbedded(true);
    setOpenOnLoad(params.has('menu'));
    document.documentElement.setAttribute('data-embed', '');
    // The showcase's switcher sits outside the frame and posts the chosen mode in.
    const receive = event => {
      if (event.origin === window.location.origin && event.data?.type === 'credo:menu-mode' && MOBILE_MODES.some(m => m.id === event.data.mode)) setMobileMode(event.data.mode);
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);
  const chooseMode = id => {
    setMobileMode(id);
    const url = new URL(window.location.href);
    url.searchParams.set('menu', id);
    window.history.replaceState(null, '', url);
  };
  const pathname = usePathname();
  const home = segmentAt(pathname);
  const [seg, setSeg] = useState(home ?? 'personal');
  const [vert, setVert] = useState('');
  const [query, setQuery] = useState('');
  const nav = useDesktopNavigationMotion({ openMs: 320, switchMs: 600, closeMs: 260 });
  const sections = J.sections[seg] ?? [];
  const visualIndex = PANEL_IDS.indexOf(nav.visualValue);
  const current = [...SEGMENTS, ...VERTICALS].find(x => (vert ? x.vert === vert : x.key === seg));
  // Picking a segment shows its products, as in the prototype (desktop only; mobile uses the drawer).
  const pick = item => {
    setSeg(item.vert ? 'business' : item.key);
    setVert(item.vert ?? '');
    if (window.matchMedia('(min-width:1200px)').matches) nav.changeValue('products');
  };
  // Segments sit outside the Radix root: leaving the panel for them, or clicking one, must not close the panel it is about to refill.
  const overSegments = useRef(false);
  // Typing in the catalog search keeps the panel open when the pointer drifts off it; Escape clears the query before it closes the menu.
  const searchFocused = () => Boolean(document.activeElement?.closest?.('.nvj-search'));
  const frameNav = {
    ...nav,
    changeValue: value => { if (!value && (overSegments.current || searchFocused())) return; nav.changeValue(value); },
    onKeyDownCapture: event => { if (event.key === 'Escape' && event.target.closest?.('.nvj-search') && event.target.value) return; nav.onKeyDownCapture(event); },
  };
  // Segments sit above the section bar: crossing the logo or the bar on the way down to the panel keeps it open; leaving the header closes it.
  const leaveSegments = event => { overSegments.current = false; const to = event.relatedTarget; if (!(to instanceof Node && event.currentTarget.closest('header')?.contains(to))) nav.close(); };
  const keepOpen = event => { if (event.target.closest?.('[data-nvj-keep-open]')) event.preventDefault(); };
  const panel = (id, body) => nav.presented && <NavigationMenu.Content forceMount ref={nav.registerPanel} className="site-nav-content" data-panel={id} data-visible={id === nav.visualValue} data-side={PANEL_IDS.indexOf(id) < visualIndex ? 'start' : 'end'} inert={id !== nav.value ? true : undefined} aria-hidden={id !== nav.value} onInteractOutside={keepOpen}>{body}</NavigationMenu.Content>;
  const trigger = (id, label) => <NavigationMenu.Trigger className="site-nav-link" data-nav-trigger={id}>{label}<Chevron /></NavigationMenu.Trigger>;

  const mobileMenu = <span className="nvx-mobile-only"><MobileMenu sections={mobileSections(seg, vert)} onOpen={nav.close} mode={mobileMode} startOpen={openOnLoad} className="nvj-drawer"
      toolbar={switchable && !embedded && <nav className="proto-picker nvj-mode-picker" aria-label="მობილური მენიუს ვარიანტი">
        {MOBILE_MODES.map(m => <button key={m.id} type="button" className="proto-picker-item" data-active={m.id === mobileMode ? '' : undefined} aria-pressed={m.id === mobileMode} onClick={() => chooseMode(m.id)}>{m.label}</button>)}
      </nav>}
      intro={<div className="nvj-mobile-intro">
        <SearchField query={query} onQuery={setQuery} label={current?.label ?? SEGMENTS[0].label} />
        <div ref={showCurrentChip} className="nvx-toggle nvj-toggle" role="group" aria-label="სეგმენტი">
          {[...SEGMENTS, ...VERTICALS].map(item => <SegmentItem key={item.key} item={item} home={home} on={item === current} onPick={pick} className="nvj-chip">{item.label}</SegmentItem>)}
        </div>
      </div>}
      results={close => (query.trim() ? <MobileResults seg={seg} vert={vert} query={query} onQuery={setQuery} onPick={pick} onChoose={close} /> : null)} /></span>;
  const sectionFrame = <Frame nav={frameNav} label="მთავარი ნავიგაცია">
    <NavigationMenu.Item value="products" className="site-desktop-item">
      {trigger('products', 'პროდუქტები')}
      {panel('products', <ProductsPanel key={`${seg}-${vert}`} seg={seg} vert={vert} query={query} onQuery={setQuery} onPick={pick} onChoose={nav.close} />)}
    </NavigationMenu.Item>
    {sections.map(s => s.key === 'packages'
      ? <NavigationMenu.Item key={s.key} value="packages" className="site-desktop-item">
          {trigger('packages', s.title)}
          {panel('packages', <PackagesPanel seg={seg} onChoose={nav.close} />)}
        </NavigationMenu.Item>
      : <NavigationMenu.Item key={s.key} className="site-desktop-item"><NavigationMenu.Link asChild><Destination className="site-nav-link" href={href(s.url)} aria-current={href(s.url) === pathname ? 'page' : undefined} onClick={nav.close}>{s.title}</Destination></NavigationMenu.Link></NavigationMenu.Item>)}
  </Frame>;
  const segmentProps = { onPointerEnter: () => { overSegments.current = true; }, onPointerLeave: leaveSegments };

  if (layout === 'classic') return <header className="site-header nvx-header nvj-header nvj-classic" id="site-top" data-variant="j" data-nav-input={nav.input}>
    <div className="site-nav-backdrop" data-open={Boolean(nav.value)} aria-hidden="true" onPointerDown={nav.close} />
    <div className="site-header-layout">
      <div className="nvj-top">
        <Brand onClick={nav.close} />
        <div className="nvx-row-actions">
          <Destination className="site-action site-action-secondary nvx-desktop-only" href={videoHref}>ვიდეო ბანკი</Destination>
          <Destination className="site-action site-action-primary nvx-desktop-only" href={bankHref}>ინტერნეტბანკი</Destination>
          <Search onOpen={nav.close} />
          <Destination href={englishHref} className="site-language nvx-desktop-only" lang="en" aria-label="English website"><GlobeIcon />EN</Destination>
          {mobileMenu}
        </div>
      </div>
      <div className="nvj-segrow nvx-desktop-only" {...segmentProps}><ClassicSegments seg={seg} vert={vert} home={home} onPick={pick} /></div>
      {sectionFrame}
    </div>
  </header>;

  // The segments on a blue strip of their own, the sections beside the logo: the row people use most is the big one
  if (look === 'strip') return <header className="site-header nvx-header nvj-header nvl-strip" id="site-top" data-variant="j" data-nav-input={nav.input}>
    <div className="site-nav-backdrop" data-open={Boolean(nav.value)} aria-hidden="true" onPointerDown={nav.close} />
    <div className="nvl-strip-top nvx-desktop-only">
      <div className="nvl-strip-inner">
        <div {...segmentProps}><Segments seg={seg} vert={vert} home={home} onPick={pick} /></div>
        <Destination className="nvl-strip-link" href={videoHref}>ვიდეო ბანკი</Destination>
        <Destination className="nvl-strip-link" href={englishHref} lang="en" aria-label="English website"><GlobeIcon />EN</Destination>
      </div>
    </div>
    <div className="nvl-strip-row"><div className="site-header-layout">
      <div className="nvj-top">
        <Brand onClick={nav.close} />
        {sectionFrame}
        <div className="nvx-row-actions">
          <Search onOpen={nav.close} />
          <Destination className="site-action site-action-primary nvx-desktop-only" href={bankHref}>ინტერნეტბანკი</Destination>
          {mobileMenu}
        </div>
      </div>
    </div></div>
  </header>;

  const pills = look === 'pills';
  return <header className={`site-header nvx-header nvj-header nvj-bar-header${look ? ` nvl-${look}` : ''}`} id="site-top" data-variant="j" data-nav-input={nav.input}>
    <div className="site-nav-backdrop" data-open={Boolean(nav.value)} aria-hidden="true" onPointerDown={nav.close} />
    {/* Top row (white): logo, who you are (segments) and the actions. */}
    <div className="site-header-layout">
      <div className="nvj-top">
        <Brand onClick={nav.close} />
        {!pills && <div className="nvj-segwrap nvx-desktop-only" {...segmentProps}><Segments seg={seg} vert={vert} home={home} onPick={pick} /></div>}
        <div className="nvx-row-actions">
          <Search onOpen={nav.close} />
          <Destination href={englishHref} className="site-language nvx-desktop-only" lang="en" aria-label="English website"><GlobeIcon />EN</Destination>
          <Destination className="site-action site-action-primary nvx-desktop-only" href={bankHref}>ინტერნეტბანკი</Destination>
          {mobileMenu}
        </div>
      </div>
      {pills && <div className="nvx-desktop-only" {...segmentProps}><PillSegments seg={seg} vert={vert} home={home} onPick={pick} /></div>}
    </div>
    {/* Section bar (Credo blue, desktop): where to go, with ვიდეო ბანკი at the end. Panels open full-width beneath it. */}
    <div className="nvj-bar nvx-desktop-only">
      <div className="nvj-bar-inner">
        {sectionFrame}
        <Destination className="nvj-bar-link" href={videoHref}>ვიდეო ბანკი</Destination>
      </div>
    </div>
  </header>;
}
