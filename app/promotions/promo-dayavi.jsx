'use client';

// და-ყა-ვის აქციები: the photos and the folding row. The card is DayaviCards in promo-cards.jsx, the window promo-modal.jsx.
import { useState } from 'react';
import D from './promo-dayavi.json';
import m from './promo-dayavi.module.css';
import { U } from './promo-card';

// Moved to promo-card (shared by all three cards); re-exported for the modules that import them from here.
export { countdown, endOf } from './promo-card';

// Stand-in photos (Unsplash, hotlinked) until marketing sends each partner's campaign image.
export const COVER = {
  o1: '/promotions/dayavi-o1.jpg',
  o2: U('1626806787461-102c1bfaaea1'),  // washing machine
  o3: U('1592890288564-76628a30a657'),  // smartphone
  o4: U('1593784991251-92ded75ea290'),  // TV
  o5: U('1522336284037-91f7da073525'),  // hair dryer
  o6: U('1556911220-bff31c812dba'),     // kitchen
  o7: U('1579586337278-3befd40fd17a'),  // smartwatch
  o8: U('1493711662062-fa541adb3fc8'),  // console
  o9: U('1536353284924-9220c464e262'),  // fridge
  o10: U('1762542646947-9ec79964f738'), // shaver
  o11: U('1434493789847-2f02dc6ca35d'), // watch
  o12: U('1762341123870-d706f257a12e'), // air conditioner
  o13: U('1555041469-a586c61ea9bc'),    // sofa
  o14: U('1578844251758-2f71da64c96f'), // tyres
};
export const partnerOf = o => D.partners[o.partner] ?? { name: '', ch: 'offline', branches: [] };

export const PhotoIcon = () => <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M21 16l-5-5-6 6" /></svg>;
const Caret = ({ open }) => <svg className={m.caret} data-open={open || undefined} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function Row({ label, summary, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return <div className={m.row}>
    <button type="button" className={m.rowHead} aria-expanded={open} onClick={() => setOpen(!open)}>
      <span className={m.rowLabel}>{label}{summary && <small>{summary}</small>}</span><Caret open={open} />
    </button>
    {/* Height eases open with the caret (grid 0fr → 1fr), so the sheet grows instead of jumping. */}
    <div className={m.rowPanel} data-open={open || undefined} inert={!open}><div className={m.rowInner}><div className={m.rowBody}>{children}</div></div></div>
  </div>;
}

export const LIMIT_URL = 'https://lending.credo.ge/loans/loan-limits';
