'use client';

//   <Field label="…"><Select name value onChange options={[[id, text]]} placeholder="…" /></Field>
//   options={[[id, text, note]]}: the note stands gray at the end of its row, as a country's phone code
//   before={id => <Flag id={id} />}: a picture before the words. Not loaded until the mouse or the focus is on the field.
// A select whose list is the page's own menu (Menu.jsx), not the system's.
// The field is still a real <select>: its name, "required", typing a letter and screen readers work as the browser does it,
// and the focus never leaves it. The menu only shows the same answers, for mouse and keyboard.
// On a touch screen the phone opens its own picker, which is made for a thumb.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Menu, { MenuRow } from './Menu';
import s from './Select.module.css';

const GAP = 6, TALL = 350; // eight rows and a half: the topics fit whole, and a longer list shows there is more

export default function Select({ value, options, onChange, placeholder, before, ...rest }) {
  const [open, setOpen] = useState(false);
  const [keys, setKeys] = useState(false); // opened or closed from the keyboard: no motion
  const [place, setPlace] = useState({ style: { minWidth: 0, maxWidth: 0 } }); // until it opens it takes no room, so its words can't widen the page
  const field = useRef(null), menu = useRef(null), touch = useRef(false);
  const [near, setNear] = useState(false);
  const at = options.findIndex(([v]) => v === value);

  function show(byKeys) {
    const el = field.current, box = el.getBoundingClientRect(), need = Math.min(TALL, options.length * 40 + 12);
    const under = window.innerHeight - box.bottom - GAP - 12, over = box.top - GAP - 12;
    const up = under < need && over > under;
    setPlace({ up, style: { left: el.offsetLeft, minWidth: el.offsetWidth, maxWidth: `calc(100vw - ${Math.round(box.left) + 12}px)`, maxHeight: Math.max(132, Math.min(TALL, up ? over : under)),
      ...(up ? { top: 'auto', bottom: el.offsetParent.clientHeight - el.offsetTop + GAP } : { top: el.offsetTop + el.offsetHeight + GAP }) } });
    setKeys(byKeys);
    setOpen(true);
  }
  const close = byKeys => { setKeys(byKeys); setOpen(false); };

  // The picked row is in view: in the middle when the menu opens, then only as far as the arrows need
  const was = useRef(false);
  useLayoutEffect(() => {
    const row = open && menu.current.children[at];
    if (row) {
      const box = menu.current, top = row.offsetTop, end = top + row.offsetHeight;
      if (!was.current) box.scrollTop = top - (box.clientHeight - row.offsetHeight) / 2;
      else if (top - 6 < box.scrollTop) box.scrollTop = top - 6;
      else if (end + 6 > box.scrollTop + box.clientHeight) box.scrollTop = end + 6 - box.clientHeight;
    } else if (open && !was.current) menu.current.scrollTop = 0;
    was.current = open;
  }, [open, at]);
  useEffect(() => {
    if (!open) return;
    const shut = () => setOpen(false);
    window.addEventListener('resize', shut);
    return () => window.removeEventListener('resize', shut);
  }, [open]);

  function onKeyDown(e) {
    if (e.metaKey || e.ctrlKey) return;
    const step = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: options.length - 1 }[e.key];
    if (!open) {
      if (![' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      show(true);
    } else if (step !== undefined) {
      e.preventDefault();
      onChange(options[Math.max(0, Math.min(options.length - 1, step))][0]);
    } else if (['Enter', ' ', 'Escape'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    }
  }

  return <>
    <select ref={field} value={value} data-menu={open || undefined} onChange={e => onChange(e.target.value)} {...rest}
      onPointerDown={e => { touch.current = e.pointerType === 'touch'; }}
      onMouseDown={e => { if (touch.current || e.button !== 0) return; e.preventDefault(); field.current.focus({ preventScroll: true }); if (open) close(false); else show(false); }}
      onKeyDown={onKeyDown} onBlur={() => setOpen(false)} onPointerEnter={before && (() => setNear(true))} onFocus={before && (() => setNear(true))}>
      {placeholder && <option value="" disabled>{placeholder}</option>}
      {options.map(([v, text, note]) => <option key={v} value={v}>{note ? `${text} ${note}` : text}</option>)}
    </select>
    {/* inside the field's label: without preventDefault a click here would also press the label */}
    <Menu ref={menu} className={s.menu} style={place.style} aria-hidden="true" open={open} up={place.up} keys={keys}
      onMouseDown={e => e.preventDefault()} onClick={e => e.preventDefault()}>
      {options.map(([v, text, note], i) => <MenuRow key={v} on={i === at} note={note} before={near && before?.(v)} onClick={() => { onChange(v); close(false); }}>{text}</MenuRow>)}
    </Menu>
  </>;
}
