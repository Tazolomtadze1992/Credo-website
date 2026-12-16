'use client';

// Review only: the page's four type styles as DialKit sliders. Each one sets a --type-… value
// from globals.css on the page. Once picked, put the numbers there and remove this file. Values last until the browser
// tab closes.
import { useDialKitController } from 'dialkit';
import { useEffect } from 'react';

const style = (weight, size, line, track, [min, max]) => ({
  weight: [weight, 300, 800, 100], size: [size, min, max, 1], lineHeight: [line, 1, 2, .01], tracking: [track, -.05, .1, .005],
});
// folders start closed, so all four names fit on screen
const closed = folder => ({ _collapsed: true, ...folder });
const { weight, size, ...rest } = style(500, 32, 1.3, -.02, [20, 56]);
const CONFIG = {
  title: { weight, size, phoneSize: [26, 18, 40, 1], ...rest, capitals: false },
  heading: closed(style(500, 20, 1.3, -.015, [14, 32])),
  strong: closed(style(600, 14, 1.57, 0, [11, 20])),
  text: closed(style(400, 14, 1.57, 0, [11, 20])),
  reset: { type: 'action', label: 'Reset typography' },
};

export default function TypePanel() {
  const dial = useDialKitController('Typography', CONFIG, {
    id: 'emigrants-type-2', defaultCollapsed: true, persist: { storage: 'sessionStorage' }, onAction: () => dial.resetValues(),
  });
  const v = dial.values;
  useEffect(() => {
    const root = document.documentElement.style;
    for (const name of ['title', 'heading', 'strong', 'text']) {
      root.setProperty(`--type-${name}-weight`, v[name].weight);
      root.setProperty(`--type-${name}-size`, `${v[name].size}px`);
      root.setProperty(`--type-${name}-line`, v[name].lineHeight);
      root.setProperty(`--type-${name}-track`, `${v[name].tracking}em`);
    }
    root.setProperty('--type-title-phone', `${v.title.phoneSize}px`);
    // CSS does not capitalise Georgian, so the letters themselves change
    const title = document.getElementById('transfers-heading')?.firstChild;
    if (title) title.data = v.title.capitals ? title.data.toUpperCase() : title.data.toLowerCase();
  }, [v]);
  return null;
}
