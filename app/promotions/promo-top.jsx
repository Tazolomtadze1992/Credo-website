'use client';

// What stands between the title and the cards: the tabs (the switch of /emigrants), the search and the filters in one row, and
// under it what was asked for. The order is inside the filters. Tazo picked it out of seven on 16 Dec 2026.
import { useEffect, useRef, useState } from 'react';
import SwissTabs from '../emigrants/grid/SwissTabs';
import t from './promo-top.module.css';

// Sticks to the top on the phone, and tells when it has (the filter sheet reads data-view and data-stuck, and the mark just
// before it).
function Sticky({ className, children }) {
  const mark = useRef(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(mark.current);
    return () => io.disconnect();
  }, []);
  return <>
    <span ref={mark} className={t.mark} aria-hidden="true" />
    <div className={className} data-view="Drawer" data-stuck={stuck || undefined}>{children}</div>
  </>;
}

// `asked`: there is a filter or a search, so the number of cards found is worth a line.
export default function PromoTop({ title, tabs, tab, onTab, search, filters, countId, count, asked, chips, onClear }) {
  return <div className={t.top}>
    <h1 className={t.title}>{title}</h1>
    <div className={t.row}>
      <SwissTabs id="promo" label="შეთავაზებების ტიპი" design="pills" value={tab} onChange={onTab}
        tabs={tabs.map(([id, label]) => ({ id, panel: 'list', label, short: label }))} />
      <Sticky className={t.tools}>{search}{filters}</Sticky>
    </div>
    <div className={t.found} data-empty={!asked || undefined}>
      <h2 id={countId} className={asked ? t.count : 'site-sr-only'} aria-live="polite">{count}</h2>
      {chips.map(c => <button key={`${c.key}:${c.label}`} type="button" className={t.chip} onClick={c.remove} aria-label={`${c.label} — მოხსნა`}>{c.label}<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m3 3 6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg></button>)}
      {chips.length > 0 && <button type="button" className={t.clear} onClick={onClear}>გასუფთავება</button>}
    </div>
  </div>;
}
