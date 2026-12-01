'use client';

// შეთავაზებები — საბანკო (claude.ai/artifact/BHk843Qzwa4f9aebQNhthV, W-Promo-Bank): the prototype's offers, filter rules,
// sorting and applied chips, drawn with the site's header, type and pill controls.
import { useEffect, useMemo, useState } from 'react';
import HeaderSwitch from '../../components/nav-variants/HeaderSwitch';
import { normaliseSearch } from '../../data/site-search.mjs';
import J from '../../components/nav-variants/menu-j.json';
import D from './promo-bank.json';
import s from './promotions.module.css';

const L = Object.fromEntries(D.lines.map(([k, v]) => [k, v]));
const P = Object.fromEntries(D.products.map(([k, , v]) => [k, v]));
const S = Object.fromEntries(D.status);

// Product-line icon for the card's chip (one ink, one surface; campaign images can take this slot later).
const LINE_ICON = { l0: 'coins', l1: 'percent', l2: 'card', l3: 'piggy', l4: 'globe', l5: 'shield', l6: 'swap', l7: 'wallet', l8: 'phone' };

// ვისთვის — one axis: all · emigrants · expats. პაკეტები is the offer's own tag, not the product's.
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
const DEFAULTS = { seg: 'all', pkg: 'all', size: 'all', status: ['live'], line: [], product: [] };

function Icon({ name, size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: J.icons[name] }} />;
}

function Check({ on, small }) {
  return <span className={s.box} data-on={on || undefined} data-small={small || undefined} aria-hidden="true"><svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="m2.5 6.2 2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>;
}

