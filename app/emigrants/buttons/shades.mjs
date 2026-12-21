// One picked colour -> everything a button needs, as CSS variables. Words on a colour always pass 4.5 to 1:
// white where it is readable, otherwise a dark shade of the same hue.
const toLin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const toS = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
const lum = c => { const [r, g, b] = c.map(v => toLin(v / 255)); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

function toOk(rgb) {
  const [r, g, b] = rgb.map(v => toLin(v / 255));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(a, B), Math.atan2(B, a) * 180 / Math.PI];
}
function linear([L, C, H]) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
// the nearest colour a normal screen can show: same lightness and hue, less chroma
function toRgb([L, C, H]) {
  let lo = 0, hi = C;
  if (linear([L, C, H]).every(v => v >= -.0005 && v <= 1.0005)) lo = C;
  else for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (linear([L, mid, H]).every(v => v >= -.0005 && v <= 1.0005)) lo = mid; else hi = mid; }
  return linear([L, lo, H]).map(v => Math.round(255 * toS(Math.min(1, Math.max(0, v)))));
}
// Lightness only, until it reads on that ground
function readable([L, C, H], ground) {
  let l = L, c = toRgb([l, C, H]);
  while (contrast(c, ground) < 4.55 && l > 0) { l -= .005; c = toRgb([l, C, H]); }
  return [l, c];
}

const WHITE = [255, 255, 255];
export function shades(rgb) {
  const ok = toOk(rgb), [L, C, H] = ok;
  const words = ground => contrast(WHITE, ground) >= 4.5 ? WHITE : [.2, .1, 0].map(l => toRgb([l, Math.min(C, .05), H])).find((c, i) => i === 2 || contrast(c, ground) >= 4.5);
  const deep = toRgb([L < .42 ? Math.max(.36, L + .16) : Math.max(.27, L - .14), C * .9, H]);
  const soft = toRgb([.955, Math.min(C * .14, .025), H]);
  const [inkL, ink] = readable([Math.min(L, .62), C, H], soft);
  return {
    '--bt-fill': rgb, '--bt-on': words(rgb), '--bt-deep': deep, '--bt-on-deep': words(deep), '--bt-soft': soft, '--bt-ink': ink,
    '--bt-ink-deep': toRgb([Math.max(.2, inkL - .18), C * .85, H]),
  };
}

// Any CSS colour (hex, oklch, P3, var) as the browser paints it
export function readColour(value) {
  const probe = document.createElement('i');
  probe.style.color = value;
  document.body.append(probe);
  const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  x.fillStyle = getComputedStyle(probe).color;
  probe.remove();
  x.fillRect(0, 0, 1, 1);
  return [...x.getImageData(0, 0, 1, 1).data.slice(0, 3)];
}
