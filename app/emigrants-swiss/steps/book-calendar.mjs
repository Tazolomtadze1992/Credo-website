import { COLORS, FLAGS, FONT, createCanvasStage, easeBack, easeInOut, easeOut, lerp, loadImage, progress, roundRect, seeded } from './canvas-stage.mjs';

/* Step 1 · C — a week grid that builds itself out of dots, the same way the
   card does in step 3. The hours are the customer's own (Athens, as an example).
   A coral ring hops across free slots, settles on Thursday 12:00, and that slot
   lifts out as the booking card with the same moment in Tbilisi. */

const WEEK = ['ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ'];
const MONTHS = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];
export const HOURS = ['10:00', '12:00', '14:00', '16:00'];
export const PICK = { row: 1, col: 3 };
const HOPS = [{ row: 2, col: 2, at: 850 }, { row: 3, col: 4, at: 1150 }, { row: PICK.row, col: PICK.col, at: 1450 }];
const T = { slots: .6, gather: 500, labels: 200, busy: 600, fill: 1650, lift: 1800, liftFor: 550, content: 2100 };

/* Next week, so the date is never in the past, and how far Tbilisi is ahead of Athens then (one hour in summer, two in winter). */
let week = null;
export function nextWeek() {
  if (week) return week;
  const monday = new Date(); monday.setHours(12, 0, 0, 0); monday.setDate(monday.getDate() + 8 - (monday.getDay() || 7));
  const days = WEEK.map((name, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return { name, date: d.getDate(), month: d.getMonth(), at: d }; });
  const pick = days[PICK.col], hour = zone => +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: zone }).format(pick.at);
  const ahead = (hour('Asia/Tbilisi') - hour('Europe/Athens') + 24) % 24;
  return week = { days, date: `ხუთშაბათი, ${pick.date} ${MONTHS[pick.month]}`, here: HOURS[PICK.row], there: `${parseInt(HOURS[PICK.row], 10) + ahead}:00` };
}
const busy = (row, col) => (row + col) % 3 === 0 && !(row === PICK.row && col === PICK.col);

const LABEL = '#5c6a74'; // readable on the gray container

const rand = seeded(5);
const SLOTS = [];
for (let row = 0; row < HOURS.length; row++) for (let col = 0; col < WEEK.length; col++) {
  SLOTS.push({ row, col, busy: busy(row, col), delay: col * 90 + row * 70 + rand() * 160, seed: Array.from({ length: 64 }, () => [rand() - .5, rand() - .5]) });
}

function layout(width, height) {
  const gridW = Math.min(width * .82, height * 1.07), labelW = 44, gap = Math.max(5, Math.min(8, gridW * .018));
  const slotW = (gridW - labelW - gap * 4) / 5, slotH = Math.min(slotW * .62, height * .088), headH = 30;
  const gridH = headH + slotH * 4 + gap * 3;
  const x0 = (width - gridW) / 2 + labelW, y0 = height * .44 - gridH / 2 + headH;
  const rect = (row, col) => ({ x: x0 + col * (slotW + gap), y: y0 + row * (slotH + gap), w: slotW, h: slotH });
  return { gridW, labelW, slotW, slotH, gap, x0, y0, rect };
}

/* points spaced evenly along a rounded slot outline */
function outline(r, radius, spacing) {
  const pts = [], straightW = r.w - radius * 2, straightH = r.h - radius * 2;
  const total = 2 * (straightW + straightH) + Math.PI * 2 * radius;
  const n = Math.max(8, Math.round(total / spacing));
  for (let i = 0; i < n; i++) {
    let d = i / n * total;
    const segs = [
      [straightW, s => [r.x + radius + s, r.y]],
      [Math.PI * radius / 2, s => { const a = -Math.PI / 2 + s / radius; return [r.x + r.w - radius + Math.cos(a) * radius, r.y + radius + Math.sin(a) * radius]; }],
      [straightH, s => [r.x + r.w, r.y + radius + s]],
      [Math.PI * radius / 2, s => { const a = s / radius; return [r.x + r.w - radius + Math.cos(a) * radius, r.y + r.h - radius + Math.sin(a) * radius]; }],
      [straightW, s => [r.x + r.w - radius - s, r.y + r.h]],
      [Math.PI * radius / 2, s => { const a = Math.PI / 2 + s / radius; return [r.x + radius + Math.cos(a) * radius, r.y + r.h - radius + Math.sin(a) * radius]; }],
      [straightH, s => [r.x, r.y + r.h - radius - s]],
      [Math.PI * radius / 2, s => { const a = Math.PI + s / radius; return [r.x + radius + Math.cos(a) * radius, r.y + radius + Math.sin(a) * radius]; }],
    ];
    for (const [len, at] of segs) { if (d <= len) { pts.push(at(d)); break; } d -= len; }
  }
  return pts;
}

