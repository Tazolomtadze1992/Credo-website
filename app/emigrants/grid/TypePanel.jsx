'use client';

// The page's type styles as DialKit sliders, the h1 first. Each one sets a --type-… value
// from globals.css on the page. Once picked, put the numbers there and remove this file. Values last until the browser
// tab closes.
import { useDialKitController } from 'dialkit';
import { useEffect } from 'react';

const style = (weight, size, line, track, [min, max]) => ({
  weight: [weight, 100, 900, 10], size: [size, min, max, 1], lineHeight: [line, 1, 2, .01], tracking: [track, -.05, .1, .005],
});
// folders start closed, so all the names fit on screen
const closed = folder => ({ _collapsed: true, ...folder });
const { weight, size, ...rest } = style(550, 32, 1.3, -.02, [20, 56]);
const h1 = style(550, 47, 1.2, -.045, [32, 80]);
const lead = style(450, 18, 1.45, 0, [12, 28]);
const CONFIG = {
  h1: { weight: h1.weight, size: h1.size, phoneSize: [36, 24, 56, 1], lineHeight: h1.lineHeight, tracking: h1.tracking },
  textUnderH1: { weight: lead.weight, size: lead.size, phoneSize: [16, 12, 24, 1], lineHeight: lead.lineHeight, tracking: lead.tracking },
  title: { _collapsed: true, weight, size, phoneSize: [26, 18, 40, 1], ...rest, capitals: false },
  // the rates on the loans and deposits, and the calculators' answer
  bigNumber: closed(style(500, 48, 1.1, -.03, [24, 72])),
  heading: closed(style(550, 20, 1.3, -.015, [14, 32])),
  strong: closed(style(600, 14, 1.4, 0, [11, 20])),
  text: closed(style(450, 14, 1.45, 0, [11, 20])),
  reset: { type: 'action', label: 'Reset typography' },
};

export default function TypePanel() {
  const dial = useDialKitController('Typography', CONFIG, {
    id: 'emigrants-type-7', defaultCollapsed: true, persist: { storage: 'sessionStorage' }, onAction: () => dial.resetValues(),
  });
  const v = dial.values;
  useEffect(() => {
    const root = document.documentElement.style;
    for (const [name, key] of [['display', 'h1'], ['lead', 'textUnderH1'], ['title', 'title'], ['number', 'bigNumber'], ['heading', 'heading'], ['strong', 'strong'], ['text', 'text']]) {
      root.setProperty(`--type-${name}-weight`, v[key].weight);
      root.setProperty(`--type-${name}-size`, `${v[key].size}px`);
      root.setProperty(`--type-${name}-line`, v[key].lineHeight);
      root.setProperty(`--type-${name}-track`, `${v[key].tracking}em`);
    }
    root.setProperty('--type-display-phone', `${v.h1.phoneSize}px`);
    root.setProperty('--type-display-fluid', `${v.h1.size / 14.4}vw`);
    root.setProperty('--type-lead-phone', `${v.textUnderH1.phoneSize}px`);
    root.setProperty('--type-title-phone', `${v.title.phoneSize}px`);
    // CSS does not capitalise Georgian, so the letters themselves change
    const title = document.getElementById('transfers-heading')?.firstChild;
    if (title) title.data = v.title.capitals ? title.data.toUpperCase() : title.data.toLowerCase();
  }, [v]);
  return null;
}
