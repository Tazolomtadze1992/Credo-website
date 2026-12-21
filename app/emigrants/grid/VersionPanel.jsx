'use client';

// Now, or with the lines of the Swiss grid (Versions.jsx). In the Swiss grid a second panel tries the corners of the offers'
// photos and of the Mycredo banner, how far the lines run on past their last plus, whether they are dashed or solid, and
// how the steps and the loans and deposits stand in them, five looks of the tabs, and the booking form's fields in a thin line; the present design keeps its own.
import { useDialKit } from 'dialkit';
import { useEffect, useLayoutEffect } from 'react';
import { FIRST_LOOKS } from './lines';

// Numbered, so they are easy to talk about
const numbered = looks => [{ value: 'now', label: 'Now' }, ...looks.map(([value, label], i) => ({ value, label: `${i + 1} ${label}` }))];
const TABS = numbered([['line', 'Word line'], ['ends', 'Plus ends'], ['rail', 'Plus line'], ['strip', 'Two lines'], ['cells', 'Small grid']]);
const FIELDS = [{ value: 'now', label: 'Now' }, { value: 'line', label: 'Thin line' }];

const saved = { persist: { storage: 'sessionStorage' } };

function SwissPanel({ onLooks }) {
  const { corners, overhang, lines, steps, loans, tabs, fields } = useDialKit('Swiss grid', {
    corners: { type: 'select', default: '8', options: ['4', '8', '12', '16', '20'] },
    overhang: [12, 0, 96, 4],
    lines: { type: 'select', default: 'now', options: [{ value: 'now', label: 'Now' }, { value: 'dashed', label: 'All dashed' }, { value: 'solid', label: 'All solid' }] },
    steps: { type: 'select', default: FIRST_LOOKS.steps, options: [{ value: 'plate', label: 'Steps left, plate' }, { value: 'side', label: 'Steps left, frame' }, { value: 'open', label: 'One open, plate' }, { value: 'window', label: 'One open, window' }, { value: 'openFrame', label: 'One open, frame' }, { value: 'rail', label: 'Rail, plate' }] },
    loans: { type: 'select', default: FIRST_LOOKS.loans, options: [{ value: 'lines', label: 'Now' }, { value: 'open', label: 'Open grid' }, { value: 'full', label: 'Full grid' }] },
    tabs: { type: 'select', default: FIRST_LOOKS.tabs, options: TABS },
    fields: { type: 'select', default: FIRST_LOOKS.fields, options: FIELDS },
  }, { id: 'emigrants-swiss-2', ...saved });
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    style.setProperty('--swiss-corner', `${corners}px`);
    return () => style.removeProperty('--swiss-corner');
  }, [corners]);
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    style.setProperty('--swiss-overhang', `${overhang}px`);
    return () => style.removeProperty('--swiss-overhang');
  }, [overhang]);
  // Now: the steps dashed, the rest solid. The files that draw lines answer to it in their last rules.
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.swissLines = lines;
    return () => { delete dataset.swissLines; };
  }, [lines]);
  useEffect(() => { onLooks({ steps, loans, tabs, fields }); }, [steps, loans, tabs, fields, onLooks]);
  return null;
}

// Without its Page panel (put away 21 Dec 2026, back at ?dials=all) the page is what he looks at: the Swiss grid, names at 20
export function SwissOnly({ onDesign, onLooks }) {
  useEffect(() => { onDesign('swiss'); }, [onDesign]);
  return <SwissPanel onLooks={onLooks} />;
}

export default function VersionPanel({ onDesign, onLooks }) {
  const { design, titles } = useDialKit('Page', {
    design: { type: 'select', default: 'now', options: [{ value: 'now', label: 'Now' }, { value: 'swiss', label: 'Swiss grid' }] },
    // Cell names: countries and products at 20 (his pick, 21 Dec 2026), or all 14 semibold as the loans, offers and steps
    titles: { type: 'select', default: 'big', options: [{ value: 'big', label: 'Countries, products 20' }, { value: 'same', label: 'All 14' }] },
  }, { id: 'emigrants-version', ...saved });
  useEffect(() => { onDesign(design); }, [design, onDesign]);
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (titles === 'same') dataset.cellNames = 'same'; else delete dataset.cellNames;
    return () => { delete dataset.cellNames; };
  }, [titles]);
  return design === 'swiss' ? <SwissPanel onLooks={onLooks} /> : null;
}
