'use client';

// On a phone the header leaves when you scroll down and is back as soon as you scroll up, as on TBC's and BOG's sites.
// <html data-head="away|over"> says where it is, --head-high how tall: phone-version.css moves it, and the offers page's search under it.
import { useEffect } from 'react';

const DOWN = 12, UP = 8; // so many px one way before it answers, so a resting finger does not move it

export default function useReturningHeader(on) {
  useEffect(() => {
    const root = document.documentElement, small = window.matchMedia('(max-width:640px)');
    if (!on) return;
    let last = 0, turn = 0, frame = 0;
    const set = state => { if (root.dataset.head !== state) root.dataset.head = state; };
    const read = () => {
      frame = 0;
      // Safari's bounce past both ends is not scrolling; a menu that is open holds the page still
      const y = Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight)), high = document.querySelector('.site-header')?.offsetHeight ?? 0; // asked each time: a page may change its header
      if (!small.matches) { delete root.dataset.head; return; }
      root.style.setProperty('--head-high', `${high}px`);
      if (y > last ? turn > last : turn < last) turn = last; // the direction has changed
      if (y <= high) set(root.dataset.head === 'over' && y > 0 ? 'over' : 'top');
      else if (y - turn > DOWN) set('away');
      else if (turn - y > UP) set('over');
      else if (root.dataset.head === 'top') set('away');
      last = y;
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    const show = e => { if (e.target.closest?.('.site-header') && small.matches && root.dataset.head === 'away') set('over'); }; // reached with the keys
    last = turn = scrollY;
    root.dataset.head = scrollY > 80 ? 'away' : 'top';
    read();
    addEventListener('scroll', onScroll, { passive: true });
    small.addEventListener('change', onScroll);
    document.addEventListener('focusin', show);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
      small.removeEventListener('change', onScroll);
      document.removeEventListener('focusin', show);
      delete root.dataset.head;
      root.style.removeProperty('--head-high');
    };
  }, [on]);
}
