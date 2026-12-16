'use client';

// Reads tokens as the browser sees them, so the page always shows the values in app/globals.css.
import { useEffect, useState } from 'react';

// What `property: value` comes out as on the page, or inside one part of it
export function resolve(property, value, place = document.body) {
  const probe = document.createElement('i');
  probe.style.cssText = `position:absolute;visibility:hidden;${property}:${value}`;
  place.append(probe);
  const out = getComputedStyle(probe)[property];
  probe.remove();
  return out;
}

// Any CSS colour as [r, g, b], drawn on one pixel because oklch() has no other way to rgb
let pen;
export function rgb(colour) {
  pen ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  pen.fillStyle = colour;
  pen.fillRect(0, 0, 1, 1);
  return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

const luminance = c => { const [r, g, b] = c.map(n => { const v = n / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export function contrast(a, b) { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + .05) / (lo + .05); }

// What phones get instead, as written in the CSS for :root and for this page: { '--head-gap': '36px', … }
export function phoneTokens(page) {
  const out = {};
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; } // a sheet from another site can't be read
    for (const media of rules) if (/^\(max-width:\s?(640|760|767)px\)$/.test(media.media?.mediaText)) for (const { selectorText, style } of media.cssRules) if (selectorText === ':root' || (selectorText && page.matches(selectorText))) for (const name of style) out[name] = style.getPropertyValue(name).trim();
  }
  return out;
}

// Values measured in the browser, and again when the window changes (some tokens have a phone size). null until then.
export function useMeasured(measure) {
  const [value, setValue] = useState(null);
  useEffect(() => {
    const run = () => setValue(measure());
    run();
    window.addEventListener('resize', run);
    return () => window.removeEventListener('resize', run);
  }, [measure]);
  return value;
}