/* The week grid; `fade` takes it away once the booking has left it. */
export function drawWeek(ctx, { t, width, height, fade = 1 }) {
  if (fade <= 0) return;
  const { days } = nextWeek(), L = layout(width, height);
  const lift = easeInOut(progress(t, T.lift, T.liftFor));
  const dim = (1 - lift * .6) * fade;

  // labels
  const labels = easeOut(progress(t, T.labels, 600)) * dim;
  ctx.globalAlpha = labels; ctx.textBaseline = 'middle';
  ctx.font = `500 ${L.slotW < 40 ? 9 : 11}px ${FONT}`; ctx.fillStyle = LABEL; ctx.textAlign = 'center';
  days.forEach(({ name, date }, col) => {
    const r = L.rect(0, col);
    ctx.fillStyle = col === PICK.col && t >= T.fill ? COLORS.blue : LABEL;
    ctx.fillText(`${name} ${date}`, r.x + r.w / 2, r.y - 16);
  });
  ctx.fillStyle = LABEL; ctx.textAlign = 'right'; ctx.font = `500 11px system-ui, -apple-system, sans-serif`;
  const flag = loadImage(FLAGS.gr), head = L.rect(0, 0); // whose hours these are
  if (flag.complete && flag.naturalWidth) ctx.drawImage(flag, head.x - 26, head.y - 21.5, 16, 11);
  HOURS.forEach((hour, row) => { const r = L.rect(row, 0); ctx.fillText(hour, r.x - 10, r.y + r.h / 2); });
  ctx.globalAlpha = 1;

  // slots gather out of loose dots
  const radius = Math.min(9, L.slotH * .25);
  for (const slot of SLOTS) {
    const r = L.rect(slot.row, slot.col), g = easeOut(progress(t, slot.delay * T.slots, T.gather));
    if (g <= 0) continue;
    const pts = outline(r, radius, 5.5);
    ctx.fillStyle = '#6f9fb9'; ctx.globalAlpha = g * .85 * dim;
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const [ox, oy] = slot.seed[i % slot.seed.length], spread = (1 - g) * 70;
      const px = x + ox * spread, py = y + oy * spread;
      ctx.moveTo(px + 1.25, py); ctx.arc(px, py, 1.25, 0, Math.PI * 2);
    });
    ctx.fill();
    if (slot.busy) {
      const b = easeOut(progress(t, T.busy + slot.delay * .4, 350));
      if (b > 0) {
        ctx.save(); roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, radius - 2); ctx.clip();
        ctx.globalAlpha = b * .55 * dim; ctx.fillStyle = COLORS.soft; ctx.beginPath();
        for (let y = r.y; y < r.y + r.h; y += 4.5) for (let x = r.x; x < r.x + r.w; x += 4.5) {
          if (Math.round((x - r.x + y - r.y) / 4.5) % 3 === 0) { ctx.moveTo(x + .9, y); ctx.arc(x, y, .9, 0, Math.PI * 2); }
        }
        ctx.fill(); ctx.restore();
      }
    }
  }
  ctx.globalAlpha = 1;

  // the coral ring hops across free slots
  const hopIn = easeOut(progress(t, HOPS[0].at, 250));
  if (hopIn > 0 && lift < 1) {
    let from = HOPS[0], to = HOPS[0], move = 1;
    for (let i = 1; i < HOPS.length; i++) if (t >= HOPS[i].at - 260) { from = HOPS[i - 1]; to = HOPS[i]; move = easeInOut(progress(t, HOPS[i].at - 260, 260)); }
    const a = L.rect(from.row, from.col), b = L.rect(to.row, to.col);
    const x = lerp(a.x, b.x, move), y = lerp(a.y, b.y, move);
    ctx.globalAlpha = hopIn * (1 - lift) * fade; ctx.strokeStyle = COLORS.coral; ctx.lineWidth = 2;
    roundRect(ctx, x - 3, y - 3, L.slotW + 6, L.slotH + 6, radius + 3); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

/* Where the booking card ends up. */
export function bookingRect(width, height) {
  const w = Math.min(310, Math.max(width - 36, Math.min(width - 8, 290))), h = 118; // both times fit at 320 too
  return { x: (width - w) / 2, y: height * .44 - h / 2, w, h, r: 18, pad: w < 290 ? 14 : 20 };
}

/* The booking's words on a card with its top left at (x, y). `title`, `rest` and `there` (the Tbilisi time) are 0…1. */
export function drawBooking(ctx, { x, y, w, pad }, { title = 1, rest = 1, there = rest }) {
  const { date, here, there: tbilisi } = nextWeek();
  const line = (alpha, draw) => { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(0, (1 - alpha) * 6); draw(); ctx.restore(); };
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  line(title, () => { ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = `500 12px ${FONT}`; ctx.fillText('ვიდეოზარი ბანკირთან', x + pad, y + 24); });
  line(rest, () => {
    ctx.fillStyle = '#fff'; ctx.font = `600 16px ${FONT}`; ctx.fillText(date, x + pad, y + 46);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + pad, y + 66, w - pad * 2, 1);
  });
  // flag · city · time; the Tbilisi one is right-aligned to the card's edge
  const place = (flag, city, time, edge, alignRight) => {
    ctx.font = `500 12px ${FONT}`; const cityW = ctx.measureText(city).width;
    ctx.font = `600 15px system-ui, -apple-system, sans-serif`; const timeW = ctx.measureText(time).width;
    const left = alignRight ? edge - (22 + cityW + 7 + timeW) : edge, image = loadImage(flag);
    if (image.complete && image.naturalWidth) ctx.drawImage(image, left, y + 84, 16, 11);
    ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = `500 12px ${FONT}`; ctx.fillText(city, left + 22, y + 90);
    ctx.fillStyle = '#fff'; ctx.font = `600 15px system-ui, -apple-system, sans-serif`; ctx.fillText(time, left + 22 + cityW + 7, y + 90);
  };
  line(rest, () => place(FLAGS.gr, 'ათენი', here, x + pad, false));
  line(there, () => place(FLAGS.ge, 'თბილისი', tbilisi, x + w - pad, true));
}

