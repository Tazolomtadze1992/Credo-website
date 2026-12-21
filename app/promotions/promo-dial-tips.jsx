'use client';

// Review only: what each row of the DialKit panel changes, in Georgian, for the bank's people who try the page (21 Dec 2026).
// DialKit has no tooltips of its own, so this one finds the row under the pointer by its English name. With a mouse it
// shows while the pointer is on the row; a finger's tap shows it for a few seconds. Beside the panel, or above it on a phone.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const TIPS = {
  'Offers page': 'აქ გვერდის ვარიანტებს ცვლით. ყოველი არჩევანი ბმულში ინახება: ბმულს თუ გაუზიარებთ, სხვაც იმავეს დაინახავს.',
  'Add preset': 'ამჟამინდელი არჩევანის შენახვა ცალკე ვერსიად. ინახება მხოლოდ ამ ბრაუზერში.',
  Versions: 'შენახული ვერსიები. აირჩიეთ, რომ რომელიმეს დაუბრუნდეთ.',
  'Copy parameters': 'ყველა არჩევანის კოპირება ტექსტად. სხვისთვის გასაზიარებლად ჯობია გვერდის ბმული.',
  Design: 'გვერდის მთელი სახე. Swiss grid: ბარათები ბადეში, ხაზებითა და პლიუსებით. Now: წინა ვერსია, ბადის გარეშე.',
  'In A Row': 'რამდენი ბარათი დგას ერთ რიგში კომპიუტერზე: 3 თუ 4.',
  'Column Lines': 'ვერტიკალური ხაზები ბარათების სვეტებს შორის. მხოლოდ Swiss grid-ში.',
  'Side Lines': 'ხაზები ბადის ორივე გვერდზე, მარცხნივ და მარჯვნივ. მხოლოდ Swiss grid-ში.',
  Corners: 'ბარათების ფოტოების კუთხეების სიმრგვალე, პიქსელებში. მხოლოდ Swiss grid-ში.',
  Window: 'ბარათზე დაჭერით გახსნილი ფანჯრის განლაგება: Now და კიდევ 4 ვარიანტი. გახსენით ფანჯარა და ისე შეცვალეთ.',
  'Term And Place': 'ფანჯარაში და-ყა-ვის ვადა და ადგილი: ერთ ხაზზე გვერდიგვერდ, თუ ორ ხაზზე ერთმანეთის ქვეშ.',
};

const ROW = '.dialkit-panel-header, .dialkit-panel-toolbar button, .dialkit-select-row, .dialkit-labeled-control';

// The row's name: its label, or the English title DialKit gives a toolbar button (kept, and taken off so the browser's own
// tooltip does not show beside this one)
function nameOf(row) {
  if (row.matches('.dialkit-panel-header')) return 'Offers page';
  if (row.matches('button')) {
    if (row.title) { row.dataset.tip = row.title; row.removeAttribute('title'); }
    return row.dataset.tip ?? row.getAttribute('aria-label');
  }
  return row.querySelector('.dialkit-select-label, .dialkit-labeled-control-label')?.textContent.trim();
}

export default function DialTips() {
  const [tip, setTip] = useState(null);
  const timer = useRef(), box = useRef();
  // centred on its row, but never past the screen's top or bottom edge
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || el.style.bottom) return;
    const r = el.getBoundingClientRect(), shift = Math.min(0, innerHeight - 8 - r.bottom) || Math.max(0, 8 - r.top);
    if (shift) el.style.top = `${parseFloat(el.style.top) + shift}px`;
  }, [tip]);
  useEffect(() => {
    const show = (row, touch) => {
      const text = TIPS[nameOf(row)];
      if (!text) return setTip(null);
      const r = row.getBoundingClientRect(), panel = row.closest('.dialkit-panel')?.getBoundingClientRect() ?? r;
      // beside the panel when there is room for the tip on its left, else just above the panel
      setTip(panel.left > 300
        ? { text, style: { right: innerWidth - panel.left + 12, top: r.top + r.height / 2, translate: '0 -50%' } }
        : { text, style: { left: panel.left, width: panel.width, bottom: innerHeight - panel.top + 8 } });
      clearTimeout(timer.current);
      if (touch) timer.current = setTimeout(() => setTip(null), 3500);
    };
    const over = e => {
      const row = e.target.closest?.(ROW);
      if (row) show(row, e.pointerType === 'touch');
    };
    const out = e => {
      if (e.pointerType === 'touch') return;
      const row = e.target.closest?.(ROW);
      if (row && !row.contains(e.relatedTarget)) setTip(null);
    };
    const focus = e => { const row = e.target.closest?.(ROW); if (row && e.target.matches(':focus-visible')) show(row); };
    const blur = () => setTip(null);
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    document.addEventListener('focusin', focus);
    document.addEventListener('focusout', blur);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('focusout', blur);
    };
  }, []);
  return tip && <div ref={box} className="promo-dial-tip" role="tooltip" style={tip.style}>{tip.text}</div>;
}
