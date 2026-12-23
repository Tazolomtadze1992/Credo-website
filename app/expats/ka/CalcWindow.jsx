"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import LoanAnswer, { CalcAnswer } from "../../../components/LoanAnswer";
import { RadioSwitch } from "../../../components/Switch";
import { money, percent } from "./ProductCalculator";
import Button from "../../../components/Button";
import w from "./CalcWindow.module.css";

/* The loan and deposit calculator in a window, after Credo-website's /emigrants (components/Window.jsx and
   app/emigrants/sections/Calculators.jsx): centred on a large screen, a sheet from the bottom on a phone. The title and
   the cross on top, an amount, a currency and a term to pick, the answer and its facts in rows, and one
   button at the foot. Built on the browser's own <dialog>: it keeps the focus inside, closes on Esc, and gives it back. */

const SYMBOL = { GEL: "₾", USD: "$", EUR: "€", GBP: "£" };
const DEPOSIT_TERMS = [3, 6, 12, 24, 36];

/* Four loan terms in whole years, spread over the loan's range (60 months → 1 · 3 · 4 · 5 წელი) */
function loanTerms({ termMin, termMax }) {
  const years = [1, 2, 3, 4].map((k) => Math.max(termMin, Math.round((termMax * k) / 4 / 12) * 12));
  return [...new Set(years)].filter((m) => m >= termMin && m <= termMax);
}

export const termLabel = (months) => (months % 12 === 0 ? `${months / 12} წელი` : `${months} თვე`);

/* Whole money, grouped while typing (60 000). The caret stays after the digit it was on. */
export function Amount({ label, symbol, value, onChange }) {
  const input = useRef(null);
  const caret = useRef(null);
  useLayoutEffect(() => {
    if (caret.current == null || !input.current) return;
    const text = input.current.value;
    let at = 0;
    for (let left = caret.current; left > 0 && at < text.length; at++) if (/\d/.test(text[at])) left--;
    input.current.setSelectionRange(at, at);
    caret.current = null;
  });
  return (
    <label className={w.field}>
      <span className={w.label}>{label}</span>
      <span className={w.box}>
        <input
          ref={input}
          inputMode="numeric"
          autoComplete="off"
          value={value ? money(value) : ""}
          placeholder="0"
          onChange={(e) => {
            const { value: text, selectionStart } = e.target;
            caret.current = text.slice(0, selectionStart ?? text.length).replace(/\D/g, "").length;
            onChange(Number(text.replace(/[.,]\d{1,2}$/, "").replace(/\D/g, "").slice(0, 8)));
          }}
        />
        <span aria-hidden="true">{symbol}</span>
      </span>
    </label>
  );
}

/* One of a few answers: our switch for forms */
export function Pick({ label, options, value, onChange }) {
  const name = useId();
  return (
    <div className={w.field}>
      <span className={w.label} id={`${name}-label`}>
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={`${name}-label`}>
        <RadioSwitch wide name={name} options={options} value={value} onChange={onChange} />
      </div>
    </div>
  );
}

const currencyOptions = (codes) => codes.map((c) => ({ id: c, label: `${SYMBOL[c] ?? ""} ${c}`.trim() }));

function Loan({ product }) {
  const terms = loanTerms(product);
  const [amount, setAmount] = useState(Math.round((product.min + product.max) / 4 / 1000) * 1000 || product.min);
  const [currency, setCurrency] = useState(product.currencies[0]);
  const [months, setMonths] = useState(terms[Math.min(1, terms.length - 1)]);
  const symbol = SYMBOL[currency] ?? currency;
  const monthly = product.nominal / 12;
  const payment = amount ? (amount * monthly) / (1 - (1 + monthly) ** -months) : 0;
  return (
    <>
      <div className={w.ask}>
        <Amount label="სესხის თანხა" symbol={symbol} value={amount} onChange={setAmount} />
        {product.currencies.length > 1 && <Pick label="ვალუტა" options={currencyOptions(product.currencies)} value={currency} onChange={setCurrency} />}
        <Pick label="ვადა" options={terms.map((m) => ({ id: m, label: termLabel(m) }))} value={months} onChange={setMonths} />
      </div>
      <LoanAnswer className={w.facts} payment={money(payment, 2)} symbol={symbol} rate={percent(product.nominal)} effective={percent(product.effective)} />
    </>
  );
}

function Deposit({ product }) {
  const terms = DEPOSIT_TERMS.filter((m) => m >= product.termMin && m <= product.termMax);
  const [amount, setAmount] = useState(Math.max(product.min, 10000));
  const [currency, setCurrency] = useState(product.currencies[0]);
  const [months, setMonths] = useState(terms.includes(12) ? 12 : terms[0]);
  const symbol = SYMBOL[currency] ?? currency;
  const interest = (amount * product.rate * months) / 12;
  return (
    <>
      <div className={w.ask}>
        <Amount label="ანაბრის თანხა" symbol={symbol} value={amount} onChange={setAmount} />
        {product.currencies.length > 1 && <Pick label="ვალუტა" options={currencyOptions(product.currencies)} value={currency} onChange={setCurrency} />}
        <Pick label="ვადა" options={terms.map((m) => ({ id: m, label: termLabel(m) }))} value={months} onChange={setMonths} />
      </div>
      <CalcAnswer
        className={w.facts}
        symbol={symbol}
        rows={[
          ["სარგებელი", money(interest, 2)],
          ["საორიენტაციო განაკვეთი", percent(product.rate)],
          ["საშუალოდ თვეში", `${money(interest / months, 2)} ${symbol}`],
          ["ვადის ბოლოს მიიღებ", `${money(amount + interest, 2)} ${symbol}`],
        ]}
      />
    </>
  );
}

const ACTION = { loan: "შეავსე განაცხადი", deposit: "გახსენი ანაბარი" };

/* `target` opens the window for that product; `at` starts each opening fresh */
export default function CalcWindow({ target, onClose }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (target && !el.open) el.showModal();
    if (!target && el.open) el.close();
  }, [target]);

  return (
    <dialog
      ref={dialog}
      className={w.window}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        // a click on the dim backdrop, outside the window's box, closes it
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.currentTarget.close();
        }
      }}
    >
      {target && (
        <>
          <div className={w.scroll}>
            <div className={w.head}>
              <h2 id={titleId} className={w.title}>
                {target.product.title}
              </h2>
              <button type="button" className={w.close} aria-label="დახურვა" onClick={() => dialog.current?.close()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            {target.kind === "loan" ? <Loan key={target.at} product={target.product} /> : <Deposit key={target.at} product={target.product} />}
          </div>
          <div className={w.foot}>
            <Button href="#banker" onClick={() => dialog.current?.close()}>{ACTION[target.kind]}</Button>
          </div>
        </>
      )}
    </dialog>
  );
}
