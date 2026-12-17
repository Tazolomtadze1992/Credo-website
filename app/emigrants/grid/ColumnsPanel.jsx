'use client';

// Lays the page's 12 columns over it (--grid-gap in globals.css): Shift + G, or the switch in DialKit. From 1024 up, as
// smaller screens have no 12 columns. It stays on over a reload, until the browser tab closes.
import { useDialKitController } from 'dialkit';
import c from './columns.module.css';
import { useShiftKey } from './use-shift-key.mjs';

export default function ColumnsPanel() {
  const dial = useDialKitController('Grid (Shift + G)', { show: false }, { id: 'emigrants-columns', persist: { storage: 'sessionStorage' } });
  useShiftKey('KeyG', dial);
  return dial.values.show && <div className={c.columns} data-columns aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>;
}
