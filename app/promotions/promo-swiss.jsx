'use client';

// The Swiss grid version of the offers page (DialKit, Design; ?design=swiss), as on /emigrants: the same page with the grid's lines
// on it, so a change to the page shows in both. Three parts answer: every row of cards hangs under a line with plus marks,
// an open window is a cell of that grid, and the ways to a limit are three cells in it.
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Corners } from '../emigrants/grid/SwissGrid';
import g from '../emigrants/grid/swiss-grid.module.css';
import w from './promo-swiss.module.css';

export const DESIGNS = [{ value: 'now', label: 'Now' }, { value: 'swiss', label: 'Swiss grid' }];

// For the lists in promo-cards.jsx: what goes to the list, and to each card
const LINED = { className: `${g.frame} ${w.list}`, card: { className: `${g.live} ${w.card}`, over: <Corners /> } };
export const ROWS = [{ value: '4', label: '4' }, { value: '3', label: '3' }];
// The corners of the photos, in pixels: the choices /emigrants has. The last is the page's own.
export const CORNERS = ['4', '8', '12', '16', '20'];
export const LINED_WINDOW = `${g.frame} ${w.window}`;

export const LimitCells = ({ ways }) => <ul className={w.cells}>
  {ways.map(({ short, Icon, link }) => <li key={short}><a className={g.live} {...link}><Icon /><span>{short}</span><Corners /></a></li>)}
</ul>;

// What the page's lists look like: the design, and how many cards stand in a row on a computer (DialKit); in the Swiss grid also the lines between the columns and down the two sides, and the photos' corners, in the cards and the windows.
// Defaults since 21 Dec 2026: Swiss grid, 3 in a row, both lines on, corners 8. The address keeps only what differs: ?design=now, ?row=4, ?columns=0, ?sides=0, ?corners=20.
// The card at the top of the screen is held in its place when either changes, so the two can be compared.
// /loans and /insurance have the same choices (app/products/product-list.jsx): `design` is the one it opens with, `main` its page, `lines` its own classes for the two kinds of lines, `designs` its list when it has more than these two.
export function useLook(initial, { design: first = 'swiss', main = '#promotions-main', lines = w, designs = DESIGNS } = {}) {
  const [design, setDesign] = useState(designs.some(o => o.value === initial.design) ? initial.design : first);
  const [row, setRow] = useState(initial.row === '4' ? '4' : '3');
  const [columns, setColumns] = useState(initial.columns !== '0');
  const [sides, setSides] = useState(initial.sides !== '0');
  const [corners, setCorners] = useState(CORNERS.includes(initial.corners) ? initial.corners : '8');
  const held = useRef(null);
  const hold = useCallback(() => {
    const cards = [...document.querySelectorAll(`${main} section li`)];
    const at = cards.findIndex(card => card.getBoundingClientRect().bottom > 80);
    held.current = scrollY > 0 && at >= 0 ? { at, top: cards[at].getBoundingClientRect().top } : null;
  }, [main]);
  const chooseDesign = useCallback(next => { hold(); setDesign(next); }, [hold]);
  const chooseRow = useCallback(next => { hold(); setRow(next); }, [hold]);
  useLayoutEffect(() => {
    const card = held.current && document.querySelectorAll(`${main} section li`)[held.current.at];
    if (card) scrollTo({ top: scrollY + card.getBoundingClientRect().top - held.current.top, behavior: 'instant' });
    held.current = null;
  }, [design, row, main]);
  const swiss = design === 'swiss', three = row === '3';
  const corner = swiss && corners !== '20' ? corners : null;
  // on the document, as the windows stand outside the page
  useLayoutEffect(() => {
    if (!corner) return;
    const { style } = document.documentElement;
    style.setProperty('--swiss-corner', `${corner}px`);
    return () => style.removeProperty('--swiss-corner');
  }, [corner]);
  const list = { ...(swiss && LINED), className: `${swiss ? LINED.className : ''} ${three ? w.three : ''} ${swiss && columns ? lines.columns : ''} ${swiss && sides ? lines.sides : ''}`.trim() };
  return { design, chooseDesign, row, chooseRow, columns, setColumns, sides, setSides, corners, setCorners, corner, swiss, three, list };
}
