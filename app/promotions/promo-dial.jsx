'use client';

// Review only: the limit and the addresses in the windows and the kind of filters, picked in a DialKit panel like on /emigrants. Once picked, remove this file.
import { DialRoot, useDialKit } from 'dialkit';
import 'dialkit/styles.css';
import './promo-dial.css';
import { useEffect, useState } from 'react';
import { LIMITS } from './promo-limit';
import { PLACES } from './promo-addresses';

const FILTERS = [{ value: 'Drawer', label: 'Drawer' }, { value: 'Sidebar', label: 'Sidebar' }];

export default function PromoDial({ limit, where, filters, onLimit, onWhere, onFilters }) {
  const [initial] = useState({ limit, where, filters });
  const picked = useDialKit('Offers page', {
    limit: { type: 'select', options: LIMITS, default: initial.limit },
    addresses: { type: 'select', options: PLACES, default: initial.where },
    filters: { type: 'select', options: FILTERS, default: initial.filters },
  }, { id: 'promotions-offers' });
  useEffect(() => onLimit(picked.limit), [picked.limit, onLimit]);
  useEffect(() => onWhere(picked.addresses), [picked.addresses, onWhere]);
  useEffect(() => onFilters(picked.filters), [picked.filters, onFilters]);
  // An open window keeps the focus to itself, which shuts the panel's menus: it is not told about focus in the panel
  useEffect(() => {
    const inPanel = el => el?.closest?.('[class*=dialkit]');
    const keep = e => { if (inPanel(e.type === 'focusin' ? e.target : e.relatedTarget)) e.stopImmediatePropagation(); };
    window.addEventListener('focusin', keep, true);
    window.addEventListener('focusout', keep, true);
    return () => { window.removeEventListener('focusin', keep, true); window.removeEventListener('focusout', keep, true); };
  }, []);
  return <DialRoot position="bottom-right" theme="light" defaultOpen={window.innerWidth > 700} productionEnabled />;
}
