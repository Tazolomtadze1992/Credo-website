'use client';

// The bank's service centres: a list and a live map, after the first map on /expats. A press on a name opens it and takes the map there;
// a press on a pin opens its name. Opening one never closes another, so the name you press stays under the mouse.
import { useEffect, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import Button from '../../components/Button';
import { useNewPhone } from '../../components/phone-version/use-phone-version';
import Field from '../../components/Field';
import Select from '../../components/Select';
import { HOURS, REGIONS, branches, directions } from './branches-data.mjs';
import { useBranchMap } from './use-branch-map';
import { openText, useTbilisi } from './open-now';
import s from './branches.module.css';

const FEW = 3; // so many on a phone at first, in its new version

function Branch({ b, city, open, onPress, now }) {
  const { rows } = HOURS[b.hours], state = open && now && openText(b.hours, now);
  const under = [city && b.city !== b.name && b.city, b.street].filter(Boolean).join(', ') || b.city;
  return <li className={s.item} data-branch={b.id} data-open={open || undefined}>
    <button type="button" aria-expanded={open} onClick={onPress}><b>{b.name}</b><span>{under}</span><i aria-hidden="true" /></button>
    <div className={s.body} inert={!open}><div><div className={s.in}>
      <dl>{rows.map(([days, hours]) => <div key={days}><dt>{days}</dt><dd>{hours}</dd></div>)}</dl>
      <p data-now={state?.open || undefined}>{state?.text}</p>
      <Button variant="secondary" href={directions(b)} target="_blank" rel="noreferrer">გზის ჩვენება</Button>
    </div></div></div>
  </li>;
}

export default function Branches() {
  const [region, setRegion] = useState('all');
  const [open, setOpen] = useState([]); // the last one is on the map
  const list = useRef(null), box = useRef(null), later = useRef(0), now = useTbilisi();
  const shown = region === 'all' ? branches : branches.filter(b => b.region === region);
  const active = open.at(-1) ?? null;
  // The new phone version: the list has no scroll of its own. A few names, and the page grows for the rest; what you press on the map comes first
  const phone = useNewPhone(), [all, setAll] = useState(false), [first, setFirst] = useState(null);
  const names = !phone ? shown : [...shown.filter(b => b.id === first), ...shown.filter(b => b.id !== first)].slice(0, all ? undefined : FEW);

  // A pin of another region can't be pressed: the map shows only the picked region's
  function fromMap(id) {
    if (phone) { setFirst(id); return setOpen([id]); }
    setOpen(ids => [...ids.filter(x => x !== id), id]);
    reveal(id, true);
  }
  function press(id) {
    if (open.includes(id)) return setOpen(ids => ids.filter(x => x !== id));
    setOpen(ids => [...ids, id]);
    if (!phone) reveal(id);
  }
  // Once it is open: to the top of the list after a press on the map, otherwise only as far as its last line needs
  function reveal(id, top) {
    clearTimeout(later.current);
    later.current = setTimeout(() => {
      const box = list.current, row = box?.querySelector(`[data-branch="${id}"]`);
      if (!row) return;
      const over = row.offsetTop + row.offsetHeight - box.scrollTop - box.clientHeight;
      if (top || over > 0) box.scrollTo({ top: top ? row.offsetTop : Math.min(row.offsetTop, box.scrollTop + over), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }, 320);
  }
  useBranchMap(box, { shown, active, onPick: fromMap });
  useEffect(() => { list.current.scrollTop = 0; }, [region]);
  useEffect(() => () => clearTimeout(later.current), []);

  return <div className={s.frame}>
    <div className={s.side}>
      <Field label="რეგიონი" className={s.region}><Select value={region} options={REGIONS} onChange={next => { setRegion(next); setOpen([]); setFirst(null); setAll(false); }} /></Field>
      <ul ref={list} className={s.list}>{names.map(b => <Branch key={b.id} b={b} city={region === 'all'} open={open.includes(b.id)} now={now} onPress={() => press(b.id)} />)}</ul>
      {phone && !all && shown.length > FEW && <Button variant="secondary" className={s.more} onClick={() => setAll(true)}>ყველა ფილიალი ({shown.length})</Button>}
    </div>
    <div className={s.map}><div ref={box} className={s.canvas} role="region" aria-label="სერვისცენტრების რუკა" /></div>
  </div>;
}
