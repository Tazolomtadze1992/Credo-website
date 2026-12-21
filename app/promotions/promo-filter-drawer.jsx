'use client';

// The და-ყა-ვი filter drawer (app/prototypes/dayavi/shop-filter-drawer) for offers: same motion and draft → apply flow,
// with the header, titles and short lists of this page's phone sheet (promo-filter-sheet).
// Groups arrive as data: { id, label, kind: 'check' | 'radio', options: [{ v, label, icon?, kids? }] }.
// A checked option with kids (a category's products) opens them underneath, like the rail; group.kidsId names their key (default product).
// With `sorts`, დალაგება comes first and applies with the filters, as in the phone sheet.
import { useId, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FilterIcon } from '../prototypes/dayavi/shop-filter-drawer';
import styles from '../prototypes/dayavi/shop-filter-drawer.module.css';
import { CloseIcon } from './close-icon';
import FoldList from './fold-list';
import d from './promo-filter-drawer.module.css';

const EASE = [.32, .72, 0, 1];
const panelMotion = {
  hidden: ({ reduced, instant }) => ({ transform: reduced || instant ? 'translateX(0px)' : 'translateX(calc(100% + 16px))', opacity: reduced || instant ? 0 : 1 }),
  visible: ({ instant }) => ({ transform: 'translateX(0px)', opacity: 1, transition: { duration: instant ? 0 : .28, ease: EASE } }),
  exit: ({ reduced, instant }) => ({ transform: reduced || instant ? 'translateX(0px)' : 'translateX(calc(100% + 16px))', opacity: reduced || instant ? 0 : 1, transition: { duration: instant ? 0 : .2, ease: EASE } }),
};
const overlayMotion = {
  hidden: { opacity: 0 },
  visible: ({ instant }) => ({ opacity: 1, transition: { duration: instant ? 0 : .2, ease: 'easeOut' } }),
  exit: ({ instant }) => ({ opacity: 0, transition: { duration: instant ? 0 : .18, ease: 'easeOut' } }),
};

function Row({ type, name, option, checked, onChange, renderIcon }) {
  return <label className={`${styles.option} ${d.row}`}>
    <input type={type} name={name} checked={checked} onChange={onChange} />
    <span className={styles.check} style={type === 'radio' ? { borderRadius: '50%' } : undefined} aria-hidden="true"><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="m2.5 6 2.3 2.3 4.7-4.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
    {option.icon && <span className={styles.optionIcon} aria-hidden="true">{renderIcon(option.icon)}</span>}
    <span>{option.label}</span>
  </label>;
}

const isOn = (value, v) => (Array.isArray(value) ? value.includes(v) : value === v);
const chosenCount = (group, value) => (Array.isArray(value) ? value.length : value === 'all' ? 0 : 1);

// A group's options; a checked one with kids opens them underneath.
function Options({ group, value, draft, name, onPick, renderIcon }) {
  const kidsId = group.kidsId ?? 'product';
  const kidOn = k => draft[kidsId].includes(k.v);
  return <FoldList items={group.options} picked={o => isOn(value, o.v)} className={d.more}>{o => <div key={o.v}>
    <Row type={group.kind === 'radio' ? 'radio' : 'checkbox'} name={name} option={o} checked={isOn(value, o.v)} onChange={() => onPick(group, o.v)} renderIcon={renderIcon} />
    {o.kids?.length > 1 && isOn(value, o.v) && <div role="group" aria-label={o.label} className={d.kids}>
      <FoldList items={o.kids} picked={kidOn} className={d.more}>{k => <Row key={k.v} type="checkbox" option={k} checked={kidOn(k)} onChange={() => onPick({ id: kidsId, kind: 'check' }, k.v)} renderIcon={renderIcon} />}</FoldList>
    </div>}
  </div>}</FoldList>;
}

function Section({ group, value, draft, onPick, expanded, onExpand, renderIcon }) {
  const contentId = useId();
  const chosen = group.options.filter(o => o.v !== 'all' && isOn(value, o.v));
  const n = chosenCount(group, value);
  return <section className={styles.group}>
    <h3><button type="button" className={`${styles.groupTrigger} ${d.trigger}`} aria-expanded={expanded} aria-controls={contentId} onClick={onExpand}>
      <span>{group.label}{n > 0 && <span className={styles.groupCount}>{n}</span>}</span>
      <svg className={styles.chevron} data-expanded={expanded} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button></h3>
    {!expanded && chosen.length > 0 && <p className={styles.selectionSummary}>{chosen.map(o => o.label).join(' · ')}</p>}
    <div id={contentId} hidden={!expanded} className={`${styles.groupContent} ${d.content}`}>
      <div role={group.kind === 'radio' ? 'radiogroup' : 'group'} aria-label={group.label} className={styles.optionList}>
        <Options group={group} value={value} draft={draft} name={contentId} onPick={onPick} renderIcon={renderIcon} />
      </div>
    </div>
  </section>;
}

