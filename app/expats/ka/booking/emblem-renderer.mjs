import * as THREE from 'three';
import { ARROW_BLUE, ARROW_CORAL, ICON_VIEWBOX } from '../logo-parts.mjs';

// V10 · family motion. Forked from V9: the same dots and colours, with a new
// gather (each arrow draws tail to head), a spring hover wake and seek(t).
// Dots are 'airy' (V9's random texture, the default) or 'even' (Poisson-disc
// blue noise), optionally with a dotted outline on each arrow. Counts follow
// the emblem's area, so a small card gets fewer dots; it resamples on resize.
// Frozen sRGB boundary values from the globe's OKLCH Credo palette:
// blue H232.094, coral H29.48. Keep this snapshot independent of later palette changes.
const PALETTE = Object.freeze({
  blue: '#1e6e91', blueSoft: '#7fafc9', blueMist: '#b8d2e1',
  coral: '#fc6250', coralSoft: '#f4b1a6', neutral: '#d3d0d0',
});
// V9 colours: flat Credo blue and coral arrows; the disc runs from a light
// blue (oklch .84 .07 250) to Credo blue, never near white, never toward coral.
const CREDO = Object.freeze({ blue: '#1578c9', coral: '#fc6250', discLight: '#a8cff7' });
// Three dot sizes (CSS px) with matching alpha: bigger dots read brighter.
// V10 runs finer than V9 (closer to V8's grain): mostly small, faint dots.
const TIERS = [[.55, 1.3, .4], [.9, 1.9, .6], [1, 2.5, .8]];
// Spacing in CSS px. The disc is sparser (density .55 of the arrows), and the
// outline runs tighter than the fill so the silhouette reads as a line.
export const SPACING = Object.freeze({ arrow: 2.6, disc: 2.6 / Math.sqrt(.55), outline: 2.0, outlineSize: 1.7, outlineAlpha: .95 });

const vertexShader = /* glsl */`
  uniform float u_time;
  uniform float u_dpr;
  uniform float u_clearTop;
  uniform float u_width;
  uniform float u_height;
  uniform vec2 u_center;
  uniform float u_logoSize;
  uniform float u_float;   // 0 a crisp emblem .. 1 V8's floating cloud (soft edges, drifting dots)
  uniform float u_clock;   // seconds since the gather began
  uniform float u_gather;  // 0 V9's drift-in (default), 1 each arrow draws tail to head
  uniform float u_form;    // V9 drift-in: 0 scattered .. 1 formed
  uniform float u_exit;    // seconds since the exit began (loop only), < 0 before it
  uniform float u_burst;   // 1 while the spam-click burst is in flight
  uniform vec2 u_frame;    // the canvas's own size (px)
  uniform float u_lift;    // burst: 0 flung dots dim to .8 (big), 1 lifted toward full strength (layered)
  attribute vec4 a_seed;
  attribute vec2 a_scatter;
  attribute vec3 a_color;
  attribute float a_role;
  attribute vec2 a_offset; // hover and ripple displacement (px), simulated on the CPU
  attribute vec4 a_dot; // size px, alpha, arc 0-1 from tail to head (-1 for the disc), outline 0/1
  varying vec3 v_color;
  varying float v_alpha;
  varying float v_size;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 cell = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(cell), hash(cell + vec2(1., 0.)), f.x),
      mix(hash(cell + vec2(0., 1.)), hash(cell + vec2(1., 1.)), f.x), f.y);
  }
  void main() {
    float t = u_time;
    vec2 base = u_center + position.xy * u_logoSize;
    float f = u_float;
    // Past 1 it keeps going: more dots loosen, further and faster. At float 1 (V8's feel) about a third of the dots loosen into a feathered
    // halo and everything drifts, so the edge stays soft; at 0 only 3% feather it.
    float loose = smoothstep(max(.4, mix(.97, .65, f)), 1.0, position.z);
    // The drift was tuned on /pieces/family's 528px emblem; in a smaller tile it shrinks with the emblem so it doesn't turn to cloud.
    float k = clamp(u_logoSize / 528.0, .3, 1.0);
    float spread = mix(mix(1.2, 4.0, f) * k, u_logoSize * mix(.035, .2, f) * mix(.55, 1.0, k), loose)
      * (.88 + .12 * sin(t * .45 + a_seed.x * 6.2831853));
    float breath = mix(1.0, .72 + .28 * sin(t * .65), f);
    float fieldX = noise(position.xy * 5.0 + vec2(t * .22, -t * .16)) - .5;
    float fieldY = noise(position.yx * 4.0 + vec2(-t * .18, t * .2)) - .5;
    // the outline barely moves, so the silhouette stays a clean line
    float still = mix(1.0, .3, a_dot.w);
    vec2 flow = vec2(fieldX, fieldY) * mix(mix(1.2, 10.0, f), mix(10.0, 44.0, f), loose) * breath * still * k;
    flow += vec2(sin(t * .9 + a_seed.x * 12.0), cos(t * .72 + a_seed.w * 9.0)) * mix(mix(.6, 2.5, f), mix(4.0, 11.0, f), loose) * still * k;
    // A slow ripple travels along each arrow from tail to head, the arrows' own direction.
    float ripple = a_dot.z < 0.0 ? .5 : .5 + .5 * sin(6.2831853 * (a_dot.z * 2.0) - t * .9);
    vec2 formed = base + a_scatter * spread + flow;
    vec2 pos;
    float appear;
    if (u_gather < .5) {
      // V9's gather: every dot drifts in from its own scattered spot, faint until it lands.
      float form = clamp(u_form * 1.35 - a_seed.z * .35, 0.0, 1.0);
      form = form * form * (3.0 - 2.0 * form);
      vec2 drift = a_scatter * u_logoSize * (.18 + .5 * a_seed.x) + vec2(fieldX, fieldY) * u_logoSize * .25;
      pos = mix(formed + drift, formed, form);
      appear = mix(.15, 1.0, form);
    } else {
      // Gather: each dot runs its own eased clock. Arrows draw in from tail to
      // head (heads land last), sweeping clockwise into place along an arc; the
      // disc settles from 92% scale a beat earlier.
      bool disc = a_dot.z < 0.0;
      float delay = disc ? .1 * a_seed.x : .15 + .6 * a_dot.z + .1 * a_seed.x;
      float duration = .85 + .3 * a_seed.z;
      float p = clamp((u_clock - delay) / duration, 0.0, 1.0);
      float form = 1.0 - pow(1.0 - p, 4.0);
      vec2 rel = formed - u_center;
      if (disc) {
        pos = u_center + rel * mix(.92, 1.0, form);
      } else {
        float radius = length(rel), angle = atan(rel.y, rel.x);
        float back = radians(40.0 + 20.0 * a_seed.x) * (1.0 - form);
        float r = radius * mix(1.2, 1.0, form);
        pos = u_center + vec2(cos(angle - back), sin(angle - back)) * r;
      }
      // Exit: the turn carries on. Heads leave first, each dot sweeping a further
      // 25° clockwise and drifting out a little as it fades; the disc swells and
      // fades in the middle of it. Ease-in-out, 1.2s in all.
      float exitDelay = disc ? .2 + .1 * a_seed.x : .35 * (1.0 - a_dot.z) + .1 * a_seed.x;
      float e = clamp((u_exit - exitDelay) / (.55 + .2 * a_seed.z), 0.0, 1.0);
      e = e * e * (3.0 - 2.0 * e);
      vec2 spin = pos - u_center;
      if (disc) spin *= mix(1.0, 1.05, e);
      else {
        float turn = radians(25.0 + 10.0 * a_seed.y) * e;
        spin = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * spin * mix(1.0, 1.06, e);
      }
      pos = u_center + spin;
      appear = clamp(p / .3, 0.0, 1.0) * (1.0 - e);
    }
    pos += a_offset;
    // In a burst, flung dots dim a little and fade out before the canvas's edge
    // rather than being cut by it.
    float flung = u_burst * smoothstep(.03, .3, length(a_offset) / u_logoSize);
    float room = min(min(pos.x, u_frame.x - pos.x), min(pos.y, u_frame.y - pos.y));
    float burstFade = mix(1.0, smoothstep(0.0, 48.0, room) * mix(.8, min(1.6, 1.0 / max(a_dot.y, .01)), u_lift), flung);
    float topFade = smoothstep(u_clearTop, u_clearTop + 26.0, pos.y);
    float bottomFade = 1.0 - smoothstep(u_height - 20.0, u_height + 15.0, pos.y);
    float coreFade = mix(1.0, .85, step(1.5, a_role));
    float sideFade = smoothstep(0.0, 18.0, pos.x)
      * (1.0 - smoothstep(u_width - 18.0, u_width, pos.x));
    v_alpha = a_dot.y * (.8 + .2 * ripple) * coreFade
      * mix(1.0, mix(.55, .65, f), loose) * topFade * bottomFade * sideFade * appear * burstFade;
    v_color = a_color;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0.0, 1.0);
    // never under 2 device px, so a dot is a dot and not all edge
    v_size = max(2.0, a_dot.x * (.94 + .06 * ripple) * u_dpr);
    gl_PointSize = v_size;
  }
`;
const fragmentShader = /* glsl */`
  varying vec3 v_color;
  varying float v_alpha;
  varying float v_size;
  void main() {
    float radius = length(gl_PointCoord - .5);
    if (radius > .5) discard;
    // a one-device-pixel anti-aliased rim, whatever the dot's size
    float edge = 1.0 - smoothstep(.5 - 1.0 / v_size, .5, radius);
    gl_FragColor = vec4(v_color, v_alpha * edge);
    #include <colorspace_fragment>
  }
`;