/* The picked slot fills, then lifts out as the booking card. */
export function drawPick(ctx, { t, width, height }) {
  const fill = easeOut(progress(t, T.fill, 200));
  if (fill <= 0) return;
  const L = layout(width, height), s = L.rect(PICK.row, PICK.col), target = bookingRect(width, height);
  const lift = easeInOut(progress(t, T.lift, T.liftFor)), pop = easeBack(progress(t, T.lift, T.liftFor));
  const x = lerp(s.x, target.x, lift), y = lerp(s.y, target.y, lift), w = lerp(s.w, target.w, lift), h = lerp(s.h, target.h, lift);
  ctx.save();
  ctx.save();
  ctx.shadowColor = `rgba(18,62,84,${.32 * lift})`; ctx.shadowBlur = 40 * lift; ctx.shadowOffsetY = 18 * lift;
  ctx.globalAlpha = fill; ctx.fillStyle = COLORS.blue;
  const k = lift > 0 ? 1 + (pop - lift) * .06 : 1;
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k);
  roundRect(ctx, -w / 2, -h / 2, w, h, lerp(Math.min(9, L.slotH * .25), target.r, lift)); ctx.fill();
  ctx.restore();
  // the words arrive while the card is still growing, so it is never an empty box
  roundRect(ctx, x, y, w, h, 12); ctx.clip();
  const at = wait => easeOut(progress(t, T.content + wait, 350));
  drawBooking(ctx, target, { title: at(0), rest: at(60), there: at(350) });
  ctx.restore();
}

export function createCalendarScene(canvas) {
  return createCanvasStage(canvas, (ctx, frame) => { drawWeek(ctx, frame); drawPick(ctx, frame); });
}