export default function Promotions({ initial }) {
  const [aud] = useState(initial.aud);
  const biz = aud === 'business';
  const [seg, setSeg] = useState(pickOf(WHO, initial.seg));
  const [pkg, setPkg] = useState(pickOf(PKG, initial.pkg));
  const [size, setSize] = useState(biz ? pickOf(SIZE, initial.size) : 'all');
  // A finished promotion is of no use to anyone, so the page opens with the live ones.
  const [sel, setSel] = useState({ status: initial.status ?? ['live'], line: initial.line ?? [], product: initial.product ?? [] });
  const [sort, setSort] = useState(SORTS.some(([v]) => v === initial.sort) ? initial.sort : 'popular');
  const [query, setQuery] = useState(initial.q ?? '');
  const [moreOpen, setMoreOpen] = useState({});
  // Below 900px the filter card folds behind its heading so the offers stay near the top.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const today = useMemo(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }, []);

  const toggle = (key, v) => setSel(cur => {
    const next = { ...cur, [key]: cur[key].includes(v) ? cur[key].filter(x => x !== v) : [...cur[key], v] };
    if (key === 'line') next.product = [];
    return next;
  });
  const clearAll = () => { setSeg(DEFAULTS.seg); setPkg(DEFAULTS.pkg); setSize(DEFAULTS.size); setSel({ status: DEFAULTS.status, line: [], product: [] }); setQuery(''); };

  const segMatch = (o, v) => v === 'all' || (o.segs ?? []).includes(v);
  const inPkg = o => pkg === 'all' || (o.pkg ?? []).includes(pkg);
  const inSize = o => !biz || size === 'all' || o.size.includes(size);
  const needle = normaliseSearch(query);
  const inQuery = o => !needle || normaliseSearch(`${o.title} ${L[o.line]} ${P[o.product]}`).includes(needle);

  // Audience + ვისთვის form the base the package counts stand on; the counts of a group ignore that group itself.
  const poolBase = OFFERS.filter(o => o.aud.includes(aud) && segMatch(o, seg));
  const whoBase = OFFERS.filter(o => o.aud.includes(aud)).filter(inSize);
  const pool = poolBase.filter(inPkg).filter(inSize).filter(inQuery);

  let results = pool.filter(o => (!sel.status.length || sel.status.includes(o.status)) && (!sel.line.length || sel.line.includes(o.line)) && (!sel.product.length || sel.product.includes(o.product)));
  if (sort === 'ending') results = [...results].sort((a, b) => endKey(a) - endKey(b));
  // No publish date in the CMS yet — newest-added stands in for it.
  else if (sort === 'new') results = [...results].reverse();

  const checks = (defs, key, count) => defs.map(([v, label]) => ({ v, label, count: count(v), on: sel[key].includes(v), toggle: () => toggle(key, v) }));
  const radios = (defs, cur, set, count, offOf) => defs.map(([v, label, color]) => ({ v, label, color, count: count(v), on: v === cur, off: offOf?.(v) ?? false, pick: () => set(v) }));

  const lineOpts = checks(D.lines, 'line', v => pool.filter(o => o.line === v).length).map(opt => {
    if (!opt.on) return opt;
    const kids = D.products.filter(([k, line]) => line === opt.v && pool.some(o => o.product === k));
    return { ...opt, kids: kids.map(([k, , label]) => ({ v: k, label, count: pool.filter(o => o.product === k).length, on: sel.product.includes(k), toggle: () => toggle('product', k) })) };
  });

  // Order: who it is for first (it decides eligibility), then what I'm looking for (status, product), then package.
  let groups = [
    { id: 'who', label: 'ვისთვის', kind: 'radio', options: radios(WHO, seg, setSeg, v => whoBase.filter(o => segMatch(o, v)).length, v => v === 'emigrants' && biz) },
    { id: 'status', label: 'სტატუსი', kind: 'check', options: checks(D.status, 'status', v => pool.filter(o => o.status === v).length) },
    { id: 'line', label: 'პროდუქტი', kind: 'check', options: lineOpts },
    ...(biz ? [{ id: 'size', label: 'ბიზნესის ზომა', kind: 'radio', options: radios(SIZE, size, setSize, v => poolBase.filter(o => v === 'all' || o.size.includes(v)).length) }] : []),
    { id: 'pkg', label: 'პაკეტები', kind: 'radio', options: radios(PKG, pkg, setPkg, v => whoBase.filter(o => segMatch(o, seg)).filter(o => v === 'all' || (o.pkg ?? []).includes(v)).length) },
  ];
  // An option that matches nothing is not a choice — it goes away unless it is already on ("all" always stays).
  groups = groups.map(g => ({ ...g, options: g.options.filter(o => o.count > 0 || o.on || o.v === 'all') })).filter(g => g.options.length > (g.kind === 'radio' ? 1 : 0));

  const applied = [
    ...WHO.filter(([v]) => v !== 'all' && v === seg).map(([, label]) => ({ label, remove: () => setSeg('all') })),
    ...PKG.filter(([v]) => v !== 'all' && v === pkg).map(([, label]) => ({ label, remove: () => setPkg('all') })),
    ...(biz ? SIZE.filter(([v]) => v !== 'all' && v === size).map(([, label]) => ({ label, remove: () => setSize('all') })) : []),
    // The default (live only) is not something the visitor chose, so it shows no chip.
    ...(sel.status.join() === 'live' ? [] : D.status.filter(([v]) => sel.status.includes(v)).map(([v, label]) => ({ label, remove: () => toggle('status', v) }))),
    ...D.lines.filter(([v]) => sel.line.includes(v)).map(([v, label]) => ({ label, remove: () => toggle('line', v) })),
    ...D.products.filter(([v]) => sel.product.includes(v)).map(([v, , label]) => ({ label, remove: () => toggle('product', v) })),
  ];

  // Keep the address bar in step with the filters (the prototype showed it as a "URL" line).
  const qs = useMemo(() => {
    const p = new URLSearchParams();
    if (biz) p.set('audience', 'business');
    if (biz && size !== 'all') p.set('size', size);
    if (seg !== 'all') p.set('filter', seg);
    if (pkg !== 'all') p.set('pkg', pkg);
    if (sel.status.join() !== 'live') p.set('status', sel.status.join(','));
    if (sel.line.length) p.set('category', sel.line.join(','));
    if (sel.product.length) p.set('product', sel.product.join(','));
    if (sort !== 'popular') p.set('sort', sort);
    if (query.trim()) p.set('q', query.trim());
    return p.toString().replaceAll('%2C', ',');
  }, [biz, size, seg, pkg, sel, sort, query]);
  useEffect(() => {
    const url = new URL(window.location.href);
    url.search = qs;
    window.history.replaceState(null, '', url);
  }, [qs]);

  return <div className={s.root}>
    <a className="skip-link" href="#promotions-main">გადასვლა შინაარსზე</a>
    <HeaderSwitch />
    <main id="promotions-main" className={s.main}>
      <div className={s.head}>
        <nav className={s.crumbs} aria-label="ნავიგაციის ბილიკი"><a href="/">მთავარი</a><span aria-hidden="true">/</span><span>შეთავაზებები</span><span aria-hidden="true">/</span><span aria-current="page">საბანკო</span></nav>
        <h1 className={s.title}>შეთავაზებები</h1>
        <nav className={s.tabs} aria-label="შეთავაზებების ტიპი">
          <a className={s.tab} aria-current="page" href="/promotions">საბანკო შეთავაზებები <span className={s.tabCount}>{pool.length}</span></a>
          <a className={s.tab} href="#shopping-later">პარტნიორი მაღაზიები</a>
          <a className={s.tab} href="#dayavi-later">და-ყა-ვის აქციები</a>
        </nav>
      </div>

      <div className={s.body}>
        <aside className={s.filters} aria-label="ფილტრი" data-open={filtersOpen}>
          <div className={s.filtersHead}>
            <h2>ფილტრი</h2>
            <button type="button" className={s.fold} aria-expanded={filtersOpen} aria-controls="promo-filter-groups" onClick={() => setFiltersOpen(o => !o)}>
              <span className="site-sr-only">ფილტრი</span>{applied.length > 0 && <span className={s.foldCount}>{applied.length}</span>}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className={s.textButton} onClick={clearAll}>გასუფთავება</button>
          </div>
          <div id="promo-filter-groups" className={s.groups}>
          {groups.map(g => {
            const many = g.options.length > 6, open = !!moreOpen[g.id];
            const shown = many && !open ? g.options.slice(0, 6) : g.options;
            return <div key={g.id} className={s.group} role="group" aria-labelledby={`promo-${g.id}`}>
              <h3 id={`promo-${g.id}`} className={s.groupLabel}>{g.label}</h3>
              <div className={s.options} role={g.kind === 'radio' ? 'radiogroup' : undefined} aria-label={g.kind === 'radio' ? g.label : undefined}>
                {shown.map(o => g.kind === 'check'
                  ? <div key={o.v}>
                      <button type="button" className={s.option} aria-pressed={o.on} onClick={o.toggle}><Check on={o.on} /><span className={s.optionLabel}>{o.label}</span><span className={s.count}>{o.count}</span></button>
                      {o.kids?.length > 0 && <div className={s.kids}>
                        {o.kids.map(k => <button key={k.v} type="button" className={s.option} data-kid aria-pressed={k.on} onClick={k.toggle}><Check on={k.on} small /><span className={s.optionLabel}>{k.label}</span><span className={s.count}>{k.count}</span></button>)}
                      </div>}
                    </div>
                  : <button key={o.v} type="button" role="radio" className={s.radio} aria-checked={o.on} disabled={o.off} style={o.color ? { '--tone': o.color } : undefined} onClick={o.pick}>
                      <span className={s.dot} aria-hidden="true" /><span className={s.optionLabel}>{o.label}</span><span className={s.count}>{o.count}</span>
                    </button>)}
              </div>
              {many && <button type="button" className={s.textButton} data-more onClick={() => setMoreOpen(m => ({ ...m, [g.id]: !open }))}>{open ? 'ნაკლების ჩვენება' : `ყველა პროდუქტი (+${g.options.length - 6})`}</button>}
            </div>;
          })}
          </div>
        </aside>

        <section className={s.results} aria-labelledby="promo-count">
          <form className={s.search} role="search" onSubmit={e => e.preventDefault()}>
            <Icon name="search" />
            <label className="site-sr-only" htmlFor="promo-search">შეთავაზების ძებნა</label>
            <input id="promo-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="რა გაინტერესებს? მაგ. შეთავაზება ავტო სესხზე" />
            {query && <button type="button" className={s.clear} aria-label="ძებნის გასუფთავება" onClick={() => setQuery('')}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button>}
          </form>
          <div className={s.bar}>
            <h2 id="promo-count" className={s.countLabel} aria-live="polite">{results.length} შეთავაზება</h2>
            {applied.map(c => <button key={c.label} type="button" className={s.chip} onClick={c.remove} aria-label={`${c.label} — მოხსნა`}>{c.label}<span aria-hidden="true">×</span></button>)}
            <label className={s.sort}>
              <span>დალაგება:</span>
              <select value={sort} onChange={e => setSort(e.target.value)}>{SORTS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </label>
          </div>

          {results.length ? <ul className={s.grid}>
            {results.map(o => {
              const left = o.status === 'live' ? daysLeft(o, today) : Infinity;
              const badge = o.status === 'done' ? { tone: 'done', label: S.done } : left <= SOON_DAYS ? { tone: 'soon', label: left === 0 ? 'მთავრდება დღეს' : `დარჩა ${left} დღე` } : null;
              return <li key={o.id}>
                <a className={s.card} href={`#offer-${o.id}`} data-done={o.status === 'done' || undefined}>
                  <div className={s.cardTop}>
                    <span className={s.chipIcon}><Icon name={LINE_ICON[o.line] ?? 'wallet'} size={20} /></span>
                    <span className={s.line}>{L[o.line]} · {P[o.product]}</span>
                    {badge && <span className={s.badge} data-tone={badge.tone}>{badge.label}</span>}
                  </div>
                  <h3 className={s.cardTitle}>{o.title}</h3>
                  <p className={s.date}>{o.status === 'done' ? 'აქცია დასრულდა' : `აქცია ${until(o.end)}`}</p>
                  <svg className={s.go} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15" /><path d="M13 6l6 6-6 6" /></svg>
                </a>
              </li>;
            })}
          </ul> : <div className={s.empty}>
            <p>ამ ფილტრით შეთავაზება ვერ მოიძებნა</p>
            <button type="button" className={s.emptyAction} onClick={clearAll}>ფილტრის გასუფთავება</button>
          </div>}
        </section>
      </div>
    </main>
  </div>;
}
