// Dot drawings for the wide bento cards, in the page's particle style: dots scattered at random (not on a grid)
// inside a shape, with a few coral ones. Seeded, so the server and the browser draw the same dots.
const W = 280, H = 240;
function random(seed) {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const box = (x, y, l, t, r, b) => x >= l && x <= r && y >= t && y <= b;
// Each shape answers: 0 outside, 1 the shape, 2 its coral part.
const SHAPES = {
  house(x, y) {
    if (box(x, y, 122, 168, 158, 232)) return 2;
    if (box(x, y, 78, 134, 104, 160) || box(x, y, 176, 134, 202, 160)) return 0;
    const roof = y >= 18 && y <= 112 && Math.abs(x - 140) <= (y - 18) * 1.24;
    return roof || box(x, y, 52, 118, 228, 232) ? 1 : 0;
  },
  bars(x, y) {
    const i = Math.floor((x - 14) / 44);
    if (i < 0 || i > 5 || (x - 14) % 44 > 30) return 0;
    return y >= 232 - (44 + i * 33) && y <= 232 ? (i === 5 ? 2 : 1) : 0;
  },
};
function scatter(shape, seed) {
  const rnd = random(seed), dots = [];
  for (let tries = 0; tries < 9000 && dots.length < 900; tries++) {
    const x = rnd() * W, y = rnd() * H, at = SHAPES[shape](x, y);
    const gap = 4.2 + rnd() * 2.6;
    if (!at || dots.some(d => (d.x - x) ** 2 + (d.y - y) ** 2 < gap * gap)) continue;
    dots.push({ x, y, r: 0.8 + rnd() * 1.1, o: 0.35 + rnd() * 0.65, at });
  }
  return dots;
}
// One path per tone and strength keeps the markup small.
const draw = (shape, seed) => {
  const groups = {};
  for (const d of scatter(shape, seed)) {
    const key = `${d.at}-${d.o < 0.57 ? 0.4 : d.o < 0.8 ? 0.65 : 0.95}`, r = d.r.toFixed(1);
    groups[key] = `${groups[key] ?? ''}M${(d.x - d.r).toFixed(1)} ${d.y.toFixed(1)}a${r} ${r} 0 1 0 ${(d.r * 2).toFixed(1)} 0a${r} ${r} 0 1 0 -${(d.r * 2).toFixed(1)} 0`;
  }
  return Object.entries(groups).map(([key, d]) => { const [at, o] = key.split('-'); return { key, d, o, fill: at === '2' ? '#f0694f' : '#1e6e91' }; });
};
const ART = { house: draw('house', 7), bars: draw('bars', 21) };

export default function DotArt({ shape, className }) {
  return <svg className={className} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    {ART[shape].map(g => <path key={g.key} d={g.d} fill={g.fill} opacity={g.o} />)}
  </svg>;
}
