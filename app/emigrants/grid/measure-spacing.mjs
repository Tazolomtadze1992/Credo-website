// Every distance inside an element, as boxes on the page: paddings, and the gaps between neighbours, above and beside each
// other. Whole pixels. SpacingPanel.jsx draws them.
const LEAST = 2;       // less is only rounding
const WIDEST = 100;    // a wider gap between two neighbours in a row is what is left over, not a distance
const CONTROL = 64;    // a button, a link or a field up to this height counts as one thing

const px = value => parseFloat(value) || 0;
// an icon, also when it stands in a small box of its own (the calendar and the bag on the shops' cards)
const isIcon = (el, rect) => el.matches('svg,img') || (rect.bottom - rect.top <= 24 && !el.textContent.trim() && !!el.querySelector('svg,img'));
const hasText = el => [...el.childNodes].some(node => node.nodeType === 3 && node.data.trim());

// What takes up room inside `el`: not what floats over it, and for a group with no box of its own, its children
function inside(el) {
  return [...el.children].flatMap(child => {
    const css = getComputedStyle(child);
    if (css.display === 'contents') return inside(child);
    if (css.display === 'none' || css.visibility === 'hidden' || css.position === 'absolute' || css.position === 'fixed') return [];
    const rect = child.getBoundingClientRect();
    return rect.width > 1 && rect.height > 1 ? [measure(child, css, rect)] : [];
  });
}

// Its box and its paddings. What a minus margin pulls out of its place (a gray plate wider than its words, a link taller than
// its row) is no distance, so it goes, with as much of the padding.
function measure(el, css, rect) {
  const pad = {}, box = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
  for (const side of ['Left', 'Top', 'Right', 'Bottom']) {
    const key = side.toLowerCase(), all = px(css[`padding${side}`]), out = Math.max(0, -px(css[`margin${side}`]));
    pad[key] = Math.max(0, all - out);
    box[key] += key === 'left' || key === 'top' ? out : -out;
  }
  // Nor is the room that the grid's lines run out into (data-line-ends has no other padding): it is part of the grid
  if ('lineEnds' in el.dataset) pad.top = pad.bottom = 0;
  return { el, css, rect: box, pad };
}

// Splits parts into groups that share no room along one side: rows (top, bottom) or columns (left, right)
function split(parts, from, to) {
  const groups = [];
  for (const part of [...parts].sort((a, b) => a.rect[from] - b.rect[from])) {
    const last = groups.at(-1);
    if (last && part.rect[from] < last[to] - 1) { last.parts.push(part); last[to] = Math.max(last[to], part.rect[to]); }
    else groups.push({ [from]: part.rect[from], [to]: part.rect[to], parts: [part] });
  }
  return groups;
}

export function measureSpacing(root) {
  const bands = [];
  // `clip`: what can be seen of the box it is in, for rows that scroll sideways
  function add(left, top, right, bottom, value, clip) {
    if (value < LEAST) return;
    const l = Math.max(left, clip.left), t = Math.max(top, clip.top), r = Math.min(right, clip.right), b = Math.min(bottom, clip.bottom);
    if (r - l < 1 || b - t < 1) return;
    bands.push({ left: Math.round(l + scrollX), top: Math.floor((t + scrollY) * 2) / 2, width: Math.round(r - l), height: Math.floor((b - t) * 2) / 2, value: Math.round(value) });
  }
  function walk({ el, css, rect, pad }, clip) {
    if (el !== root && (el.ariaHidden === 'true' || el.matches('svg,canvas,video,img,picture,input,textarea,select'))) return;
    if (el.matches('a,button,label,[role=tab]') && rect.bottom - rect.top <= CONTROL) return;
    const box = { left: rect.left + pad.left, top: rect.top + pad.top, right: rect.right - pad.right, bottom: rect.bottom - pad.bottom };
    add(rect.left, rect.top, rect.right, box.top, pad.top, clip);
    add(rect.left, box.bottom, rect.right, rect.bottom, pad.bottom, clip);
    add(rect.left, box.top, box.left, box.bottom, pad.left, clip);
    add(box.right, box.top, rect.right, box.bottom, pad.right, clip);
    if (css.overflowX !== 'visible') clip = { left: Math.max(clip.left, rect.left), top: Math.max(clip.top, rect.top), right: Math.min(clip.right, rect.right), bottom: Math.min(clip.bottom, rect.bottom) };

    // a list pulled up from below ends there for what is in it too
    if (px(css.marginBottom) < 0) clip = { ...clip, bottom: Math.min(clip.bottom, rect.bottom) };

    const parts = inside(el);
    // A line of text with a block in it: the letters' own boxes say nothing, the block's margins do
    if (hasText(el) || (!/flex|grid/.test(css.display) && parts.some(p => p.css.display === 'inline'))) {
      for (const { css: c, rect: r } of parts) if (c.display === 'block') {
        add(r.left, r.top - px(c.marginTop), r.right, r.top, px(c.marginTop), clip);
        add(r.left, r.bottom, r.right, r.bottom + px(c.marginBottom), px(c.marginBottom), clip);
      }
      return;
    }
    lay(parts, box, clip);
    // the first and the last one's own margin, when it holds the box open; an icon's only centres it on its words
    for (const { el: part, css: c, rect: r } of parts) {
      if (isIcon(part, r)) continue;
      const above = px(c.marginTop), below = px(c.marginBottom);
      if (above > 0 && Math.abs(r.top - box.top - above) < 1) add(box.left, box.top, box.right, r.top, above, clip);
      if (below > 0 && Math.abs(box.bottom - r.bottom - below) < 1) add(box.left, r.bottom, box.right, box.bottom, below, clip);
    }
    for (const part of parts) walk(part, clip);
  }
  // The gaps between rows, then between the columns of each row, then inside a column that has several parts
  function lay(parts, box, clip) {
    const rows = split(parts, 'top', 'bottom');
    rows.forEach((row, i) => {
      if (i) add(box.left, rows[i - 1].bottom, box.right, row.top, row.top - rows[i - 1].bottom, clip);
      const columns = split(row.parts, 'left', 'right');
      // a tall picture beside a title and its form ties them all together: without it they are rows again
      if (columns.length === 1 && row.parts.length > 1) {
        const tallest = row.parts.reduce((a, b) => b.rect.bottom - b.rect.top > a.rect.bottom - a.rect.top ? b : a);
        return lay(row.parts.filter(part => part !== tallest), box, clip);
      }
      const tall = columns.map(({ parts: list }) => [Math.min(...list.map(p => p.rect.top)), Math.max(...list.map(p => p.rect.bottom))]);
      columns.forEach((column, n) => {
        const before = columns[n - 1], gap = before && column.left - before.right;
        if (gap <= WIDEST) add(before.right, Math.max(tall[n - 1][0], tall[n][0]), column.left, Math.min(tall[n - 1][1], tall[n][1]), gap, clip);
        if (columns.length > 1 && column.parts.length > 1) lay(column.parts, column, clip);
      });
    });
  }
  if (root) { const rect = root.getBoundingClientRect(); walk(measure(root, getComputedStyle(root), rect), rect); }
  return bands;
}
