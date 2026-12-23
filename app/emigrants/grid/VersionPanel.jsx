'use client';

// Now, or with the lines of the Swiss grid (Versions.jsx). In the Swiss grid a second panel tries the corners of the offers'
// photos and of the Mycredo banner, how far the lines run on past their last plus, whether they are dashed or solid, and
// how the steps and the loans and deposits stand in them, five looks of the tabs, and the booking form's fields in a thin line; the present design keeps its own.
import { useDialKit } from 'dialkit';
import { useEffect, useLayoutEffect } from 'react';
import { clearOthers, FIRST, IDS, writeLink } from './share-link.mjs';

// Numbered, so they are easy to talk about
const numbered = looks => [{ value: 'now', label: 'Now' }, ...looks.map(([value, label], i) => ({ value, label: `${i + 1} ${label}` }))];
const TABS = numbered([['line', 'Word line'], ['ends', 'Plus ends'], ['rail', 'Plus line'], ['strip', 'Two lines'], ['cells', 'Small grid']]);
const FIELDS = [{ value: 'now', label: 'Now' }, { value: 'line', label: 'Thin line' }];

const saved = { persist: { storage: 'sessionStorage' } };

function SwissPanel({ onLooks }) {
  const { corners, overhang, lines, steps, loans, tabs, fields } = useDialKit('Swiss grid', {
    corners: { type: 'select', default: FIRST.swiss.corners, options: ['4', '8', '12', '16', '20'] },
    overhang: [FIRST.swiss.overhang, 0, 96, 4],
    lines: { type: 'select', default: FIRST.swiss.lines, options: [{ value: 'now', label: 'Now' }, { value: 'dashed', label: 'All dashed' }, { value: 'solid', label: 'All solid' }] },
    steps: { type: 'select', default: FIRST.swiss.steps, options: [{ value: 'plate', label: 'Steps left, plate' }, { value: 'side', label: 'Steps left, frame' }, { value: 'open', label: 'One open, plate' }, { value: 'window', label: 'One open, window' }, { value: 'openFrame', label: 'One open, frame' }, { value: 'rail', label: 'Rail, plate' }] },
    loans: { type: 'select', default: FIRST.swiss.loans, options: [{ value: 'lines', label: 'Now' }, { value: 'open', label: 'Open grid' }, { value: 'full', label: 'Full grid' }] },
    tabs: { type: 'select', default: FIRST.swiss.tabs, options: TABS },
    fields: { type: 'select', default: FIRST.swiss.fields, options: FIELDS },
  }, { id: IDS.swiss, ...saved });
  useEffect(() => writeLink('swiss', { corners, overhang, lines, steps, loans, tabs, fields }), [corners, overhang, lines, steps, loans, tabs, fields]);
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

// Variant 3 only: transfers and currency rates, on the page or not (../sections/WithTransfers.jsx)
function TransfersPanel({ onTransfers }) {
  const { transfers } = useDialKit('Section 3', { transfers: FIRST.transfers.transfers }, { id: IDS.transfers, ...saved });
  useEffect(() => { onTransfers(transfers); writeLink('transfers', { transfers }); }, [transfers, onTransfers]);
  return null;
}

// Variant 3 only: loans, deposits and products as one section, six looks (../range/Range.jsx)
const RANGE = [{ value: 'open', label: '4 Rows that open' }, { value: 'calm', label: '5A Bento, polished' }, { value: 'live', label: '6 Two cards, rows' },
  { value: 'months', label: '6A Month by month' }, { value: 'downUp', label: '6B Down and up' }, { value: 'app', label: '6C In the app' }];

function RangePanel({ onRange }) {
  const { look } = useDialKit('Section 4', { look: { type: 'select', default: FIRST.range.look, options: RANGE } }, { id: IDS.range, ...saved });
  useEffect(() => { onRange(look); writeLink('range', { look }); }, [look, onRange]);
  return null;
}

// Variant 3 only: the two calculators he kept, as they were and polished (../calculators/CalculatorSection.jsx)
const CALCULATORS = [{ value: 'none', label: 'Hidden' }, { value: 'home', label: '4 Homepage' }, { value: 'fine', label: '4 Polished' },
  { value: 'second', label: '7 Second design' }, { value: 'big', label: '7 Polished' }];

function CalculatorPanel({ onCalculator }) {
  const { look } = useDialKit('Section 5', { look: { type: 'select', default: FIRST.calculator.look, options: CALCULATORS } }, { id: IDS.calculator, ...saved });
  useEffect(() => { onCalculator(look); writeLink('calculator', { look }); }, [look, onCalculator]);
  return null;
}

export default function VersionPanel({ onDesign, onNavigation, onLooks, onTransfers, onRange, onCalculator }) {
  const { design, navigation, titles } = useDialKit('Page', {
    // Swiss grid by default (21 Dec 2026); Before is the page as it was before the Swiss grid, still here to compare.
    // Variant 3 (called Requested until its rename, 22 Dec 2026) starts from Before and takes the changes the bank asked for, step by step (22 Dec 2026)
    design: { type: 'select', default: FIRST.page.design, options: [{ value: 'swiss', label: 'Swiss grid' }, { value: 'now', label: 'Before Swiss grid' }, { value: 'asked', label: 'Variant 3' }] },
    // Ours, one of three ways to mark its two levels, or the pills marketing asked for (Header.jsx, nav-looks.css)
    navigation: { type: 'select', default: FIRST.page.navigation, options: [{ value: 'ours', label: 'Ours' }, { value: 'line', label: '1 White line' }, { value: 'plate', label: '2 Soft plate' }, { value: 'strip', label: '3 Segments on top' }, { value: 'pills', label: '4 Pills' }] },
    // Cell names: countries and products at 20 (his pick, 21 Dec 2026), or all 14 semibold as the loans, offers and steps
    titles: { type: 'select', default: FIRST.page.titles, options: [{ value: 'big', label: 'Countries, products 20' }, { value: 'same', label: 'All 14' }] },
  }, { id: IDS.page, ...saved });
  // after the panels of this design have written theirs
  useEffect(() => { writeLink('page', { design, navigation, titles }); clearOthers(design); }, [design, navigation, titles]);
  useEffect(() => { onNavigation(navigation); }, [navigation, onNavigation]);
  useEffect(() => { onDesign(design); }, [design, onDesign]);
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (titles === 'same') dataset.cellNames = 'same'; else delete dataset.cellNames;
    return () => { delete dataset.cellNames; };
  }, [titles]);
  if (design === 'swiss') return <SwissPanel onLooks={onLooks} />;
  return design === 'asked' ? <><TransfersPanel onTransfers={onTransfers} /><RangePanel onRange={onRange} /><CalculatorPanel onCalculator={onCalculator} /></> : null;
}
