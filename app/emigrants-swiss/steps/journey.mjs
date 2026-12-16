import { bookingRect, drawBooking, drawPick, drawWeek } from './book-calendar.mjs';
import { GRID, PEACH } from './card-assembly.mjs';
import { COLORS, FONT, createCanvasStage, easeBack, easeInOut, easeOut, lerp, progress, roundRect, seeded } from './canvas-stage.mjs';
import { drawBrackets, drawFaceCheck, drawHead, loadHead } from './face-scan.mjs';

/* All three steps as one object that never leaves the screen:
   1  a free slot lifts out of the week as the booking card
   2  the booking card grows into the call, and the face on it is checked
   3  the call turns into the bank card; the dots of the face become its letters
   Every step starts from where the one before it ended. */

const CALL = { words: 260, grow: 60, growFor: 620, head: 120, gather: 900, delay: .6, frame: 750, scanFrom: 1500, scan: 1400, check: 2950 };
const CARD = { leave: 350, turn: 250, turnFor: 750, red: 420, redFor: 700, letters: 500, spread: 750, flight: 650, marks: 1950, sheen: 2100 };
const BACK = 450; // the red card steps aside before the week builds again

const rand = seeded(11);
const letters = GRID.flatMap((row, r) => row.map((cell, c) => ({ ...cell, r, c, from: [rand() - .5, rand() - .5], wait: rand() })));

const middle = height => height * .455;
function callRect(width, height) {
  const h = height * .655, w = Math.min(width - 36, Math.max(h * 1.586, 280));
  return { x: (width - w) / 2, y: middle(height) - h / 2, w, h, r: 18, pad: 20 };
}
function cardRect(width, height) {
  const w = Math.min(width * .72, height * .56 * 1.586), h = w / 1.586;
  return { x: (width - w) / 2, y: middle(height) - h / 2, w, h, r: w * .045, pad: 20 };
}
const between = (a, b, p) => Object.fromEntries(Object.keys(a).map(key => [key, lerp(a[key], b[key], p)]));

function shape(ctx, b, fill, shadow) {
  ctx.save();
  ctx.shadowColor = shadow; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  ctx.fillStyle = fill; roundRect(ctx, b.x, b.y, b.w, b.h, b.r); ctx.fill();
  ctx.restore();
}
const BLUE_SHADOW = 'rgba(18,62,84,.3)', RED_SHADOW = 'rgba(122,36,24,.28)';

/* The line at the top of the call: who it is with, and how long it has run. */
function callTop(ctx, b, seconds, alpha) {
  drawBooking(ctx, b, { title: 1, rest: 0 });
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = '500 12px system-ui, -apple-system, sans-serif';
  ctx.fillText(`00:${String(seconds).padStart(2, '0')}`, b.x + b.w - b.pad, b.y + 24);
  ctx.restore();
}

const face = b => ({ cx: b.x + b.w / 2, cy: b.y + b.h * .56, scale: b.h * .335 });
const WHITE = { from: [150, 197, 218], to: [255, 255, 255] };

function red(ctx, b) {
  const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w * .35, b.y + b.h);
  g.addColorStop(0, '#e25a43'); g.addColorStop(.55, '#dc4838'); g.addColorStop(1, '#d43a2f');
  return g;
}

