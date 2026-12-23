'use client';

// A test on the hero's button only; the shared Button and the design system keep their one size.
// Size: small 40 high, medium 44 (what all buttons have), big 52 (the default, 18 Dec 2026). Text: 16px in the font of the text above it, 16px semibold (the default, 23 Dec 2026: the big one had thinner words than the small ones),
// or the 14px semibold all buttons have. Any size goes with any text.
// Once picked, keep its rules in emigrants.module.css, and remove the attributes and this file.
import { useDialKit } from 'dialkit';
import { useEffect } from 'react';

export default function HeroButtonPanel() {
  const { size, text } = useDialKit('Hero button', {
    size: { type: 'select', default: 'big', options: [
      { value: 'small', label: 'Small, 40' },
      { value: 'medium', label: 'Medium, 44' },
      { value: 'big', label: 'Big, 52 (now)' },
    ] },
    text: { type: 'select', default: 'semibold', options: [
      { value: 'like-text', label: '16 like the text' },
      { value: 'semibold', label: '16 semibold (now)' },
      { value: 'small', label: '14 semibold' },
    ] },
  }, { id: 'emigrants-hero-button-2', persist: { storage: 'sessionStorage' } });
  useEffect(() => { Object.assign(document.querySelector('[data-hero-button]').dataset, { heroButton: text, heroButtonSize: size }); }, [size, text]);
  return null;
}