let maskPromise;
/* The Credo EXP logo as the mask, drawn from its own shapes (../logo-parts.mjs) at 512px: the blue arrow in red, the
   coral arrow in green, the carpet disc in blue, the roles the renderer reads. The carpet itself is drawn too, clipped to
   its disc, so the disc's dots take its colours. */
function logoMask() {
  if (!maskPromise) maskPromise = new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const [vx, vy, vw] = ICON_VIEWBOX.split(' ').map(Number), k = 512 / vw;
      const cx = 305, cy = 540.3, r = 239.8 / 2; // the carpet's square (carpet.svg's viewBox), centred in the arrows' box
      const draw = paint => {
        const surface = document.createElement('canvas'); surface.width = surface.height = 512;
        const ctx = surface.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Logo mask canvas unavailable');
        ctx.setTransform(k, 0, 0, k, -vx * k, -vy * k);
        paint(ctx);
        return ctx.getImageData(0, 0, 512, 512).data;
      };
      try {
        const pixels = draw(ctx => {
          ctx.fillStyle = '#0000ff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff0000'; ctx.fill(new Path2D(ARROW_BLUE));
          ctx.fillStyle = '#00ff00'; ctx.fill(new Path2D(ARROW_CORAL));
        });
        const carpet = draw(ctx => {
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
          ctx.drawImage(image, cx - r, cy - r, r * 2, r * 2);
        });
        const grid = new Int8Array(512 * 512).fill(-1), found = [0, 0, 0];
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i + 3] < 200) continue;
          const role = pixels[i] > 200 ? 0 : pixels[i + 1] > 200 ? 1 : pixels[i + 2] > 200 ? 2 : -1;
          if (role >= 0) { grid[i / 4] = role; found[role]++; }
        }
        if (found.some(n => !n)) { reject(new Error('Incomplete Credo EXP logo mask')); return; }
        grid.carpet = carpet;
        resolve(grid);
      } catch (error) { reject(error); }
    };
    image.onerror = reject;
    image.src = '/assets/expats/carpet.svg';
  });
  return maskPromise;
}

const M = 512;
const roleAt = (grid, x, y) => (x < 0 || y < 0 || x >= M || y >= M) ? -1 : grid[(y | 0) * M + (x | 0)];

/* Bridson's Poisson-disc sampling inside one role of the mask, in mask pixels.
   `seedPoints` (the outline) are placed first, so the fill keeps its distance. */