// applied/draft are the page's filter object; groups[0] is shown open-ended (no accordion), like the drawer's სტატუსი.
export default function PromoFilterDrawer({ applied, groups, count, countFor, onApply, pick, renderIcon, extraReset = {}, applyLabel = 'შეთავაზებების ჩვენება', sort, sorts, onSort }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(applied);
  const [draftSort, setDraftSort] = useState(sort);
  const defaultSort = sorts?.[0][0];
  const [expanded, setExpanded] = useState(groups[1]?.id ?? '');
  const [instant, setInstant] = useState(false);
  const openRef = useRef(false);
  const reduced = useReducedMotion();
  const motionSettings = { reduced, instant };
  const [first, ...rest] = groups;
  const dirty = groups.some(g => String(draft[g.id]) !== String(g.reset)) || Object.keys(extraReset).some(k => String(draft[k]) !== String(extraReset[k])) || (sorts && draftSort !== defaultSort);
  const reset = () => { setDraft(x => ({ ...x, ...Object.fromEntries(groups.map(g => [g.id, g.reset])), ...extraReset })); if (sorts) setDraftSort(defaultSort); };

  function changeOpen(value) {
    openRef.current = value;
    if (value) { setDraft(applied); setDraftSort(sort); }
    setOpen(value);
  }
  function apply(event) {
    setInstant(event.detail === 0);
    onApply(draft);
    if (sorts) onSort(draftSort);
    changeOpen(false);
  }
  const onPick = (group, v) => setDraft(d => pick(d, group, v));

  return <Dialog.Root open={open} onOpenChange={changeOpen}>
    <Dialog.Trigger asChild><button type="button" className={styles.trigger} onClick={event => setInstant(event.detail === 0)}>
      <FilterIcon /><span>ფილტრები</span>{count > 0 && <span className={styles.triggerCount} aria-label={`${count} არჩეული`}>{count}</span>}
    </button></Dialog.Trigger>
    <AnimatePresence custom={motionSettings}>
      {open && <Dialog.Portal forceMount key="promo-filters">
        <Dialog.Overlay forceMount asChild><motion.div className={styles.overlay} custom={motionSettings} variants={overlayMotion} initial="hidden" animate="visible" exit="exit" /></Dialog.Overlay>
        <Dialog.Content forceMount asChild aria-describedby={undefined}
          onKeyDown={event => event.stopPropagation()}
          onEscapeKeyDown={() => setInstant(true)}
          onPointerDownOutside={() => setInstant(false)}
          onCloseAutoFocus={event => { if (openRef.current) event.preventDefault(); }}>
          <motion.div className={styles.drawer} custom={motionSettings} variants={panelMotion} initial="hidden" animate="visible" exit="exit">
            <header className={`${styles.header} ${d.header}`}>
              <Dialog.Title className={`${styles.title} ${d.title}`}>ფილტრები</Dialog.Title>
              {dirty && <button type="button" className={d.reset} onClick={reset}>გასუფთავება</button>}
              <Dialog.Close asChild><button type="button" className={`${styles.close} ${d.close}`} aria-label="ფილტრების დახურვა" onClick={event => setInstant(event.detail === 0)}><CloseIcon /></button></Dialog.Close>
            </header>
            <div className={styles.scrollArea}>
              {sorts && <fieldset className={`${styles.statusGroup} ${d.status}`}>
                <legend>დალაგება</legend>
                <div className={styles.optionList}>{sorts.map(([v, label]) => <Row key={v} type="radio" name="sort" option={{ label }} checked={draftSort === v} onChange={() => setDraftSort(v)} />)}</div>
              </fieldset>}
              {first && <fieldset className={`${styles.statusGroup} ${d.status}`}>
                <legend>{first.label}</legend>
                <div className={styles.optionList}><Options group={first} value={draft[first.id]} draft={draft} name={first.id} onPick={onPick} renderIcon={renderIcon} /></div>
              </fieldset>}
              {rest.map(g => <Section key={g.id} group={g} value={draft[g.id]} draft={draft} expanded={expanded === g.id} onExpand={() => setExpanded(e => (e === g.id ? '' : g.id))} onPick={onPick} renderIcon={renderIcon} />)}
            </div>
            <footer className={`${styles.footer} ${d.footer}`}>
              <button type="button" className={`action ${styles.apply}`} onClick={apply}>{applyLabel} <span aria-live="polite" aria-atomic="true">({countFor(draft)})</span></button>
            </footer>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>}
    </AnimatePresence>
  </Dialog.Root>;
}
