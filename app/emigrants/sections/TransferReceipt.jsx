'use client';

// Review only: transfers as a receipt (?idea=receipt) and as a route (?idea=route, Fable's idea). Pick a country and type an
// amount; it shows what arrives at Mycredo's rate. Systems and rates are the prototype's placeholders, as in the cells and the
// rates tab.
import { useId, useState } from 'react';
import { convert, currencies, rate } from '../rates/rates-data.mjs';
import { ka } from './loans-data.mjs';
import i from './ideas.module.css';

const SYMBOL = { GEL: '₾', ...Object.fromEntries(currencies.map(c => [c.code, c.symbol])) };
const SHOWN = 5;
const NBSP = String.fromCharCode(160);

function useTransfer(countries, tab) {
  const [at, setAt] = useState(countries[0].id);
  const [typed, setTyped] = useState({ send: '500', receive: '1000' });
  const country = countries.find(c => c.id === at), code = country.currencies[0];
  const home = tab === 'send', from = home ? code : 'GEL', to = home ? 'GEL' : code;
  const one = home ? convert(1, code, 'GEL') : 1 / convert(1, 'GEL', code);
  return {
    at, setAt, country, home, sent: SYMBOL[from], got: `${ka(convert(Number(typed[tab]) || 0, from, to), 2)} ${SYMBOL[to]}`,
    course: `1 ${SYMBOL[code]} = ${rate(one).replace('.', ',')} ₾`,
    systems: country.systems.map(s => s.replaceAll(' ', NBSP)).join(', '),
    input: { inputMode: 'numeric', autoComplete: 'off', value: typed[tab], style: { width: `${Math.max(1, typed[tab].length)}ch` }, onChange: e => setTyped({ ...typed, [tab]: e.target.value.replace(/[^0-9]/g, '').slice(0, 6) }) },
  };
}
const focusInput = e => e.currentTarget.querySelector('input').focus();
const Flag = ({ id }) => <img src={`/assets/globe/flags/${id}.svg`} alt="" width="22" height="15" />;

export function TransferRoute({ countries, tab }) {
  const id = useId();
  const [all, setAll] = useState(false);
  const { at, setAt, country, home, sent, got, course, systems, input } = useTransfer(countries, tab);
  const abroad = { id: country.id, name: country.name }, georgia = { id: 'ge', name: 'საქართველო' };
  const [a, b] = home ? [abroad, georgia] : [georgia, abroad];
  const shown = all ? countries : countries.filter(c => c.top || c.id === at);
  return <div className={i.routeWrap}>
    <div className={i.route}>
      <div className={i.stop}>
        <p className={i.place}><Flag id={a.id} />{a.name}</p>
        <div className={i.amount} onClick={focusInput}><input id={id} aria-label={home ? 'აგზავნი' : 'გიგზავნიან'} {...input} /><i>{sent}</i></div>
      </div>
      {/* a new key starts the dot again: once for every picked country or direction */}
      <div className={i.way} aria-hidden="true"><span key={`${at}-${tab}`}><i /></span></div>
      <div className={i.stop}>
        <p className={i.place}><Flag id={b.id} />{b.name}</p>
        <output className={i.arrives} htmlFor={id}>{got}</output>
      </div>
    </div>
    <div className={i.routeFoot}>
      <ul className={`${i.list} ${i.chips}`}>
        {shown.map(c => <li key={c.id}><button type="button" className={i.chip} aria-pressed={c.id === at} onClick={() => setAt(c.id)}>{c.name}</button></li>)}
        <li><button type="button" className={i.chip} aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'ნაკლების ნახვა' : 'ყველა ქვეყანა'}</button></li>
      </ul>
      <p className={i.terms}><span>{systems}</span><span>{course}</span></p>
    </div>
  </div>;
}

export default function TransferReceipt({ countries, tab }) {
  const id = useId();
  const [all, setAll] = useState(false);
  const { at, setAt, home, sent, got, course, systems, input } = useTransfer(countries, tab);
  return <div className={i.send}>
    <div>
      <ul className={`${i.list} ${i.countries}`}>
        {(all ? countries : countries.slice(0, SHOWN)).map(c => <li key={c.id}>
          <button type="button" className={i.country} aria-pressed={c.id === at} onClick={() => setAt(c.id)}>
            <Flag id={c.id} /><b>{c.name}</b><span>{c.currencies.join(', ')}</span>
          </button>
        </li>)}
      </ul>
      <button type="button" className={i.rest} aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'ნაკლების ნახვა' : 'ყველა ქვეყანა'}</button>
    </div>
    <div className={`${i.ticket} ${i.receipt}`}>
      <div className={i.stub}>
        <label className={i.line} htmlFor={id}>{home ? 'აგზავნი' : 'გიგზავნიან'}</label>
        <div className={i.amount} onClick={focusInput}><input id={id} {...input} /><i>{sent}</i></div>
      </div>
      <div className={i.body}>
        <p className={i.line}>{home ? 'საქართველოში მიიღებენ' : 'მიიღებ'}</p>
        <output className={i.arrives} htmlFor={id}>{got}</output>
        <dl className={i.pair}>
          <div><dt>კურსი</dt><dd>{course}</dd></div>
          <div><dt>სისტემები</dt><dd>{systems}</dd></div>
        </dl>
      </div>
    </div>
  </div>;
}