/* The letters, the mark and the light that passes over the finished card. */
function cardFace(ctx, b, t) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const start = face(b);
  for (const l of letters) {
    const p = progress(t, CARD.letters + l.wait * CARD.spread, CARD.flight);
    if (p <= 0) continue;
    const e = easeInOut(p), x = b.x + (.096 + l.c * .1155) * b.w, y = b.y + (.12 + l.r * .153) * b.h;
    const strong = `rgba(255,255,255,${Math.min(1, p * 3)})`;
    ctx.fillStyle = p < 1 ? strong : l.white ? '#fff' : `rgba(${PEACH},${lerp(1, .62, progress(t, CARD.letters + l.wait * CARD.spread + CARD.flight, 400))})`;
    ctx.font = `500 ${lerp(.02, .055, e) * b.w}px ${FONT}`;
    ctx.fillText(l.glyph, lerp(start.cx + l.from[0] * start.scale * 1.3, x, e), lerp(start.cy + l.from[1] * start.scale * 1.9, y, e));
  }
  const marks = easeBack(progress(t, CARD.marks, 480));
  if (marks > 0) {
    const r = b.w * .042;
    ctx.save();
    ctx.translate(b.x + b.w * .835, b.y + b.h * .8); ctx.scale(marks, marks);
    ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.beginPath(); ctx.arc(r * 1.2, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const sheen = progress(t, CARD.sheen, 900);
  if (sheen > 0 && sheen < 1) {
    const x = lerp(b.x - b.w * .5, b.x + b.w * 1.3, easeInOut(sheen)), g = ctx.createLinearGradient(x - b.w * .25, b.y, x + b.w * .25, b.y + b.h * .4);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(b.x, b.y, b.w, b.h);
  }
}

function book(ctx, f, again) {
  const out = again ? easeInOut(progress(f.t, 0, BACK)) : 1;
  if (out < 1) {
    const b = cardRect(f.width, f.height), cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = 1 - out * .06;
    ctx.save();
    ctx.globalAlpha = 1 - out; ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
    shape(ctx, b, red(ctx, b), RED_SHADOW); cardFace(ctx, b, Infinity);
    ctx.restore();
  }
  const frame = { ...f, t: again ? f.t - BACK * .6 : f.t };
  drawWeek(ctx, frame); drawPick(ctx, frame);
}

function call(ctx, { t, now, live, width, height }) {
  drawWeek(ctx, { t: Infinity, width, height, fade: 1 - easeOut(progress(t, 0, 350)) });
  const from = bookingRect(width, height), to = callRect(width, height);
  const b = between(from, to, easeInOut(progress(t, CALL.grow, CALL.growFor)));
  shape(ctx, b, COLORS.blue, BLUE_SHADOW);
  ctx.save();
  roundRect(ctx, b.x, b.y, b.w, b.h, b.r); ctx.clip();
  const words = 1 - easeOut(progress(t, 0, CALL.words));
  if (words > 0) { ctx.save(); ctx.globalAlpha = words; drawBooking(ctx, from, { title: 0, rest: 1 }); ctx.restore(); }
  callTop(ctx, b, live ? Math.floor(t / 1000) : 5, easeOut(progress(t, CALL.head, 400)));
  const at = face(to), growing = face(b); // the face grows with the window
  drawHead(ctx, { ...growing, ...WHITE, now, live, amount: p => easeOut(progress(t, CALL.head + p.delay * CALL.delay, CALL.gather)), scan: progress(t, CALL.scanFrom, CALL.scan) });
  drawBrackets(ctx, { ...at, scale: at.scale * .96, color: [255, 255, 255], alpha: easeOut(progress(t, CALL.frame, 500)), done: 0 });
  drawFaceCheck(ctx, { ...at, t: t - CALL.check });
  ctx.restore();
}

function open(ctx, { t, now, live, width, height }) {
  const from = callRect(width, height), b = between(from, cardRect(width, height), easeInOut(progress(t, CARD.turn, CARD.turnFor)));
  const turned = easeInOut(progress(t, CARD.red, CARD.redFor));
  shape(ctx, b, turned < 1 ? COLORS.blue : red(ctx, b), turned < .6 ? BLUE_SHADOW : RED_SHADOW);
  ctx.save();
  roundRect(ctx, b.x, b.y, b.w, b.h, b.r); ctx.clip();
  const at = face(b), gone = easeOut(progress(t, 0, CARD.leave));
  if (gone < 1) { ctx.save(); ctx.globalAlpha = 1 - gone; callTop(ctx, b, 5, 1); drawBrackets(ctx, { ...at, scale: at.scale * .96, color: [255, 255, 255] }); ctx.restore(); }
  // red opens from the face outwards
  if (turned > 0 && turned < 1) {
    const reach = turned * Math.hypot(b.w, b.h), glow = ctx.createRadialGradient(at.cx, at.cy, reach * .35, at.cx, at.cy, Math.max(1, reach));
    glow.addColorStop(0, '#dc4838'); glow.addColorStop(1, 'rgba(220,72,56,0)');
    ctx.fillStyle = glow; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.globalAlpha = progress(turned, .45, .55); ctx.fillStyle = red(ctx, b); ctx.fillRect(b.x, b.y, b.w, b.h); ctx.globalAlpha = 1;
  }
  const loose = progress(t, 150, 900);
  if (loose < 1) drawHead(ctx, { ...at, ...WHITE, now, live, scan: 1, amount: p => 1 - easeInOut(progress(loose, p.delay / 1150 * .35, .65)) });
  if (gone < 1) { ctx.save(); ctx.globalAlpha = 1 - gone; drawFaceCheck(ctx, { ...at, t: Infinity }); ctx.restore(); }
  cardFace(ctx, b, t);
  ctx.restore();
}

/* go(step, follows): `follows` when it comes right after the step before, so the first step can clear the card away.
   A step picked by hand fades in instead of cutting. */
export function createJourney(canvas) {
  let step = 0, follows = false;
  const stage = createCanvasStage(canvas, (ctx, frame) => {
    canvas.style.opacity = follows ? 1 : easeOut(progress(frame.t, 0, 300));
    [book, call, open][step](ctx, frame, follows);
  });
  loadHead().then(() => stage.refresh());
  return { ...stage, go(next, after) { step = next; follows = after; stage.play(); }, show(next) { step = next; stage.rest(); } };
}
