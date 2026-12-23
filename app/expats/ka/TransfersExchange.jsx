"use client";

import MoreLink from "../../../components/MoreLink";
import { useId, useState } from "react";
import { EXCHANGE_RATES, RATES_UPDATED_AT, convert, } from "./shared/exchange-rates.mjs";
import { TRANSFERS } from "./data.mjs";
import x from "./Sections.module.css";

const money = (value) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value).replace(/,/g, " ");

// "11.12, 10:00" in Tbilisi time, built by hand so server and browser render the same text
const updatedAt = (() => {
  const [date, time] = RATES_UPDATED_AT.split("T");
  const [, month, day] = date.split("-");
  return `${day}.${month}, ${time.slice(0, 5)}`;
})();

/* 10 · Two plain cards: transfers abroad on the left, today's rates and a converter on the right */
export default function TransfersExchange() {
  const ids = useId();
  const [code, setCode] = useState("USD");
  // true: I have the foreign currency and get lari; false: the other way round
  const [toGel, setToGel] = useState(true);
  const [input, setInput] = useState("1000");
  const amount = Number(input) || 0;
  const from = toGel ? code : "GEL";
  const to = toGel ? "GEL" : code;
  const result = convert(amount, from, to);

  const currencySelect = (
    <select
      className={x.convertSelect}
      aria-label="ვალუტა"
      value={code}
      onChange={(e) => setCode(e.target.value )}
    >
      {EXCHANGE_RATES.map((rate) => (
        <option key={rate.code} value={rate.code}>
          {rate.code}
        </option>
      ))}
    </select>
  );

  return (
    <section id="transfers" className={x.section} aria-labelledby="transfers-title">
      <h2 id="transfers-title" className={x.title}>
        გადარიცხვები და ვალუტა
      </h2>

      <div className={x.transfers}>
        <div className={x.plainCard}>
          <h3 className={x.plainTitle}>გადარიცხვა საზღვარგარეთ</h3>
          <ul className={x.transferList}>
            {TRANSFERS.map((row) => (
              <li key={row.name}>
                <span>
                  <strong>{row.name}</strong>
                  <span>
                    {row.currencies} · {row.time}
                  </span>
                </span>
                <span className={x.fee}>{row.fee}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={x.plainCard}>
          <div className={x.plainHead}>
            <h3 className={x.plainTitle}>ვალუტის კურსი</h3>
            <span className={x.updated}>
              Mycredo · <time dateTime={RATES_UPDATED_AT}>{updatedAt}</time>
            </span>
          </div>
          <table className={x.rates}>
            <thead>
              <tr>
                <td />
                <th scope="col">ყიდვა</th>
                <th scope="col">გაყიდვა</th>
              </tr>
            </thead>
            <tbody>
              {EXCHANGE_RATES.map((rate) => (
                <tr key={rate.code}>
                  <th scope="row">
                    <img src={rate.flag} width={24} height={24} alt="" />
                    {rate.code}
                  </th>
                  <td>{rate.mycredo.buy.toFixed(3)}</td>
                  <td>{rate.mycredo.sell.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className={x.converter}>
            <label className={x.convertLabel} htmlFor={`${ids}-amount`}>
              გადაცვალე
            </label>
            <div className={x.convertRow}>
              <div className={x.convertField}>
                <input
                  id={`${ids}-amount`}
                  className={x.convertInput}
                  inputMode="decimal"
                  value={input}
                  onChange={(e) => setInput(e.target.value.replace(/[^\d.]/g, "").slice(0, 9))}
                />
                {toGel ? currencySelect : <span className={x.convertFixed}>GEL</span>}
              </div>
              <button
                type="button"
                className={x.swap}
                onClick={() => setToGel(!toGel)}
                aria-label="მიმართულების შეცვლა"
                title="მიმართულების შეცვლა"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5" />
                </svg>
              </button>
              <div className={x.convertField}>
                <output className={x.convertResult} htmlFor={`${ids}-amount`} aria-live="polite">
                  {money(result)}
                </output>
                {toGel ? <span className={x.convertFixed}>GEL</span> : currencySelect}
              </div>
            </div>
          </div>

          <MoreLink href="https://credobank.ge/currency">ყველა ვალუტა</MoreLink>
        </div>
      </div>
    </section>
  );
}
