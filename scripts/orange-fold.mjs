// The Mycredo banner's blue ribbon in the orange theme's hue: node scripts/orange-fold.mjs
// Every pixel keeps its light and takes its colour from the orange scale at that light (app/theme-orange.css). The one warm
// glint of the original leans to yellow, so it still glows.
import sharp from 'sharp';

const DIR = 'public/assets/mycredo/app-banner/';
const HUE = 35, GLINT = 30;
// lightness of the blue picture -> lightness and chroma of the orange one
const STOPS = [[0, .42, .14], [.33, .53, .178], [.5, .62, .208], [.65, .7, .19], [.78, .79, .125], [.88, .885, .064], [.94, .942, .03], [.975, .972, .013], [1, 1, 0]];

const linear = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const gamma = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
const toLab = (r, g, b) => {
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s];
};
const toRgb = (L, C, H) => {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
};

const { data, info } = await sharp(`${DIR}blue-fold-v1.webp`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 3) {
  const [L, a] = toLab(linear(data[i] / 255), linear(data[i + 1] / 255), linear(data[i + 2] / 255));
  const n = Math.max(1, STOPS.findIndex(([at]) => at >= L)), [x0, l0, c0] = STOPS[n - 1], [x1, l1, c1] = STOPS[n];
  const t = Math.min(1, Math.max(0, (L - x0) / (x1 - x0))), warm = Math.min(1, Math.max(0, (a + .005) / .08));
  // a little noise hides the steps of 8 bits in the big soft areas
  const out = toRgb(l0 + (l1 - l0) * t, (c0 + (c1 - c0) * t) * (1 + warm * .35), HUE + warm * GLINT);
  for (let k = 0; k < 3; k++) data[i + k] = Math.round(Math.min(1, Math.max(0, gamma(Math.max(0, out[k])))) * 255 + Math.random() - .5);
}
await sharp(data, { raw: info }).webp({ quality: 90 }).toFile(`${DIR}orange-fold-v1.webp`);
