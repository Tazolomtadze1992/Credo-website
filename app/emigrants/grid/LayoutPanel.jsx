'use client';

// Three layouts and the old one (words left, card and logo right) for the last two sections, რჩეული and the booking form, while one is being picked. The choice goes on the
// page's root as data-ends; the layouts are in rcheuli.module.css and booking.module.css.
// `cardSize`: how wide the silver card is when it stands in the middle (its default is in rcheuli.module.css).
// Once picked, keep its rules, take the attribute off and remove this file.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';

export default function LayoutPanel() {
  const { layout, cardSize } = useDialKit('Card and form', {
    layout: { type: 'select', default: 'card-middle', options: [
      { value: 'card-middle', label: '1 Card in the middle' },
      { value: 'card-left', label: '2 Card on the left' },
      { value: 'logo-left', label: '3 Logo left, form right' },
      { value: 'old', label: 'Old version' },
    ] },
    cardSize: [360, 240, 520, 4],
  }, { id: 'emigrants-ends', persist: { storage: 'sessionStorage' } });
  useEffect(() => { document.querySelector('[data-ends]').dataset.ends = layout; }, [layout]);
  useEffect(() => { document.documentElement.style.setProperty('--dial-rcheuli-card', `${cardSize}px`); }, [cardSize]);
  return null;
}
