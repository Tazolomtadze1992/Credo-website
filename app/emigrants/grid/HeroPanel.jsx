'use client';

// The space between the menu and the hero's title, in steps of 4: beside the globe (861 up) and on phones. Only the
// text moves; on big screens the globe and the page below stay where they are.
// Once picked, put the two numbers in --hero-top in emigrants.module.css and remove this file.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';

// a number typed by hand lands on a multiple of 4 too
const px = value => `${Math.round(value / 4) * 4}px`;

export default function HeroPanel() {
  const v = useDialKit('Space above the title', { bigScreens: [200, 0, 400, 4], phone: [32, 0, 160, 4] }, { id: 'emigrants-hero-top', persist: { storage: 'sessionStorage' } });
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--dial-hero-top', px(v.bigScreens));
    root.setProperty('--dial-hero-top-phone', px(v.phone));
  }, [v.bigScreens, v.phone]);
  return null;
}
