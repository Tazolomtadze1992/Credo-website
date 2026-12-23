/* Canvas scenes for the account-opening block, from Credo-website: the tumbling wireframe cubes behind the dialog
   (app/expats/video/cubes.mjs, canvas.mjs) and the dot-cloud face scan in the identity step
   (app/emigrants/steps/face-scan.mjs, canvas-stage.mjs).
   The head's dots sit on contour lines traced over "Infinite, 3D Head Scan" by Lee Perry-Smith
   (Infinite Realities), CC BY 3.0, softened; the points live in /assets/expats/head-scan.bin. */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const progress = (t, from, duration) => clamp01((t - from) / duration);
const easeOut = (p) => 1 - (1 - p) ** 3;
const easeBack = (p) => {
  const c = 1.6;
  return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2;
};
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a, b, p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p].map(Math.round) ;

/* Deterministic pseudo-random numbers, so every replay looks the same */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/* A canvas that follows its own size and redraws a scene each frame while running */
function sized(canvas, render) {
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let dpr = 1;
  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (width && height) render(ctx, width, height);
  };
  const observer = new ResizeObserver(() => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    draw();
  });
  observer.observe(canvas);
  return { draw, destroy: () => observer.disconnect() };
}

/* ───── cubes ───── */

const CORNERS = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
const INK = [34, 57, 70];

const CUBES = (() => {
  const rand = seeded(19);
  // positions avoid the centre, where the dialog sits
  return [[0.1, 0.2], [0.88, 0.14], [0.16, 0.78], [0.9, 0.66], [0.32, 0.06], [0.7, 0.92], [0.05, 0.5]].map(([x, y]) => ({
    x,
    y,
    size: 22 + rand() * 26,
    yaw: rand() * 6,
    pitch: 0.5 + rand() * 0.5,
    spin: (rand() - 0.5) * 0.25,
    bob: rand() * 6,
    alpha: 0.2 + rand() * 0.2,
  }));
})();

