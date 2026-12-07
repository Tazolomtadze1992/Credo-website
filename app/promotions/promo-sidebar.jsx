'use client';

// The left filter rail (the first version of this page): grouped checkboxes and radios with counts.
// Each group folds behind its heading, and the whole rail can be hidden (the page then shows a ფილტრები button).
// Below 900px it folds into one bordered card above the results.
import { useState } from 'react';
import s from './promotions.module.css';

function Check({ on, small }) {
  return <span className={s.box} data-on={on || undefined} data-small={small || undefined} aria-hidden="true"><svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="m2.5 6.2 2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>;
}

const Chevron = ({ className, open }) => <svg className={className} data-open={open} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function PanelIcon() {
  return <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.75" y="3.75" width="14.5" height="12.5" rx="2.5" /><path d="M7.5 3.75v12.5" /></svg>;
}

export default function PromoSidebar({ groups, appliedCount, onPick, onClear, onHide }) {
  const [moreOpen, setMoreOpen] = useState({});
  const [closed, setClosed] = useState({});
  const [open, setOpen] = useState(false);
  return <aside className={s.filters} aria-label="ფილტრი" data-open={open}>
    <div className={s.filtersHead}>
      <h2>ფილტრი</h2>
      <button type="button" className={s.fold} aria-expanded={open} aria-controls="promo-filter-groups" onClick={() => setOpen(o => !o)}>
        <span className="site-sr-only">ფილტრი</span>{appliedCount > 0 && <span className={s.foldCount}>{appliedCount}</span>}
        <Chevron />
      </button>
      <button type="button" className={s.textButton} onClick={onClear}>გასუფთავება</button>
      <button type="button" className={s.hideRail} aria-label="ფილტრის დამალვა" title="ფილტრის დამალვა" onClick={onHide}><PanelIcon /></button>
    </div>
    <div id="promo-filter-groups" className={s.groups}>
      {groups.map(g => {
        const many = g.options.length > 6, more = !!moreOpen[g.id];
        const shown = many && !more ? g.options.slice(0, 6) : g.options;
        const isOpen = !closed[g.id];
        const chosen = g.options.filter(o => o.on && o.v !== 'all').map(o => o.label);
        return <div key={g.id} className={s.group} role="group" aria-labelledby={`promo-${g.id}`}>
          <h3 className={s.groupLabel}><button type="button" id={`promo-${g.id}`} className={s.groupToggle} aria-expanded={isOpen} aria-controls={`promo-${g.id}-options`} onClick={() => setClosed(c => ({ ...c, [g.id]: isOpen }))}>
            <span>{g.label}</span><Chevron className={s.groupChevron} open={isOpen} />
          </button></h3>
          {!isOpen && chosen.length > 0 && <p className={s.groupSummary}>{chosen.join(' · ')}</p>}
          <div id={`promo-${g.id}-options`} hidden={!isOpen}>
            <div className={s.options} role={g.kind === 'radio' ? 'radiogroup' : undefined} aria-label={g.kind === 'radio' ? g.label : undefined}>
              {shown.map(o => g.kind === 'check'
                ? <div key={o.v}>
                    <button type="button" className={s.option} aria-pressed={o.on} onClick={() => onPick(g, o.v)}><Check on={o.on} /><span className={s.optionLabel}>{o.label}</span><span className={s.count}>{o.count}</span></button>
                    {o.kids?.length > 0 && <div className={s.kids}>
                      {o.kids.map(k => <button key={k.v} type="button" className={s.option} data-kid aria-pressed={k.on} onClick={() => onPick({ id: g.kidsId ?? 'product', kind: 'check' }, k.v)}><Check on={k.on} small /><span className={s.optionLabel}>{k.label}</span><span className={s.count}>{k.count}</span></button>)}
                    </div>}
                  </div>
                : <button key={o.v} type="button" role="radio" className={s.radio} aria-checked={o.on} disabled={o.off} style={o.color ? { '--tone': o.color } : undefined} onClick={() => onPick(g, o.v)}>
                    <span className={s.dot} aria-hidden="true" /><span className={s.optionLabel}>{o.label}</span><span className={s.count}>{o.count}</span>
                  </button>)}
            </div>
            {many && <button type="button" className={s.textButton} data-more onClick={() => setMoreOpen(m => ({ ...m, [g.id]: !more }))}>{more ? 'ნაკლების ჩვენება' : `ყველა (+${g.options.length - 6})`}</button>}
          </div>
        </div>;
      })}
    </div>
  </aside>;
}
