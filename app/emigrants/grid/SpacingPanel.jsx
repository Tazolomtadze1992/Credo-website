'use client';

// Draws every distance on the page over the page, like "Show spacing" on the design system page: Shift + F, or the switch
// in DialKit. It stays on over a reload, until the browser tab closes.
import { useDialKitController } from 'dialkit';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { measureSpacing } from './measure-spacing.mjs';
import s from './spacing.module.css';
import { useShiftKey } from './use-shift-key.mjs';

function Bands() {
  const [bands, setBands] = useState([]);
  useEffect(() => {
    let last = '';
    // tabs, dials and photos all move things, so it looks again a few times a second and draws only what changed
    const look = () => { const next = measureSpacing(document.querySelector('main')), key = JSON.stringify(next); if (key !== last) { last = key; setBands(next); } };
    look();
    const timer = setInterval(look, 300);
    return () => clearInterval(timer);
  }, []);
  return createPortal(<div className={s.layer} data-spacing aria-hidden="true">
    {bands.map(({ value, ...box }, i) => <span key={i} className={s.band} style={box}><b>{value}</b></span>)}
  </div>, document.body);
}

export default function SpacingPanel() {
  const dial = useDialKitController('Spacing (Shift + F)', { show: false }, { id: 'emigrants-spacing', persist: { storage: 'sessionStorage' } });
  useShiftKey('KeyF', dial);
  return dial.values.show && <Bands />;
}
