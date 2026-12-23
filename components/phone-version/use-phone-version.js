'use client';

// Which of the two phone versions the page shows: <html data-phone="new"> is the plan of 23 Dec 2026, with "now" the page is as it was.
// Most of it is CSS that answers to that attribute, beside the rules it changes. These two are for the parts that need other markup.
import { useSyncExternalStore } from 'react';

const SMALL = '(max-width:640px)';
const isNew = () => document.documentElement.dataset.phone === 'new';
function subscribe(tell) {
  const seen = new MutationObserver(tell), small = window.matchMedia(SMALL);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: ['data-phone'] });
  small.addEventListener('change', tell);
  return () => { seen.disconnect(); small.removeEventListener('change', tell); };
}

// The new version, on any screen (the auto loan page is new on a computer too)
export const useNewVersion = () => useSyncExternalStore(subscribe, isNew, () => true);
// The new version, on a phone
export const useNewPhone = () => useSyncExternalStore(subscribe, () => isNew() && window.matchMedia(SMALL).matches, () => false);
