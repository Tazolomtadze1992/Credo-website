'use client';

// Review only: the two ways to show where the footer starts, asked for on 23 Dec 2026. Divider: a line across the page. Light gray: a background.
// The pick is on <html data-footer>, SiteFooter.module.css answers to it; it goes along from page to page and into the address (?footer=gray).
// It joins the page's own DialKit panel; a page without one gets it here (`own`). Once picked, remove this file and FooterDial.jsx.
import { DialRoot, useDialKit } from 'dialkit';
import 'dialkit/styles.css';
import { useEffect, useLayoutEffect, useState } from 'react';
import DialTips from './DialTips';

const FIRST = 'line', ID = 'site-footer';
const LOOKS = [{ value: 'line', label: 'Divider' }, { value: 'gray', label: 'Light gray' }];
const TIPS = {
  Footer: 'საიტის ქვედა ნაწილი, ყველა გვერდზე ერთი და იგივე.',
  'Footer/Look': 'როგორ ჩანს, სად იწყება ქვედა ნაწილი. Divider: ხაზი მთელ სიგანეზე. Light gray: ღია ნაცრისფერი ფონი.',
};
const asked = () => { const look = new URLSearchParams(location.search).get('footer'); return LOOKS.some(l => l.value === look) ? look : null; };

function useOnPage(look) {
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.footer = look;
    return () => { delete dataset.footer; };
  }, [look]);
}

// Before the panel starts: a look in the address goes where DialKit keeps the saved one
function readLink() {
  const look = asked();
  if (look) try {
    const at = `dialkit:${ID}`, saved = JSON.parse(sessionStorage.getItem(at)) ?? {};
    if (saved.values?.look !== look) sessionStorage.setItem(at, JSON.stringify({ version: 1, values: { look }, baseValues: { look }, presets: saved.presets ?? [], activePresetId: null }));
  } catch { /* storage is off or broken: the page opens on the default */ }
}

function Panel({ own }) {
  useState(readLink);
  const { look } = useDialKit('Footer', { look: { type: 'select', options: LOOKS, default: FIRST } }, { id: ID, persist: { storage: 'sessionStorage' } });
  useOnPage(look);
  useEffect(() => {
    const url = new URL(location.href);
    if (look === FIRST) url.searchParams.delete('footer'); else url.searchParams.set('footer', look);
    if (url.href !== location.href) history.replaceState(null, '', url);
  }, [look]);
  return <>
    {own && <DialRoot position="bottom-right" theme="light" defaultOpen={window.innerWidth > 700} productionEnabled />}
    <DialTips tips={TIPS} />
  </>;
}

// ?embed=1 hides the panels, the look in the address still counts
function Shown() { useOnPage(asked() ?? FIRST); return null; }

export default function FooterPanel({ own }) {
  const [embed] = useState(() => new URLSearchParams(location.search).get('embed') === '1');
  return embed ? <Shown /> : <Panel own={own} />;
}
