'use client';

// The space between two sections, in steps of 4, for big screens and for the phone (640 and down).
// Once picked, put the two numbers in --section-gap in emigrants.module.css and remove this file.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';

// a number typed by hand lands on a multiple of 4 too
const px = value => `${Math.round(value / 4) * 4}px`;

export default function SpacePanel() {
  const v = useDialKit('Section spacing', { bigScreens: [160, 0, 480, 4], phone: [72, 0, 320, 4] }, { id: 'emigrants-space-2', persist: { storage: 'sessionStorage' } });
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--dial-section-gap', px(v.bigScreens));
    root.setProperty('--dial-section-gap-phone', px(v.phone));
  }, [v.bigScreens, v.phone]);
  return null;
}
