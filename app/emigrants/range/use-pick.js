'use client';

// One of a list is always picked. The mouse picks by moving over a row, so a page scrolled under a still pointer changes nothing;
// the keyboard picks by reaching it. The row answers at once (`at`). What stands beside it (`shown`) waits until the mouse rests
// for a moment, so a sweep down the list changes it once. On touch a tap follows the link.
import { useEffect, useRef, useState } from 'react';

const REST = 90;

export default function usePick(first = 0) {
  const [at, setAt] = useState(first);
  const [shown, setShown] = useState(first);
  const timer = useRef(0), wanted = useRef(first);
  useEffect(() => () => clearTimeout(timer.current), []);
  function pick(i, rest) {
    if (wanted.current === i) return;
    wanted.current = i;
    setAt(i);
    clearTimeout(timer.current);
    if (rest) timer.current = setTimeout(() => setShown(i), REST); else setShown(i);
  }
  const row = i => ({
    'data-on': i === at || undefined,
    onPointerMove: e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) pick(i, true); },
    onFocus: e => { if (e.target.matches(':focus-visible')) pick(i, false); },
  });
  return { at, shown, row };
}
