'use client';

// How wide the content may get: the sections, the menu and the 12 columns (Shift + G) follow it together. A screen always keeps
// 34px free on each side, so on a 1440 wide one everything from 1372 up looks the same.
// Once picked, put the number in --page-width in globals.css, let the other pages follow it, and remove this file.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';

export default function WidthPanel() {
  const { maxWidth } = useDialKit('Content width', { maxWidth: [1230, 1230, 1440, 10] }, { id: 'emigrants-width', persist: { storage: 'sessionStorage' } });
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--page-width', `${maxWidth}px`);
    // the other pages share the menu and are still 1230 wide
    return () => root.removeProperty('--page-width');
  }, [maxWidth]);
  return null;
}
