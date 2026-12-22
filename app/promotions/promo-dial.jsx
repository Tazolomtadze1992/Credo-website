'use client';

// Review only: the page's design, the cards in a row and the Swiss grid's lines and corners (promo-swiss.jsx), picked in a DialKit panel like on /emigrants. Once picked, remove this file.
// And that page's two overlays: Shift + G the 12 columns, Shift + F the distances.
import { DialRoot, useDialKit } from 'dialkit';
import 'dialkit/styles.css';
import './promo-dial.css';
import { useEffect, useState } from 'react';
import { CORNERS, DESIGNS, ROWS } from './promo-swiss';
import { WINDOWS } from './promo-windows';
import { FACTS } from './promo-info';
import ColumnsView from '../emigrants/grid/ColumnsView';
import SpacingView from '../emigrants/grid/SpacingView';
import DialTips from '../../components/DialTips';
import { TIPS } from './promo-dial-tips.mjs';

export default function PromoDial({ design, onDesign, row, onRow, columns, onColumns, sides, onSides, corners, onCorners, look, onLook, lines, onLines }) {
  const [initial] = useState({ design, row, columns, sides, corners, look, lines });
  const picked = useDialKit('Offers page', {
    design: { type: 'select', options: DESIGNS, default: initial.design },
    inARow: { type: 'select', options: ROWS, default: initial.row },
    columnLines: initial.columns,
    sideLines: initial.sides,
    corners: { type: 'select', options: CORNERS, default: initial.corners },
    window: { type: 'select', options: WINDOWS, default: initial.look },
    termAndPlace: { type: 'select', options: FACTS, default: initial.lines },
  }, { id: 'promotions-offers' });
  useEffect(() => onDesign(picked.design), [picked.design, onDesign]);
  useEffect(() => onRow(picked.inARow), [picked.inARow, onRow]);
  useEffect(() => onColumns(picked.columnLines), [picked.columnLines, onColumns]);
  useEffect(() => onSides(picked.sideLines), [picked.sideLines, onSides]);
  useEffect(() => onCorners(picked.corners), [picked.corners, onCorners]);
  useEffect(() => onLook(picked.window), [picked.window, onLook]);
  useEffect(() => onLines(picked.termAndPlace), [picked.termAndPlace, onLines]);
  // An open window keeps the focus to itself, which shuts the panel's menus: it is not told about focus in the panel
  useEffect(() => {
    const inPanel = el => el?.closest?.('[class*=dialkit]');
    const keep = e => { if (inPanel(e.type === 'focusin' ? e.target : e.relatedTarget)) e.stopImmediatePropagation(); };
    window.addEventListener('focusin', keep, true);
    window.addEventListener('focusout', keep, true);
    return () => { window.removeEventListener('focusin', keep, true); window.removeEventListener('focusout', keep, true); };
  }, []);
  return <>
    <DialRoot position="bottom-right" theme="light" defaultOpen={window.innerWidth > 700} productionEnabled />
    <ColumnsView />
    <SpacingView />
    <DialTips tips={TIPS} />
  </>;
}
