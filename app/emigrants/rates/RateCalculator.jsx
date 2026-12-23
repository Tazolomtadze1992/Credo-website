'use client';

import { useId, useState } from 'react';
import Button from '../../../components/Button';
import Field, { FieldBox } from '../../../components/Field';
import { Swap } from '../../../components/icons';
import { CalcAnswer } from '../../../components/LoanAnswer';
import { RadioSwitch } from '../../../components/Switch';
import Window from '../../../components/Window';
import { Answer, Ask, Lines } from './calculator';
import { calcCurrencies, convert, currencies, money, rate } from './rates-data.mjs';
import c from './calculator.module.css';

const bySymbol = Object.fromEntries(calcCurrencies.map(x => [x.code, x.symbol]));
const byCode = Object.fromEntries(currencies.map(x => [x.code, x]));

const CURRENCIES = calcCurrencies.map(x => ({ id: x.code, label: `${x.symbol} ${x.code}` }));
const Currency = ({ label, value, onChange }) => <div role="radiogroup" aria-label={label}><RadioSwitch wide name={useId()} options={CURRENCIES} value={value} onChange={onChange} /></div>;

function rateLine(from, to, en) {
  if (from === 'GEL') return `1 ${to} = ${rate(byCode[to].mobile.sell, en)} ₾`;
  if (to === 'GEL') return `1 ${from} = ${rate(byCode[from].mobile.buy, en)} ₾`;
  return `1 ${from} = ${rate(convert(1, from, to), en)} ${to}`;
}

// Georgian by default; /expats-en passes English labels and `en`: its numbers, and the one big answer its other tabs have.
const LABELS = { amount: 'გადასაცვლელი თანხა', fromGroup: 'გადასაცვლელი ვალუტა', swap: 'ვალუტების გაცვლა', receive: 'მიიღებ', toGroup: 'მისაღები ვალუტა', rate: 'კურსი Mycredo-ში', branch: 'ფილიალში მიიღებდი', gain: 'სხვაობა', cta: 'გადაცვალე Mycredo-ში', href: '#mycredo' };

// The converter itself: in the window below, and inline on /expats. `cta`: its own button, where there is no window around it.
export function Converter({ cta = true, en, labels }) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('GEL');
  const [to, setTo] = useState('USD');
  const [turns, setTurns] = useState(0);
  const value = parseFloat(amount.replace(',', '.'));
  const mobile = convert(value, from, to, 'mobile');
  const branch = convert(value, from, to, 'branch');
  const gain = mobile - branch;

  // picking the currency already on the other side swaps the two
  const pickFrom = code => { if (code === to) setTo(from); setFrom(code); };
  const pickTo = code => { if (code === from) setFrom(to); setTo(code); };
  const swap = () => { setFrom(to); setTo(from); setTurns(t => t + 1); };

  return <div>
    <Ask>
      <Field label={t.amount}><FieldBox large after={bySymbol[from]}>
        <input id={`${id}-amount`} inputMode="decimal" autoComplete="off" value={amount} onChange={e => setAmount(e.target.value.replace(/[^\d.,]/g, ''))} />
      </FieldBox></Field>
      <Currency label={t.fromGroup} value={from} onChange={pickFrom} />
    </Ask>
    <button type="button" className={c.swap} onClick={swap} aria-label={t.swap} style={{ rotate: `${turns * 180}deg` }}><Swap /></button>
    {en && <Answer label={t.receive} value={money(mobile, en)} symbol={bySymbol[to]} gain={gain > 0.004 && `+${money(gain, en)} ${bySymbol[to]}`} htmlFor={`${id}-amount`} />}
    <div className={c.pair}><Currency label={t.toGroup} value={to} onChange={pickTo} /></div>
    {en ? <Lines rows={[[t.rate, rateLine(from, to, en)], [t.branch, <s key="branch">{money(branch, en)} {bySymbol[to]}</s>]]} />
      : <CalcAnswer className={c.facts} symbol={bySymbol[to]} rows={[[t.receive, money(mobile)], [t.rate, rateLine(from, to)], [t.branch, `${money(branch)} ${bySymbol[to]}`],
        [t.gain, Number.isFinite(gain) ? `+${money(Math.max(0, gain))} ${bySymbol[to]}` : '—', 'up']]} />}
    {cta && <Button className={c.cta} href={t.href}>{t.cta}</Button>}
  </div>;
}

export function CalculatorWindow({ open, onClose }) {
  return <Window open={open} onClose={onClose} title="ვალუტის კალკულატორი"
    foot={leave => <Button href={LABELS.href} onClick={e => { e.preventDefault(); leave(LABELS.href.slice(1)); }}>{LABELS.cta}</Button>}>
    <Converter cta={false} />
  </Window>;
}
