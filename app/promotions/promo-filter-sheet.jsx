'use client';

// Phones: the filters as a Vaul bottom sheet (vaul.emilkowal.ski) — drag it down or tap outside to close.
// Same props and draft → apply flow as the side drawer (promo-filter-drawer); options are chips, so every
// group is visible without accordions. A chosen option with kids (ოფლაინი → cities, a category → its
// sub-categories or products) opens them in a tinted row underneath. With `sorts`, დალაგება leads the sheet:
// on phones the order lives here instead of on the count row, and applies with the filters.
import { useRef, useState, useSyncExternalStore } from 'react';
import { Drawer } from 'vaul';
import { FilterIcon } from '../prototypes/dayavi/shop-filter-drawer';
import { CloseIcon } from './close-icon';
import d from '../prototypes/dayavi/shop-filter-drawer.module.css';
import s from './promo-filter-sheet.module.css';

// Same breakpoint as the page's phone layout (promotions.module.css).
const PHONE = '(max-width: 599px)';
const subscribe = onChange => { const mq = window.matchMedia(PHONE); mq.addEventListener('change', onChange); return () => mq.removeEventListener('change', onChange); };
// Server and first paint render the desktop version; phones switch right after hydration.
export const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => false);

// A long kids list (cities) shows this many first.
const FEW = 5;
const isOn = (value, v) => (Array.isArray(value) ? value.includes(v) : value === v);

function Chip({ option, on, radio, onClick, renderIcon }) {
  return <button type="button" className={s.chip} role={radio ? 'radio' : undefined} aria-checked={radio ? on : undefined} aria-pressed={radio ? undefined : on} onClick={onClick}>
    {option.icon ? renderIcon(option.icon) : null}{option.label}
  </button>;
}

export default function PromoFilterSheet({ applied, groups, count, countFor, onApply, pick, renderIcon, extraReset = {}, applyLabel = 'შეთავაზებების ჩვენება', sort, sorts, onSort }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const [more, setMore] = useState({});
  const [draft, setDraft] = useState(applied);
  const [draftSort, setDraftSort] = useState(sort);
  const defaultSort = sorts?.[0][0];
  const changeOpen = value => { if (value) { setDraft(applied); setDraftSort(sort); setMore({}); } setOpen(value); };
  const onPick = (group, v) => setDraft(x => pick(x, group, v));
  const dirty = groups.some(g => String(draft[g.id]) !== String(g.reset)) || Object.keys(extraReset).some(k => String(draft[k]) !== String(extraReset[k])) || (sorts && draftSort !== defaultSort);
  const reset = () => { setDraft(x => ({ ...x, ...Object.fromEntries(groups.map(g => [g.id, g.reset])), ...extraReset })); if (sorts) setDraftSort(defaultSort); };

  const apply = () => {
    onApply(draft);
    if (sorts) onSort(draftSort);
    // If the list was scrolled past its top, start the new results from the top (instantly: the sheet is still covering it).
    const bar = trigger.current?.closest('[data-view]');
    const top = bar?.previousElementSibling?.getBoundingClientRect().top;
    if (bar?.hasAttribute('data-stuck') && top < 0) window.scrollBy({ top, behavior: 'instant' });
    setOpen(false);
  };

  return <Drawer.Root open={open} onOpenChange={changeOpen}>
    <Drawer.Trigger asChild><button ref={trigger} type="button" className={d.trigger}>
      <FilterIcon /><span>ფილტრები</span>{count > 0 && <span className={d.triggerCount} aria-label={`${count} არჩეული`}>{count}</span>}
    </button></Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Overlay className={s.overlay} />
      <Drawer.Content className={s.sheet} aria-describedby={undefined}>
        <div className={s.handle} aria-hidden="true" />
        <header className={s.header}>
          <Drawer.Title className={s.title}>ფილტრები</Drawer.Title>
          {dirty && <button type="button" className={s.reset} onClick={reset}>გასუფთავება</button>}
          <Drawer.Close className={s.close} aria-label="ფილტრების დახურვა"><CloseIcon /></Drawer.Close>
        </header>
        <div className={s.body}>
          {sorts && <section className={s.group} aria-labelledby="sheet-sort">
            <h3 id="sheet-sort">დალაგება</h3>
            <div className={s.chips} role="radiogroup" aria-labelledby="sheet-sort">
              {sorts.map(([v, label]) => <Chip key={v} option={{ v, label }} on={draftSort === v} radio onClick={() => setDraftSort(v)} renderIcon={renderIcon} />)}
            </div>
          </section>}
          {groups.map(g => {
            const kidsKey = g.kidsId ?? 'product';
            return <section key={g.id} className={s.group} aria-labelledby={`sheet-${g.id}`}>
              <h3 id={`sheet-${g.id}`}>{g.label}</h3>
              <div className={s.chips} role={g.kind === 'radio' ? 'radiogroup' : 'group'} aria-labelledby={`sheet-${g.id}`}>
                {g.options.map(o => <Chip key={o.v} option={o} on={isOn(draft[g.id], o.v)} radio={g.kind === 'radio'} onClick={() => onPick(g, o.v)} renderIcon={renderIcon} />)}
              </div>
              {/* Kids stay mounted and ease open/closed (grid 0fr → 1fr), so the groups below slide instead of jumping. */}
              {g.options.filter(o => o.kids?.length > 1).map(o => {
                const shown = isOn(draft[g.id], o.v);
                return <div key={o.v} className={s.reveal} data-open={shown || undefined} inert={!shown}><div className={s.revealInner}>
                  <div className={s.kids} role="group" aria-label={o.label}>
                    <span className={s.kidsLabel}>{o.label}</span>
                    {/* Long lists (cities) show the first few plus anything picked; the rest opens in place on ყველა. */}
                    {(() => {
                      const kidChip = k => <Chip key={k.v} option={k} on={draft[kidsKey].includes(k.v)} onClick={() => onPick({ id: kidsKey, kind: 'check' }, k.v)} renderIcon={renderIcon} />;
                      const long = o.kids.length > FEW + 1;
                      const first = long ? o.kids.filter((k, i) => i < FEW || draft[kidsKey].includes(k.v)) : o.kids;
                      const rest = o.kids.filter(k => !first.includes(k));
                      const open = !!more[o.v];
                      return <>
                        <div className={s.chips}>
                          {first.map(kidChip)}
                          {long && !open && <button type="button" className={`${s.chip} ${s.more}`} aria-expanded="false" onClick={() => setMore(x => ({ ...x, [o.v]: true }))}>{kidsKey === 'city' ? 'ყველა ქალაქი' : 'ყველა'} ({o.kids.length})</button>}
                        </div>
                        {long && <div className={s.reveal} data-open={open || undefined} inert={!open}><div className={s.revealInner}>
                          <div className={`${s.chips} ${s.restChips}`}>{rest.map(kidChip)}</div>
                        </div></div>}
                      </>;
                    })()}
                  </div>
                </div></div>;
              })}
            </section>;
          })}
        </div>
        <footer className={s.footer}>
          <button type="button" className={`action ${d.apply}`} onClick={apply}>{applyLabel} <span className={s.count} aria-live="polite" aria-atomic="true">({countFor(draft)})</span></button>
        </footer>
      </Drawer.Content>
    </Drawer.Portal>
  </Drawer.Root>;
}
