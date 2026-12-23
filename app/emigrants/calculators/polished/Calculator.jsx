'use client';

// The calculator with three tabs, in two designs (22 Dec 2026), after the homepage's (4) and the second design's (7):
//   Fine  every choice is in view as a switch, the answer's facts are rows, and a line parts the question from the answer
//   Big   three big gray fields with our own menus, and the answer's facts as big as what you type
// The three panels lie on one another, so the card is as tall as the tallest one and nothing under it moves. Each keeps what was typed.
import { useId, useState } from 'react';
import Button from '../../../../components/Button';
import Field from '../../../../components/Field';
import Select from '../../../../components/Select';
import { RadioSwitch } from '../../../../components/Switch';
import { Swap } from '../../../../components/icons';
import { Amount } from '../../sections/Calculators';
import TabFrame from '../../sections/TabFrame';
import Roll, { Fade } from './Roll';
import { SYMBOL, TABS, useCurrency, useDeposit, useLoan } from './use-calculator';
import s from './calculator.module.css';

const Menu = ({ label, options, value, onChange }) => <Field label={label}>
  <Select value={String(value)} options={options.filter(o => !o.off).map(o => [String(o.id), o.label])} onChange={v => onChange(options.find(o => String(o.id) === v).id)} />
</Field>;

function Choice({ label, options, value, onChange }) {
  const id = useId();
  return <Field as="div" role="radiogroup" labelId={id} aria-labelledby={id} label={label}>
    <RadioSwitch wide name={useId()} options={options} value={value} onChange={onChange} />
  </Field>;
}

const codes = list => list.map(c => ({ id: c, label: `${SYMBOL[c]} ${c}` }));
const symbols = list => list.map(c => ({ id: c, label: <><span aria-hidden="true">{SYMBOL[c]}</span><span className={s.said}>{c}</span></> }));

function Exchange({ calc, Pick }) {
  const [turns, setTurns] = useState(0);
  return <div className={s.pair}>
    <Pick label="რას ცვლი" options={codes(calc.currencies)} value={calc.from} onChange={calc.setFrom} />
    <button type="button" className={s.swap} aria-label="ვალუტების გაცვლა" onClick={() => { calc.swap(); setTurns(t => t + 1); }}><span style={{ rotate: `${turns * 180}deg` }}><Swap /></span></button>
    <Pick label="რას იღებ" options={codes(calc.currencies)} value={calc.to} onChange={calc.setTo} />
  </div>;
}

// `still`: the last change came from the keys, typed or picked. Then the answer changes at once; after a press it moves (Roll.jsx).
function Panel({ id, tab, on, use, big, loan }) {
  const calc = tab === 'loan' ? use(loan) : use(), [still, setStill] = useState(false), [left, setLeft] = useState(false);
  const Pick = big ? Menu : Choice, money = calc.currencies && !calc.from;
  return <div className={s.panel} id={`${id}-${tab}-panel`} role="tabpanel" aria-labelledby={`${id}-${tab}`} data-on={on || undefined} inert={!on}
    onKeyDownCapture={() => setStill(true)} onPointerDownCapture={() => setStill(false)}>
    <form className={s.ask} onSubmit={e => { e.preventDefault(); document.activeElement.blur(); }}>
      {calc.products && <Menu label={tab === 'loan' ? 'სესხი' : 'ანაბარი'} options={calc.products} value={calc.product} onChange={calc.setProduct} />}
      <div className={money ? s.money : undefined}>
        {/* too much is said at once, as more digits can't mend it; too little once you leave the field. It goes as soon as the amount fits */}
        <Amount label={calc.amountLabel} symbol={calc.symbol} value={calc.amount} onChange={calc.setAmount} error={calc.error} wrong={calc.over || (left && calc.wrong)} onBlur={() => setLeft(true)} enterKeyHint="done" />
        {money && (big ? <Menu label="ვალუტა" options={codes(calc.currencies)} value={calc.currency} onChange={calc.setCurrency} />
          : <Choice label="ვალუტა" options={symbols(calc.currencies)} value={calc.currency} onChange={calc.setCurrency} />)}
      </div>
      {calc.terms ? <Pick label="ვადა" options={calc.terms} value={calc.term} onChange={calc.setTerm} /> : <Exchange calc={calc} Pick={Pick} />}
    </form>
    <div className={s.result}>
      <p className={s.answer} data-off={calc.wrong || undefined} data-long={calc.answer.value.length > 12 || undefined}><span>{calc.answer.label}</span>
        <output aria-live="polite"><Roll value={calc.answer.value} symbol={calc.answer.symbol} still={still} /></output></p>
      <dl className={s.lines}>{calc.lines.map(([name, value, tone], i) => <div key={i}><dt><Fade text={name} still={still} /></dt><dd data-tone={tone}><Fade text={value} still={still} /></dd></div>)}</dl>
      <Button className={s.action} href={calc.action.href} target={calc.action.target} rel={calc.action.rel}>{calc.action.label}</Button>
    </div>
  </div>;
}

const USE = { loan: useLoan, deposit: useDeposit, currency: useCurrency };

// `loan`: the one it starts with. `tab` and `onTab`: for a page whose other parts open a tab (the homepage)
function Calculator({ big, id: given, loan, tab: asked, onTab }) {
  const made = useId(), id = given ?? made, [own, setOwn] = useState('loan'), tab = asked ?? own, setTab = onTab ?? setOwn;
  return <TabFrame tabs={TABS} value={tab} onChange={setTab} id={id} label="კალკულატორი" className={`${s.card} ${big ? s.big : s.fine}`}>
    {TABS.map(t => <Panel key={t.id} id={id} tab={t.id} on={t.id === tab} use={USE[t.id]} big={big} loan={loan} />)}
  </TabFrame>;
}

export const Fine = () => <Calculator />;
export const Big = props => <Calculator big {...props} />;
