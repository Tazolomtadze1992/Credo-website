'use client';

// Review only: the site on a phone with the plan of 23 Dec 2026 (New, the one it opens with since the same evening), or as it was (Now, kept to compare). On every page, with the footer (SiteFooter.jsx).
// The pick is on <html data-phone>, goes along from page to page and into the address (?phone=now), like the footer's look.
// Once picked: keep the rules under html[data-phone=new] without that part, or remove them, and remove this folder.
import { useDialKit } from 'dialkit';
import { useEffect, useLayoutEffect, useState } from 'react';
import DialTips from '../DialTips';
import useReturningHeader from './use-returning-header';

// FIRST is also written on <html> in app/layout.jsx, so the page is right from the first paint. A new default needs a new ID: a tab
// that saved the old default would go on opening it.
const FIRST = 'new', ID = 'site-phone-2';
const LOOKS = [{ value: 'new', label: 'New' }, { value: 'now', label: 'Now' }];
const TIPS = {
  Phone: 'საიტი ტელეფონის ეკრანზე. შეამცირე ფანჯარა ან გახსენი ტელეფონით.',
  'Phone/Look': 'Now: როგორც აქამდე იყო. New: მენიუ ბრუნდება ზემოთ ასვლისას, ქვედა ნაწილი იკეცება, ბარათები გვერდზე იფურცლება, ფოტოები დიდია. ავტო სესხის გვერდი კომპიუტერზეც ახალია.',
};
const asked = () => { const look = new URLSearchParams(location.search).get('phone'); return LOOKS.some(l => l.value === look) ? look : null; };

function useOnPage(version) {
  useLayoutEffect(() => {
    document.documentElement.dataset.phone = version; // stays between two pages, so the next one does not start on the other version
  }, [version]);
  useReturningHeader(version === 'new');
}

// Before the panel starts: a version in the address goes where DialKit keeps the saved one
function readLink() {
  const version = asked();
  if (version) try {
    const at = `dialkit:${ID}`, saved = JSON.parse(sessionStorage.getItem(at)) ?? {};
    if (saved.values?.look !== version) sessionStorage.setItem(at, JSON.stringify({ version: 1, values: { look: version }, baseValues: { look: version }, presets: saved.presets ?? [], activePresetId: null }));
  } catch { /* storage is off or broken: the page opens on the default */ }
}

function Panel() {
  useState(readLink);
  const { look: version } = useDialKit('Phone', { look: { type: 'select', options: LOOKS, default: FIRST } }, { id: ID, persist: { storage: 'sessionStorage' } });
  useOnPage(version);
  useEffect(() => {
    const url = new URL(location.href);
    if (version === FIRST) url.searchParams.delete('phone'); else url.searchParams.set('phone', version);
    if (url.href !== location.href) history.replaceState(null, '', url);
  }, [version]);
  return <DialTips tips={TIPS} />;
}

// ?embed=1 hides the panels, the version in the address still counts
function Shown() { useOnPage(asked() ?? FIRST); return null; }

export default function PhonePanel() {
  const [embed] = useState(() => new URLSearchParams(location.search).get('embed') === '1');
  return embed ? <Shown /> : <Panel />;
}