function poisson(grid, role, r, seedPoints, random) {
  const cell = r / Math.SQRT2, cols = Math.ceil(M / cell), bins = new Int32Array(cols * cols).fill(-1);
  const points = [], active = [];
  const binOf = (x, y) => Math.floor(y / cell) * cols + Math.floor(x / cell);
  const far = (x, y, min) => {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell), reach = Math.ceil(min / cell);
    for (let j = Math.max(0, cy - reach); j <= Math.min(cols - 1, cy + reach); j++)
      for (let i = Math.max(0, cx - reach); i <= Math.min(cols - 1, cx + reach); i++) {
        const k = bins[j * cols + i];
        if (k >= 0 && Math.hypot(points[k][0] - x, points[k][1] - y) < min) return false;
      }
    return true;
  };
  const add = (x, y, isSeed) => { points.push([x, y, isSeed]); const b = binOf(x, y); if (bins[b] < 0) bins[b] = points.length - 1; active.push(points.length - 1); };
  // outline points may sit closer to each other than r; bin them without the distance check
  for (const [x, y] of seedPoints) { points.push([x, y, true]); bins[binOf(x, y)] = points.length - 1; }
  const outlineCount = points.length;
  // start the fill from the outline's inner neighbours and one interior point
  for (let tries = 0; tries < 2000 && active.length === 0; tries++) {
    const x = random() * M, y = random() * M;
    if (roleAt(grid, x, y) === role && far(x, y, r)) add(x, y, false);
  }
  while (active.length) {
    const pick = Math.floor(random() * active.length), [px, py] = points[active[pick]];
    let placed = false;
    for (let k = 0; k < 30; k++) {
      const a = random() * Math.PI * 2, d = r * (1 + random());
      const x = px + Math.cos(a) * d, y = py + Math.sin(a) * d;
      if (roleAt(grid, x, y) !== role || !far(x, y, r)) continue;
      add(x, y, false); placed = true; break;
    }
    if (!placed) active.splice(pick, 1);
  }
  // fill holes the first pass could not reach (separate pockets of the shape)
  for (let tries = 0; tries < 4000; tries++) {
    const x = random() * M, y = random() * M;
    if (roleAt(grid, x, y) === role && far(x, y, r)) add(x, y, false);
  }
  return points.slice(outlineCount).map(([x, y]) => [x, y]);
}

/* Evenly spaced points along the boundary of one role, a little inside it. */
function outline(grid, role, pitch) {
  const edge = [];
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    if (grid[y * M + x] !== role) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => roleAt(grid, x + dx, y + dy) !== role)) edge.push([x + .5, y + .5]);
  }
  // walk the boundary as chains of nearest neighbours, dropping a point every `pitch`
  const used = new Uint8Array(edge.length), cellSize = 3, cols = Math.ceil(M / cellSize), bins = new Map();
  edge.forEach(([x, y], i) => { const k = Math.floor(y / cellSize) * cols + Math.floor(x / cellSize); (bins.get(k) || bins.set(k, []).get(k)).push(i); });
  const nearest = (x, y) => {
    let best = -1, bestD = 9;
    const cx = Math.floor(x / cellSize), cy = Math.floor(y / cellSize);
    for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++)
      for (const n of bins.get(j * cols + i) || []) {
        if (used[n]) continue;
        const d = Math.hypot(edge[n][0] - x, edge[n][1] - y);
        if (d < bestD) { bestD = d; best = n; }
      }
    return best;
  };
  const out = [];
  for (let s = 0; s < edge.length; s++) {
    if (used[s]) continue;
    let at = s, run = pitch, [lx, ly] = edge[s];
    while (at >= 0) {
      used[at] = 1;
      const [x, y] = edge[at];
      run += Math.hypot(x - lx, y - ly); lx = x; ly = y;
      if (run >= pitch) { out.push([x, y]); run = 0; }
      at = nearest(x, y);
    }
  }
  return out;
}

function cloudData(grid, logoSize, density = 1, texture = 'airy', withOutline = false) {
  let state = 462731;
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  const toMask = M / logoSize / Math.sqrt(density); // CSS px to mask px; density > 1 packs dots closer
  const outlineMask = M / logoSize; // the outline pitch stays fixed
  const samples = [];
  const rings = [0, 1].map(role => withOutline ? outline(grid, role, SPACING.outline * outlineMask) : []);
  rings.forEach((ring, role) => { for (const [x, y] of ring) samples.push({ x, y, role, edge: true }); });
  if (texture === 'even') {
    for (const role of [0, 1]) for (const [x, y] of poisson(grid, role, SPACING.arrow * toMask, rings[role], random)) samples.push({ x, y, role, edge: false });
    for (const [x, y] of poisson(grid, 2, SPACING.disc * toMask, [], random)) samples.push({ x, y, role: 2, edge: false });
  } else {
    // Airy (V9's texture): random pixels, split 30/30/40 between the arrows and
    // the disc, 29,000 at the 528px piece (V8's 12,000 on the home card) and scaled by area for smaller emblems.
    const pools = [[], [], []];
    for (let i = 0; i < grid.length; i++) if (grid[i] >= 0) pools[grid[i]].push(i);
    const count = Math.max(4000, Math.round((grid.carpet ? 36000 : 29000) * (logoSize / 528) ** 2 * density));
    for (let i = 0; i < count; i++) {
      // the EXP logo's carpet gets more of the dots (25/25/50), so its pattern reads
      const share = grid.carpet ? .25 : .3, choice = random(), role = choice < share ? 0 : choice < share * 2 ? 1 : 2;
      const pixel = pools[role][Math.floor(random() * pools[role].length)];
      samples.push({ x: pixel % M + random(), y: Math.floor(pixel / M) + random(), role, edge: false });
    }
  }

  const count = samples.length;
  const positions = new Float32Array(count * 3), seeds = new Float32Array(count * 4), colors = new Float32Array(count * 3), roles = new Float32Array(count), scatter = new Float32Array(count * 2), dots = new Float32Array(count * 4), hexes = [];
  const color = new THREE.Color(), blue = new THREE.Color(CREDO.blue);
  // Arc runs 0 at the tail to 1 at the head of each arrow (both turn clockwise):
  // find each arrow's angular gap, and measure from the angle just after it.
  const turn = Math.PI * 2, angleOf = s => (Math.atan2(s.y / M - .5, s.x / M - .5) + turn) % turn;
  const tailOf = [0, 1].map(role => {
    const angles = samples.filter(s => s.role === role).map(angleOf).sort((a, b) => a - b);
    let gap = angles[0] + turn - angles[angles.length - 1], tail = angles[0];
    for (let k = 1; k < angles.length; k++) if (angles[k] - angles[k - 1] > gap) { gap = angles[k] - angles[k - 1]; tail = angles[k]; }
    return { tail, span: turn - gap };
  });
  samples.forEach(({ x: mx, y: my, role, edge }, i) => {
    const x = mx / M - .5, y = my / M - .5;
    // about 2% of fill dots feather the edge; the outline never does
    positions.set([x, y, edge ? random() * .9 : random() * .98 + (random() < .02 ? .02 : 0)], i * 3); roles[i] = role;
    const angle = random() * Math.PI * 2;
    scatter.set([Math.cos(angle), Math.sin(angle)], i * 2);
    seeds.set([random(), random() + random() - 1, random(), random()], i * 4);
    color.set(role === 0 ? CREDO.blue : role === 1 ? CREDO.coral : CREDO.discLight);
    if (role === 2 && grid.carpet) {
      // The EXP logo's carpet: each disc dot takes the colour of the carpet under it
      const p = ((my | 0) * M + (mx | 0)) * 4, c = grid.carpet;
      if (c[p + 3] > 0) color.setRGB(c[p] / 255, c[p + 1] / 255, c[p + 2] / 255, THREE.SRGBColorSpace);
    } else if (role === 2) {
      // A lighter upper-left centre echoes the depth in the source emblem.
      const depth = Math.min(1, Math.hypot(x + .12, y + .13) / .43);
      color.lerp(blue, Math.pow(depth, 1.3));
    }
    const tierRoll = random(), [, size, alpha] = edge ? [1, SPACING.outlineSize, SPACING.outlineAlpha] : TIERS.find(([upTo]) => tierRoll < upTo);
    const arc = role === 2 ? -1 : Math.min(1, ((angleOf({ x: mx, y: my }) - tailOf[role].tail + turn) % turn) / tailOf[role].span);
    dots.set([size, alpha, arc, edge ? 1 : 0], i * 4);
    colors.set([color.r, color.g, color.b], i * 3); hexes.push(`#${color.getHexString()}`);
  });
  return { count, positions, seeds, colors, roles, scatter, dots, hexes, logoSize };
}

