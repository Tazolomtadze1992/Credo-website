// 034 for round buttons. A bar that turns a quarter about its long axis, like the square one, but with ends that are round from
// the front and from below: its section is a square, full size along the middle and shrinking to a point at each end. So it is
// the same pill before and after, and in between the whole outline swells, narrows at the far edge and shows two faces.
// A spring turns it and can be caught and sent back at any moment.
const EYE = 320; // the square one's perspective
const STIFF = 341, DAMP = 22.5; // starts like the square one, then rocks 8 degrees past the end and settles
const DAMP_OUT = 34; // on the way out it stops flat
const PULL = 70; // a long bar narrows no more than one whose straight part is this long to each side, or its ends would get a notch
const CAP = 18; // points along each round end
const RAD = Math.PI / 180;

// The four long edges of the bar and the faces between them, by the angle each looks at when the front is at 0
const FACES = [[45, -45, 0], [-45, -135, -90], [135, 45, 90], [-135, -225, -180]];

// One long edge, left to right, as it is seen: [x, y] from the button's middle
function edge(angle, w, r) {
  const y = Math.SQRT2 * Math.sin(angle * RAD), z = Math.SQRT2 * Math.cos(angle * RAD), flat = w / 2 - r, pull = Math.min(1, PULL / flat), points = [];
  const at = (x, half) => { const k = EYE / (EYE + half * (1 - z)); points.push([x * (1 + (k - 1) * pull), -half * y * k]); };
  for (let i = 0; i <= CAP; i++) { const a = i / CAP * Math.PI / 2; at(-flat - r * Math.cos(a), r * Math.sin(a)); }
  for (let i = CAP; i >= 0; i--) { const a = i / CAP * Math.PI / 2; at(flat + r * Math.cos(a), r * Math.sin(a)); }
  return points;
}
const path = points => `M${points.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L')}Z`;
// The outline around all of them, without dents
function outline(points) {
  const list = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = all => { const out = []; for (const p of all) { while (out.length > 1) { const [a, b] = out.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; out.pop(); } out.push(p); } return out.slice(0, -1); };
  return [...half(list), ...half(list.reverse())];
}
// Light from a little above the front: a face is as bright as painted when it looks at you, and in the shade below
const light = angle => Math.min(1, .55 + .45 * Math.max(0, Math.cos((angle - 20) * RAD)) / Math.cos(20 * RAD));

export function drawBar(button, deg) {
  const body = button.firstElementChild, svg = body.querySelector('svg[data-bar]'), words = body.querySelector('[data-words]');
  const { w, h } = body.bar, r = h / 2;
  words.style.rotate = `x ${deg}deg`;
  words.children[0].style.filter = `brightness(${light(deg)})`;
  words.children[1].style.filter = `brightness(${light(deg - 90)})`;
  if (!svg) { words.children[0].style.opacity = Math.min(1, Math.max(0, 1 - (deg - 30) / 50)); words.children[1].style.opacity = Math.min(1, Math.max(0, (deg - 10) / 50)); return; }
  const seen = FACES.map(([top, bottom, look], i) => {
    const a = edge(top + deg, w, r), b = edge(bottom + deg, w, r);
    // faces 0 and 2 (the one above, seen when it rocks past the start) are in the first colour, the other two in the second
    return { points: [...a, ...b.reverse()], high: b[CAP][1] - a[CAP][1], colour: i % 2 ? '--face-2' : '--face', look: look + deg };
  }).filter(f => f.high > .02).sort((a, b) => a.high - b.high);
  // At most two show. The smaller is painted as the whole outline with the bigger one over it, so nothing shines through between them
  [...svg.children].forEach((face, i) => {
    const f = seen[i];
    face.style.display = f ? '' : 'none';
    if (!f) return;
    face.setAttribute('d', path(i < seen.length - 1 ? outline(seen.flatMap(s => s.points)) : f.points));
    face.style.fill = `color-mix(in oklab,var(${f.colour}) ${(light(f.look) * 100).toFixed(1)}%,var(--shade))`;
  });
}

function rest(button, deg) {
  const body = button.firstElementChild, words = body.querySelector('[data-words]');
  delete button.dataset.turning;
  words.style.rotate = deg ? `x ${deg}deg` : '';
  for (const side of words.children) side.style.filter = side.style.opacity = '';
}

export function turn(button, to) {
  const body = button.firstElementChild, bar = body.bar ??= { x: 0, v: 0 };
  bar.to = to;
  if (bar.frame) return;
  const box = getComputedStyle(button);
  bar.w = parseFloat(box.width); bar.h = parseFloat(box.height);
  let last = document.timeline?.currentTime ?? null;
  button.dataset.turning = '';
  const step = now => {
    if (!button.isConnected) { bar.frame = null; return; }
    const damp = bar.to ? DAMP : DAMP_OUT;
    for (let dt = last === null ? 0 : Math.max(0, Math.min(48, now - last)) / 1000; dt > 1e-6; dt -= .004) {
      const t = Math.min(dt, .004);
      bar.v += (STIFF * (bar.to - bar.x) - damp * bar.v) * t;
      bar.x += bar.v * t;
    }
    last = now;
    if (Math.abs(bar.to - bar.x) < .15 && Math.abs(bar.v) < 3) { bar.x = bar.to; bar.v = 0; bar.frame = null; rest(button, bar.to); return; }
    drawBar(button, bar.x);
    bar.frame = requestAnimationFrame(step);
  };
  bar.frame = requestAnimationFrame(step);
}
