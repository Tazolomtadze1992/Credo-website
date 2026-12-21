'use client';

// Ways to tell where each part of the offer and shop windows starts (21 Dec 2026), picked in DialKit, Window, or by
// address (?window=…). The parts after the offer carry data-group (the limit, the addresses, a shop's offers); each look
// sets them apart its own way, in both designs. More space (56 between the parts) won and is now the window itself; the rest can go once he says so.
import v from './promo-windows.module.css';

export const WINDOWS = [
  { value: 'now', label: 'Now' },
  { value: 'line', label: '2 · A line between' },
  { value: 'zone', label: '3 · Gray below' },
  { value: 'rail', label: '4 · Names on the left' },
  { value: 'rows', label: '5 · Grid rows' },
];
export const windowClass = { line: `${v.lined} ${v.line}`, zone: v.zone, rail: v.rail, rows: `${v.lined} ${v.rows}` };