/* bare: no card heading to clear, the emblem centred in the root.
   loop: seconds to hold the formed emblem before it releases and gathers again; 0 holds forever. */
export function createCredoFamilyEven({ root, canvas, forceStatic = false, bare = false, loop = 0, density = 2, dots = 'airy', outline: withOutline = false, float = 1.5, gather = 'crisp', lens = {}, boom = {} }) {
  const card = bare ? root : root.closest('.product-savings');
  let mask, points;
  // The longest dot gathers by .15 + .6 + .1 + 1.15 = 2.0s and exits by .35 + .1 + .75 = 1.2s.
  // A loop is gather, hold, exit, then a short blank: it starts and ends empty, so
  // one cycle recorded on its own repeats without a seam.
  // V9's gather ('crisp') runs 2.6s and its loop releases back out over 1.8s.
  const crisp = gather !== 'draw';
  const GATHER = crisp ? 2.6 : 2, EXIT = crisp ? 1.8 : 1.2, REST = crisp ? .5 : .4;
  let clock = 0, started = forceStatic, frozen = false;
  const cycle = () => GATHER + loop + EXIT + REST;
  const easeOut = p => 1 - (1 - p) ** 3, easeIn = p => p ** 3;
  function formAt(c) {
    if (c < GATHER) return easeOut(c / GATHER);
    if (!loop || c < GATHER + loop) return 1;
    if (c < GATHER + loop + EXIT) return 1 - easeIn((c - GATHER - loop) / EXIT);
    return 0;
  }
  // 0 while the emblem gathers or leaves .. 1 once it is formed
  function settled() {
    let formed;
    if (crisp) formed = formAt(clock);
    else formed = Math.min(1, clock / GATHER) * (loop && clock > GATHER + loop ? Math.max(0, 1 - (clock - GATHER - loop) / EXIT) : 1);
    const t = Math.min(1, Math.max(0, (formed - .85) / .15));
    return t * t * (3 - 2 * t);
  }
  function applyClock() {
    uniforms.u_clock.value = clock;
    uniforms.u_gather.value = crisp ? 0 : 1;
    uniforms.u_form.value = crisp ? formAt(clock) : 1;
    uniforms.u_exit.value = loop && !crisp ? clock - GATHER - loop : -1;
    // In a loop the drift runs on the cycle's clock, so every cycle (and every seek) is identical.
    uniforms.u_time.value = loop ? 17.7 + clock : time;
  }
  let data, ready = false;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10);
  const uniforms = {
    u_time: { value: 17.7 }, u_dpr: { value: 1 }, u_clearTop: { value: 100 }, u_width: { value: 1 }, u_height: { value: 1 },
    u_center: { value: new THREE.Vector2() }, u_logoSize: { value: 1 },
    u_clock: { value: forceStatic ? 10 : 0 }, u_exit: { value: -1 }, u_float: { value: float }, u_gather: { value: 0 }, u_form: { value: forceStatic ? 1 : 0 }, u_burst: { value: 0 }, u_frame: { value: new THREE.Vector2(1, 1) }, u_lift: { value: 0 },
  };
  /* Hover lens (after Linear's). Within R (.3 of the emblem) of the cursor every dot slides
     outward, by push·(1 - d/R)³: a wide field of dots each moving a little, a small
     soft clearing right under the cursor, and nothing at the rim. d is measured
     from where the dot already is (drawn place + its offset), so a pushed dot feels
     less: the push limits itself (the clearing is about a fifth of R) and dots
     never cross or pile into a ring. push/R is .5, at most (Linear's is .4; our
     first was .85, which punched holes). Each dot glides toward its target with its own smoothing
     (quick to part, slower to settle). Sleeps once still. lens(opts) tunes live. */
  // radius and push are fractions of the emblem; part/settle are smoothing times (s).
  const LENS = { radius: .3, push: .15, part: .09, settle: .13, ...lens };
  const tuneLens = opts => { Object.assign(LENS, opts); LENS.push = Math.min(LENS.radius * .5, Math.max(0, LENS.push)); awake = true; };
  // px/py: where the pointer was at the last simulated frame.
  const pointer = { x: -1e4, y: -1e4, at: 0, px: -1e4, py: -1e4 };
  let offsets, offsetAttr, awake = false, presence = 0;
  LENS.push = Math.min(LENS.radius * .5, Math.max(0, LENS.push));
  /* Where each dot is drawn, as the lens sees it: home plus the static part of
     the shader's float (scatter * spread for loose dots; the moving flow noise is
     left out). Cached per layout. yieldTo scales the push: the floating halo
     gives way half as much, so it stays airy. Mirrors the vertex shader. */
  let drawn, yieldTo, drawnKey = '';
  function drawnPlaces() {
    const L = uniforms.u_logoSize.value, cx = uniforms.u_center.value.x, cy = uniforms.u_center.value.y;
    const key = `${data.count}|${L}|${cx}|${cy}`;
    if (key === drawnKey) return;
    drawnKey = key;
    drawn = new Float32Array(data.count * 2); yieldTo = new Float32Array(data.count);
    const f = float, edge0 = Math.max(.4, .97 + (.65 - .97) * f);
    const near = 1.2 + (4 - 1.2) * f, far = L * (.035 + (.2 - .035) * f);
    for (let i = 0; i < data.count; i++) {
      const z = data.positions[i * 3 + 2], t = Math.min(1, Math.max(0, (z - edge0) / (1 - edge0))), loose = t * t * (3 - 2 * t);
      const spread = (near + (far - near) * loose) * .94; // .94: the mean of the shader's slow spread wobble
      drawn[i * 2] = cx + data.positions[i * 3] * L + data.scatter[i * 2] * spread;
      drawn[i * 2 + 1] = cy + data.positions[i * 3 + 1] * L + data.scatter[i * 2 + 1] * spread;
      yieldTo[i] = 1 - .5 * loose;
    }
  }
  /* Ripple. A click or tap sends a soft ring out from that point. It travels
     .9 of the emblem with an ease-out over 900ms (quick at first, settling as it
     goes), so even a click at the edge crosses the mark. Dots in a cos² band .14
     of the emblem wide on each side move out by up to .07 of it (slope .8, under 1)
     so they never overtake one another and bunch into a drawn line. Its
     strength holds, then lets go (1 - t²). At most three rings at once. */
  const RIPPLE = Object.freeze({ reach: .9, width: .14, strength: .07, duration: .9, max: 3 });
  const rings = [];
  /* Easter egg: spam-click it and it bursts. Five clicks in a row, each within
     .45s of the last and near the emblem, on the formed mark (a double or triple
     click only ripples). Clicks 3 and 4 wind it up: it turns back 9° against its
     arrows and inhales 6%, and their ripples run stronger; stop and it relaxes
     over .6s. Click 5 crouches it a further 4% for 50ms, then lets go from near
     the click (biased .35 toward it, so the whole mark opens). Two styles:
       big (default): every dot flies, .12-.82 of the emblem times power (1.4 by
         default, so most around .4),
         ±12° around radial, with drag, while the mark unwinds 12-20° clockwise,
         its own direction; flung dots dim a little. It hangs 1.2s, floating,
         then drifts home dot by dot, as the gather does.
       layered: the body (half the dots) only puffs, so the mark stays legible; a
         shell (28%) races out .17-.22 as a ghost of the arrows; shrapnel (22%)
         streaks along 36 rays with gaps. Flung dots are lifted toward full
         strength. A .75s hang, then near dots home first, far ones last.
     power scales how far they fly. Each dot keeps to its own sector, so blue and
     coral never mix, and fades before the canvas's edge rather than being cut.
     It lands exactly where it was by 2.95s; clicks in flight are ignored and the
     hover eases back in after. It runs on the sim's clock and the cloud's own
     seeds, so step() reproduces it exactly. boom(opts) tunes it live. */
  const BURST = Object.freeze({ clicks: 5, gap: .45, near: .7, wind: 9, inhale: .06, crouch: .04, hold: .05, end: 2.95, rearm: .6 });
  const BOOM = { style: 'big', power: 1.4, ...boom };
  const tuneBoom = opts => { Object.assign(BOOM, opts); BOOM.power = Math.min(2, Math.max(.3, +BOOM.power || 1.4)); };
  tuneBoom({});
  const DEG = Math.PI / 180;
  let simTime = 0, rearmAt = 0, tension = 0, burst = null, burstData;
  const streak = { n: 0, last: -1 };
  function canArm() {
    return settled() >= 1 && simTime >= rearmAt && !(loop && clock > GATHER + loop - 3.2);
  }
  function pulse(x, y) {
    if (burst) return;
    const L = uniforms.u_logoSize.value, c = uniforms.u_center.value;
    if (canArm() && Math.hypot(x - c.x, y - c.y) < BURST.near * L) {
      streak.n = simTime - streak.last <= BURST.gap ? streak.n + 1 : 1; streak.last = simTime;
      if (streak.n >= BURST.clicks) { launch(x, y); return; }
      tension = Math.max(tension, streak.n >= 4 ? 1 : streak.n === 3 ? .45 : 0);
    } else streak.n = 0;
    rings.push({ x, y, age: 0, boost: 1 + .2 * tension }); if (rings.length > RIPPLE.max) rings.shift(); awake = true;
  }
  // Where a dot sits with the mark turned by `turn` (radians, clockwise) and scaled by `scale`, as an offset.
  function posed(i, turn, scale, out) {
    const hx = drawn[i * 2] - uniforms.u_center.value.x, hy = drawn[i * 2 + 1] - uniforms.u_center.value.y;
    const co = Math.cos(turn), si = Math.sin(turn);
    out[0] = (hx * co - hy * si) * scale - hx; out[1] = (hx * si + hy * co) * scale - hy;
  }
  const pose = [0, 0];
  function launch(x, y) {
    if (!data || !offsets) return;
    drawnPlaces();
    const L = uniforms.u_logoSize.value, c = uniforms.u_center.value;
    const ox = c.x + .35 * (x - c.x), oy = c.y + .35 * (y - c.y);
    const turn0 = -BURST.wind * DEG * tension, scale0 = 1 - BURST.inhale * tension;
    burstData = new Float32Array(data.count * 8);
    const pitch = Math.PI * 2 / 36, big = BOOM.style !== 'layered', power = BOOM.power;
    for (let i = 0; i < data.count; i++) {
      const sx = data.seeds[i * 4], sy = data.seeds[i * 4 + 1], sz = data.seeds[i * 4 + 2], sw = data.seeds[i * 4 + 3];
      const dx = drawn[i * 2] - ox, dy = drawn[i * 2 + 1] - oy;
      const drag0 = .22 * (.7 + .6 * ((sx * 7.13 + sz * 3.7) % 1));
      let angle = Math.hypot(dx, dy) < .5 ? sw * 6.283 : Math.atan2(dy, dx), reach, drag, unwind, delay, back;
      if (big) {
        angle += (sy * 2 - 1) * 12 * DEG; reach = L * (.12 + .7 * sx ** 1.8) * yieldTo[i] * power;
        drag = drag0; unwind = 12 + 8 * sw; delay = .5 * sz; back = .9 + .3 * sx;
      } else {
        if (sw < .5) {          // body
          angle += (sy * 2 - 1) * 12 * DEG; reach = L * (.015 + .045 * sx) * yieldTo[i];
          drag = drag0; unwind = 3;
        } else if (sw < .78) {  // shell
          angle += (sy * 2 - 1) * 12 * DEG; reach = L * (.17 + .05 * sx) * yieldTo[i];
          drag = .16; unwind = 12 + 8 * sz;
        } else {                // shrapnel, gathered into rays
          const ray = Math.round(angle / pitch), length = Math.abs(Math.sin(ray * 12.9898) * 43758.5453) % 1;
          angle = ray * pitch + (angle - ray * pitch) * .3 + (sy * 2 - 1) * 2 * DEG;
          reach = Math.min(.9 * L, L * (.28 + .6 * sx ** 1.5) * (.5 + .5 * length));
          drag = .3; unwind = 6;
        }
        reach *= power;
        delay = .2 * sz + .55 * reach / (.9 * L * power); // far dots come home last
        back = 1 + .4 * sx;
      }
      posed(i, turn0, scale0, pose);
      const b = burstData.subarray(i * 8, i * 8 + 8);
      b[0] = Math.cos(angle) * reach; b[1] = Math.sin(angle) * reach;
      b[2] = unwind * DEG; b[3] = drag; b[4] = delay; b[5] = back;
      b[6] = offsets[i * 2] - pose[0]; b[7] = offsets[i * 2 + 1] - pose[1]; // what was moving, eased away
    }
    uniforms.u_lift.value = big ? 0 : 1;
    burst = { t: 0, turn0, scale0, hang: big ? 1.2 : .75 };
    rings.length = 0; streak.n = 0; awake = true;
  }
  function flight(dt) {
    const b = burst; b.t += dt;
    const t = b.t, settle = Math.exp(-t / .08), go = Math.max(0, t - BURST.hold);
    // a 50ms crouch, then the release
    const c = Math.min(1, t / BURST.hold), low = b.scale0 - BURST.crouch * c * c * (3 - 2 * c);
    uniforms.u_burst.value = Math.min(1, t / .15);
    for (let i = 0; i < data.count; i++) {
      const q = i * 8, k = 1 - Math.exp(-go / burstData[q + 3]);
      const p = Math.min(1, Math.max(0, (t - b.hang - burstData[q + 4]) / burstData[q + 5]));
      const ss = p * p * (3 - 2 * p), stay = (1 - ss) * (1 - ss);
      posed(i, b.turn0 + (burstData[q + 2] - b.turn0) * k, low + (1 - low) * k, pose);
      offsets[i * 2] = (pose[0] + burstData[q] * k) * stay + burstData[q + 6] * settle;
      offsets[i * 2 + 1] = (pose[1] + burstData[q + 1] * k) * stay + burstData[q + 7] * settle;
    }
    offsetAttr.needsUpdate = true;
    if (t >= BURST.end) {
      offsets.fill(0); burst = null; burstData = null; tension = 0; presence = 0;
      uniforms.u_burst.value = 0; rearmAt = simTime + BURST.rearm;
    }
    awake = true;
  }
  function simulate(dt) {
    if (dt > 0) simTime += dt;
    if (burst && data && offsetAttr && dt > 0) { drawnPlaces(); flight(dt); return; }
    if (tension > 0 && simTime - streak.last > BURST.gap) tension = Math.max(0, tension - dt / .6);
    if (!data || !offsetAttr || (!hovered && presence <= 0 && !awake && !rings.length && !tension) || dt <= 0) return;
    // The lens eases in over 200ms when the cursor arrives and out over 300ms where it
    // left, instead of popping on and vanishing.
    presence = Math.min(1, Math.max(0, presence + (hovered ? dt / .2 : -dt / .3)));
    const there = presence * presence * (3 - 2 * presence);
    drawnPlaces();
    const L = uniforms.u_logoSize.value;
    // The lens and ripples only act on the formed emblem: they fade in over the
    // last part of the gather and out as a loop leaves, so they never fight it.
    // Each dot is measured from the nearest point of the path the pointer took this
    // frame, so a fast flick draws one smooth stroke, not a bead per sample.
    const sx = pointer.x - pointer.px, sy = pointer.y - pointer.py, seg2 = sx * sx + sy * sy;
    const gain = settled(), R = LENS.radius * L, R2 = R * R, push = LENS.push * L * gain * there;
    for (const ring of rings) ring.age += dt;
    while (rings.length && rings[0].age >= RIPPLE.duration) rings.shift();
    const halfWidth = RIPPLE.width * L, waves = rings.map(({ x, y, age, boost }) => {
      const t = age / RIPPLE.duration;
      return { x, y, radius: RIPPLE.reach * L * (1 - (1 - t) * (1 - t)), strength: RIPPLE.strength * L * (1 - t * t) * gain * boost };
    });
    let moving = rings.length > 0 || (presence > 0 && presence < 1) || tension > 0, changed = false;
    const turn = -BURST.wind * DEG * tension * gain, scale = 1 - BURST.inhale * tension * gain;
    for (let i = 0; i < data.count; i++) {
      const ox = offsets[i * 2], oy = offsets[i * 2 + 1];
      let tx = 0, ty = 0;
      if (tension > 0) { posed(i, turn, scale, pose); tx = pose[0]; ty = pose[1]; }
      if (presence > 0) {
        const qx = drawn[i * 2] + ox - pointer.px, qy = drawn[i * 2 + 1] + oy - pointer.py;
        const along = seg2 > .01 ? Math.min(1, Math.max(0, (qx * sx + qy * sy) / seg2)) : 1;
        const dx = qx - sx * along, dy = qy - sy * along, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > .01) {
          const d = Math.sqrt(d2), fall = 1 - d / R, f = fall * fall * fall * push * yieldTo[i] / d;
          tx += dx * f; ty += dy * f;
        }
      }
      for (const wave of waves) {
        const dx = drawn[i * 2] - wave.x, dy = drawn[i * 2 + 1] - wave.y, d = Math.hypot(dx, dy), gap = Math.abs(d - wave.radius);
        if (gap < halfWidth && d > .1) {
          const c = Math.cos(gap / halfWidth * Math.PI / 2), f = c * c * wave.strength * yieldTo[i] / d;
          tx += dx * f; ty += dy * f;
        }
      }
      if (!tx && !ty && !ox && !oy) continue;
      // Character: a dot parts quickly and settles slowly, blended on whether its push
      // is growing (no switch at an edge), and each runs ±30% of that timing.
      const grow = Math.hypot(tx, ty) - Math.hypot(ox, oy), w = Math.min(1, Math.max(0, .5 + grow / (.008 * L)));
      const tau = (LENS.settle + (LENS.part - LENS.settle) * w * w * (3 - 2 * w)) * (.7 + .6 * data.seeds[i * 4]);
      const ease = 1 - Math.exp(-dt / tau);
      let nx = ox + (tx - ox) * ease, ny = oy + (ty - oy) * ease;
      if (Math.abs(nx - tx) < .01 && Math.abs(ny - ty) < .01) { nx = tx; ny = ty; } else moving = true;
      if (nx !== ox || ny !== oy) changed = true;
      offsets[i * 2] = nx; offsets[i * 2 + 1] = ny;
    }
    pointer.px = pointer.x; pointer.py = pointer.y;
    awake = moving;
    // a resting cursor over a settled field changes nothing: skip the upload
    if (changed) offsetAttr.needsUpdate = true;
  }
  let renderer, geometry, material, fallback, disposed = false, visible = false;
  let frame = 0, lastDraw = null, time = 17.7, hovered = false, lastDiagnostic = -1;
  let width = 0, height = 0, bounds, clearTop = 100;
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

  function paintFallback() {
    if (!fallback || !ready || !width || !height) return;
    fallback.width = Math.round(width * dpr()); fallback.height = Math.round(height * dpr());
    const ctx = fallback.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr(), dpr());
    for (let i = 0; i < data.count; i++) {
      const x = data.positions[i * 3], y = data.positions[i * 3 + 1];
      const loose = THREE.MathUtils.smoothstep(data.positions[i * 3 + 2], .97, 1);
      const spread = THREE.MathUtils.lerp(1.2, uniforms.u_logoSize.value * .035, loose)
        * (.88 + .12 * Math.sin(time * .45 + data.seeds[i * 4] * Math.PI * 2));
      const px = uniforms.u_center.value.x + x * uniforms.u_logoSize.value + data.scatter[i * 2] * spread + Math.sin(data.seeds[i * 4] * 12) * .6;
      const py = uniforms.u_center.value.y + y * uniforms.u_logoSize.value + data.scatter[i * 2 + 1] * spread + Math.cos(data.seeds[i * 4 + 3] * 9) * .6;
      const fade = THREE.MathUtils.smoothstep(py, clearTop, clearTop + 26);
      const edgeFade = THREE.MathUtils.smoothstep(px, 0, 18) * (1 - THREE.MathUtils.smoothstep(px, width - 18, width))
        * (1 - THREE.MathUtils.smoothstep(py, height - 20, height + 15));
      ctx.globalAlpha = data.dots[i * 3 + 1] * .9 * (data.roles[i] === 2 ? .85 : 1)
        * THREE.MathUtils.lerp(1, .55, loose) * fade * edgeFade;
      ctx.fillStyle = data.hexes[i];
      ctx.beginPath(); ctx.arc(px, py, Math.max(1 / dpr(), data.dots[i * 3] / 2), 0, Math.PI * 2); ctx.fill();
    }
  }
  function useFallback() {
    if (fallback || disposed) return;
    fallback = document.createElement('canvas'); fallback.className = canvas.className;
    fallback.setAttribute('aria-hidden', 'true'); root.insertBefore(fallback, canvas); canvas.hidden = true;
    cancelAnimationFrame(frame); frame = 0; lastDraw = null;
    root.dataset.particlesRenderer = 'canvas'; root.dataset.particlesState = 'static';
    paintFallback();
  }
  try {
    if (forceStatic) throw new Error('Static preview');
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setClearColor(0xffffff, 0);
    root.dataset.particlesRenderer = 'webgl';
  } catch { useFallback(); }

  function render() {
    if (!ready || disposed) return;
    if (fallback) { paintFallback(); return; }
    if (renderer && width && height) renderer.render(scene, camera);
  }
  function resize() {
    bounds = root.getBoundingClientRect(); width = bounds.width; height = bounds.height;
    if (!width || !height) return;
    const heading = bare ? null : card?.querySelector('.product-heading')?.getBoundingClientRect();
    clearTop = bare ? -60 : heading ? heading.bottom - bounds.top + 20 : 100;
    uniforms.u_clearTop.value = clearTop; uniforms.u_width.value = bare ? width + 80 : width; uniforms.u_height.value = bare ? height + 80 : height;
    if (bare) {
      uniforms.u_center.value.set(width / 2, height / 2);
      uniforms.u_logoSize.value = Math.min(width, height) * .66;
    } else {
      uniforms.u_center.value.set(width / 2, (clearTop + 26 + height - 36) / 2);
      uniforms.u_logoSize.value = Math.min(width * .8, height - clearTop - 64);
    }
    uniforms.u_dpr.value = dpr(); uniforms.u_frame.value.set(width, height);
    camera.right = width; camera.bottom = height; camera.updateProjectionMatrix();
    renderer?.setPixelRatio(dpr()); renderer?.setSize(width, height, false);
    build();
    render();
  }
  const canPlay = () => ready && !disposed && !fallback && visible && !document.hidden;
  function tick(now) {
    frame = 0;
    if (!canPlay()) { lastDraw = null; return; }
    frame = requestAnimationFrame(tick);
    const interval = 1000 / 60;
    if (lastDraw !== null && now - lastDraw < interval - .5) return;
    const delta = lastDraw === null ? 0 : Math.min((now - lastDraw) / 1000, .067);
    lastDraw = now; time += delta;
    // a seek()-frozen capture steps the lens itself
    if (!frozen) simulate(delta);
    if (data && started && !frozen) { clock += delta; if (loop && clock >= cycle()) clock -= cycle(); }
    applyClock();
    render();
    if (Math.floor(time) !== lastDiagnostic) {
      root.dataset.particlesTime = time.toFixed(2); root.dataset.particlesWake = awake ? 'moving' : 'still';
      lastDiagnostic = Math.floor(time);
    }
  }
  function reconcile() {
    if (fallback) return;
    root.dataset.particlesState = !ready ? 'loading' : canPlay() ? 'playing' : 'offscreen';
    if (canPlay()) { if (!frame) { lastDraw = null; frame = requestAnimationFrame(tick); } }
    else { cancelAnimationFrame(frame); frame = 0; lastDraw = null; }
  }
  // Move the pointer to (x, y) in root pixels at time `at` (ms).
  function pointTo(x, y, at) {
    pointer.x = x; pointer.y = y; pointer.at = at;
    if (!hovered) { hovered = true; awake = true; pointer.px = x; pointer.py = y; root.dataset.particlesPointer = 'active'; }
  }
  function move(event) {
    if (event.pointerType === 'touch' || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    // measured on every move, so the card's hover growth never offsets the wake
    bounds = root.getBoundingClientRect(); pointer.cx = event.clientX; pointer.cy = event.clientY;
    pointTo(event.clientX - bounds.left, event.clientY - bounds.top, event.timeStamp);
  }
  function enter(event) { move(event); }
  // A mouse ripples on press, so it answers the click at once; touch waits for the
  // release, so starting a scroll doesn't ripple.
  function tap(event) {
    if ((event.type === 'pointerdown') !== (event.pointerType !== 'touch')) return;
    bounds = root.getBoundingClientRect();
    pulse(event.clientX - bounds.left, event.clientY - bounds.top);
    if (!frame) reconcile();
  }
  function leave() { hovered = false; awake = true; root.dataset.particlesPointer = 'idle'; }
  // Scrolling under a still cursor moves the emblem, not the cursor: re-aim the lens.
  const refreshBounds = () => {
    if (!visible) return;
    bounds = root.getBoundingClientRect();
    if (hovered && pointer.cx !== undefined) { pointer.x = pointer.cx - bounds.left; pointer.y = pointer.cy - bounds.top; awake = true; }
  };
  const onLost = event => { event.preventDefault(); useFallback(); };
  const observer = new ResizeObserver(resize); observer.observe(root);
  // Play while any of it shows, but start the gather only once half of it is in view.
  const intersection = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (entries[0].intersectionRatio >= .5) started = true;
    reconcile();
  }, { threshold: [.01, .5] });
  intersection.observe(root);
  card?.addEventListener('pointerenter', enter); card?.addEventListener('pointermove', move, { passive: true }); card?.addEventListener('pointerleave', leave);
  card?.addEventListener('pointerdown', tap); card?.addEventListener('pointerup', tap);
  document.addEventListener('visibilitychange', reconcile); window.addEventListener('scroll', refreshBounds, { passive: true });
  canvas.addEventListener('webglcontextlost', onLost);
  root.dataset.particlesPointer = 'idle';
  resize(); reconcile();
  /* (Re)sample the cloud for the current emblem size; a size change under 12% keeps the old one. */
  function build() {
    const size = uniforms.u_logoSize.value;
    if (!mask || size < 40 || (data && Math.abs(size - data.logoSize) / data.logoSize < .12)) return;
    data = cloudData(mask, size, density, dots, withOutline);
    root.dataset.particlesCount = String(data.count);
    if (fallback) return;
    if (points) { scene.remove(points); geometry.dispose(); }
    {
      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
      geometry.setAttribute('a_seed', new THREE.BufferAttribute(data.seeds, 4));
      geometry.setAttribute('a_scatter', new THREE.BufferAttribute(data.scatter, 2));
      geometry.setAttribute('a_color', new THREE.BufferAttribute(data.colors, 3));
      geometry.setAttribute('a_role', new THREE.BufferAttribute(data.roles, 1));
      geometry.setAttribute('a_dot', new THREE.BufferAttribute(data.dots, 4));
      offsets = new Float32Array(data.count * 2); awake = false; burst = null; tension = 0; uniforms.u_burst.value = 0;
      offsetAttr = new THREE.BufferAttribute(offsets, 2); offsetAttr.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('a_offset', offsetAttr);
      material ||= new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false });
      points = new THREE.Points(geometry, material); points.frustumCulled = false; scene.add(points);
    }
  }
  logoMask().then(grid => {
    if (disposed) return;
    mask = grid; build();
    ready = true; root.dataset.particlesShape = 'credo-emblem'; resize(); reconcile();
  }).catch(() => { if (!disposed) root.dataset.particlesState = 'unavailable'; });
  return {
    /* Jump to a moment of the gather/loop (seconds) and hold it there, for
       frame-accurate checks and recording; seek(null) lets it run again. */
    seek(seconds) {
      if (seconds === null) { frozen = false; return; }
      frozen = true; started = true; clock = loop ? seconds % cycle() : seconds; applyClock(); render();
    },
    /* For frame-accurate hover captures: place the pointer (null leaves) at a
       time in ms, then step the wake by dt seconds and draw. */
    pointer(x, y, at) { if (x === null) leave(); else pointTo(x, y, at); },
    pulse(x, y) { pulse(x, y); },
    /* Set off the spam-click burst from (x, y) without the five clicks. */
    burst(x, y) { launch(x, y); },
    boom: tuneBoom,
    /* The emblem's centre and size in root pixels, to aim captures. */
    layout() { return { x: uniforms.u_center.value.x, y: uniforms.u_center.value.y, size: uniforms.u_logoSize.value }; },
    lens: tuneLens,
    step(dt) { simulate(dt); render(); return awake; },
    dispose() {
    disposed = true; cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect();
    card?.removeEventListener('pointerenter', enter); card?.removeEventListener('pointermove', move); card?.removeEventListener('pointerleave', leave); card?.removeEventListener('pointerdown', tap); card?.removeEventListener('pointerup', tap);
    document.removeEventListener('visibilitychange', reconcile); window.removeEventListener('scroll', refreshBounds);
    canvas.removeEventListener('webglcontextlost', onLost);
    geometry?.dispose(); material?.dispose(); renderer?.dispose(); fallback?.remove();
  } };
}