function drawCubes(ctx, now, width, height) {
  const time = now / 1000;
  ctx.setLineDash([3, 4]);
  ctx.lineWidth = 1;
  for (const c of CUBES) {
    const yaw = c.yaw + time * c.spin;
    const pitch = c.pitch + Math.sin(time * 0.2 + c.bob) * 0.15;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const ox = c.x * width, oy = c.y * height + Math.sin(time * 0.35 + c.bob) * 6;
    const pts = CORNERS.map(([x, y, z]) => {
      const rx = x * cy + z * sy, rz = -x * sy + z * cy;
      const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
      const f = 1 / (1 + rz2 * 0.12);
      return [ox + rx * c.size * f, oy + ry * c.size * f];
    });
    ctx.strokeStyle = rgba(INK, c.alpha);
    ctx.beginPath();
    for (const [a, b] of EDGES) {
      ctx.moveTo(pts[a][0], pts[a][1]);
      ctx.lineTo(pts[b][0], pts[b][1]);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

/* The cubes drift while started; stopped, they hold their resting frame */
export function createCubes(canvas) {
  let frame = 0;
  let running = false;
  let now = 0;
  const stage = sized(canvas, (ctx, w, h) => drawCubes(ctx, running ? now : 0, w, h));
  const tick = (t) => {
    now = t;
    stage.draw();
    frame = requestAnimationFrame(tick);
  };
  return {
    start() {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
      stage.draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      stage.destroy();
    },
  };
}

/* ───── face scan ───── */

const BLUE = [30, 110, 145], MIST = [127, 175, 201], CORAL = [252, 98, 80];
const T = { gather: 1500, frame: 500, scanFrom: 1450, scan: 2000, check: 3500 };
const TOP = 1.07, BOTTOM = -1.12;
const BUCKETS = 12;

let points = null;
let loading = null;

function loadHead() {
  if (loading) return loading;
  loading = fetch("/assets/expats/head-scan.bin")
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    .then((buffer) => {
      const raw = new Int16Array(buffer), random = seeded(7), list = [];
      for (let i = 0; i < raw.length; i += 6) {
        const y = raw[i + 1] / 20000;
        const u = random() * Math.PI * 2, v = Math.acos(2 * random() - 1), spread = 0.35 + random() * 0.7;
        list.push({
          x: raw[i] / 20000, y, z: raw[i + 2] / 20000,
          nx: raw[i + 3] / 32767, ny: raw[i + 4] / 32767, nz: raw[i + 5] / 32767,
          ox: Math.sin(v) * Math.cos(u) * spread, oy: Math.cos(v) * spread * 0.7, oz: Math.sin(v) * Math.sin(u) * spread,
          delay: random() * 900 + (1 - (y - BOTTOM) / (TOP - BOTTOM)) * 250,
          fade: clamp01((y - BOTTOM) / 0.42),
        });
      }
      points = list;
    })
    .catch(() => {
      loading = null;
    });
  return loading;
}

const blue = [], coral = [];
for (let i = 0; i < BUCKETS; i++) {
  blue.push([]);
  coral.push([]);
}
const light = (() => {
  const l = Math.hypot(0.7, 0.45, 0.75);
  return [0.7 / l, 0.45 / l, 0.75 / l];
})();

function drawHead(ctx, { cx, cy, scale, now, live, amount, scan }) {
  const turn = 0.62 + (live ? Math.sin((now / 1000) * 0.55) * 0.14 : 0), pitch = 0.06;
  const cyaw = Math.cos(turn), syaw = Math.sin(turn), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const scanning = scan > 0 && scan < 1;
  const scanY = TOP + 0.05 - scan * (TOP - BOTTOM + 0.1), band = 0.16;
  const base = scale * 0.0088;
  for (let i = 0; i < BUCKETS; i++) {
    blue[i].length = 0;
    coral[i].length = 0;
  }
  for (const p of points ?? []) {
    const g = amount(p);
    if (g <= 0) continue;
    // scan band: points lift slightly along their normal and turn coral
    const inBand = scanning ? clamp01(1 - Math.abs(p.y - scanY) / band) : 0;
    const lift = inBand * 0.035, loose = 1 - g;
    const mx = p.x + p.ox * loose + p.nx * lift, my = p.y + p.oy * loose + p.ny * lift, mz = p.z + p.oz * loose + p.nz * lift;
    const rx = mx * cyaw + mz * syaw, rz0 = -mx * syaw + mz * cyaw;
    const ry = my * cp - rz0 * sp, rz = my * sp + rz0 * cp;
    const nx = p.nx * cyaw + p.nz * syaw, nz0 = -p.nx * syaw + p.nz * cyaw;
    const ny = p.ny * cp - nz0 * sp, nz = p.ny * sp + nz0 * cp;
    if (nz < -0.1 && inBand === 0) continue;
    const lit = Math.max(0, nx * light[0] + ny * light[1] + nz * light[2]);
    const visible = clamp01((nz + 0.1) / 0.45);
    const scanned = scan >= 1 || (scanning && p.y > scanY) ? 1 : scanning ? 0.7 : 0.85;
    let alpha = visible * (0.18 + 0.82 * lit) * p.fade * g * scanned;
    if (inBand) alpha = Math.max(alpha, (0.35 + 0.65 * inBand) * p.fade * clamp01(visible + 0.3));
    if (alpha < 0.03) continue;
    const f = 1 / (1 - rz * 0.1);
    const sx = cx + (rx - 0.1) * scale * f, sy = cy - (ry - 0.1) * scale * f;
    const radius = base * (0.55 + 0.75 * lit + inBand * 0.8) * f;
    const bucket = Math.min(BUCKETS - 1, Math.round(alpha * (BUCKETS - 1)));
    (inBand > 0.25 ? coral : blue)[bucket].push(sx, sy, radius);
  }
  for (const [list, color] of [[blue, null], [coral, CORAL]] ) {
    for (let b = 1; b < BUCKETS; b++) {
      const items = list[b];
      if (!items.length) continue;
      const a = b / (BUCKETS - 1);
      ctx.fillStyle = color ? rgba(color, a) : rgba(mix(MIST, BLUE, Math.min(1, a * 1.25)), Math.min(1, a * 1.1));
      ctx.beginPath();
      for (let i = 0; i < items.length; i += 3) {
        ctx.moveTo(items[i] + items[i + 2], items[i + 1]);
        ctx.arc(items[i], items[i + 1], items[i + 2], 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }
}

function corner(ctx, x, y, sx, sy, len, r) {
  ctx.moveTo(x, y + sy * len);
  ctx.lineTo(x, y + sy * r);
  ctx.quadraticCurveTo(x, y, x + sx * r, y);
  ctx.lineTo(x + sx * len, y);
}

/* Corner brackets around the head; `done` 0…1 turns them coral */
function drawBrackets(ctx, { cx, cy, scale, alpha, done }) {
  if (alpha <= 0) return;
  const w = scale * 1.75 * (1.08 - 0.08 * alpha), h = scale * 2.1 * (1.08 - 0.08 * alpha);
  const fx = cx + scale * 0.06 - w / 2, fy = cy - scale * 0.02 - h / 2, len = Math.min(28, w * 0.12), r = 8;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.strokeStyle = rgba(mix(INK, CORAL, done), 0.85 * alpha);
  ctx.beginPath();
  corner(ctx, fx, fy, 1, 1, len, r);
  corner(ctx, fx + w, fy, -1, 1, len, r);
  corner(ctx, fx, fy + h, 1, -1, len, r);
  corner(ctx, fx + w, fy + h, -1, -1, len, r);
  ctx.stroke();
}

/* The check draws itself over the face; `t` is the time since it started */
function drawFaceCheck(ctx, { cx, cy, scale, t }) {
  const cp2 = progress(t, 0, 450);
  if (cp2 <= 0) return;
  const size = scale * 0.34, x0 = cx - size * 0.35, y0 = cy - scale * 0.02;
  const pts = [[x0, y0], [x0 + size * 0.32, y0 + size * 0.3], [x0 + size, y0 - size * 0.38]];
  const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
  const drawn = easeOut(cp2) * (l1 + l2), pop = easeBack(progress(t, 0, 500));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);
  ctx.translate(-cx, -cy);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (drawn <= l1) ctx.lineTo(pts[0][0] + ((pts[1][0] - pts[0][0]) * drawn) / l1, pts[0][1] + ((pts[1][1] - pts[0][1]) * drawn) / l1);
  else {
    ctx.lineTo(pts[1][0], pts[1][1]);
    const f = (drawn - l1) / l2;
    ctx.lineTo(pts[1][0] + (pts[2][0] - pts[1][0]) * f, pts[1][1] + (pts[2][1] - pts[1][1]) * f);
  }
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = rgba(CORAL, 1);
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.restore();
}

/* play() runs the scan from the start: the dots gather, a coral band scans the head, a check confirms it;
   rest() shows the finished frame */
export function createFaceScan(canvas) {
  let frame = 0;
  let live = false;
  let start = 0;
  let now = 0;
  const scene = (ctx, { t, width, height }) => {
    const scale = Math.min(height * 0.29, width * 0.42);
    const cx = width / 2, cy = height * 0.45;
    drawHead(ctx, { cx, cy, scale, now, live, amount: (p) => easeOut(progress(t, p.delay, T.gather)), scan: progress(t, T.scanFrom, T.scan) });
    drawBrackets(ctx, { cx, cy, scale, alpha: easeOut(progress(t, T.frame, 600)), done: progress(t, T.check, 300) });
    drawFaceCheck(ctx, { cx, cy, scale, t: t - T.check });
  };
  const stage = sized(canvas, (ctx, width, height) => scene(ctx, { t: live ? now - start : Infinity, now, live, width, height }));
  const tick = (t) => {
    now = t;
    stage.draw();
    frame = requestAnimationFrame(tick);
  };
  loadHead().then(() => stage.draw());
  return {
    play() {
      live = true;
      start = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    },
    rest() {
      live = false;
      cancelAnimationFrame(frame);
      stage.draw();
    },
    destroy() {
      cancelAnimationFrame(frame);
      stage.destroy();
    },
  };
}
