"use client";

import Button from "../../../components/Button";
import MoreLink from "../../../components/MoreLink";
import { useEffect, useState } from "react";
import SectionTabs from "../../../components/SectionTabs";
import { ALL_DEPOSITS_HREF, ALL_LOANS_HREF, DEPOSITS, LOANS } from "./data.mjs";
import { money, percent } from "./ProductCalculator";
import CalcWindow, { } from "./CalcWindow";
import ProductColumn, { } from "./ProductColumn";
import x from "./Sections.module.css";
import l from "./LoansDeposits.module.css";

const COLUMNS = {
  loan: LOANS.map((loan) => ({
    ...loan,
    points: [
      `თანხა **${money(loan.min)} – ${money(loan.max)} ₾**`,
      `**${percent(loan.nominal)}**-დან წლიური განაკვეთი`,
      `ვადა **${loan.termMax} თვემდე**`,
      `ეფექტური განაკვეთი **${percent(loan.effective)}-დან**`,
    ],
    target: { kind: "loan", product: loan },
  })),
  deposit: DEPOSITS.map((deposit) => ({
    ...deposit,
    target: { kind: "deposit", product: deposit },
  })),
};

const TABS = [
  { id: "loan", label: "სესხები", all: "ყველა სესხი", allHref: ALL_LOANS_HREF },
  { id: "deposit", label: "ანაბრები", all: "ყველა ანაბარი", allHref: ALL_DEPOSITS_HREF },
];

/* 7 / 8 · Loans and deposits in one block, a switch between them. Both are three columns split by rules: a tile in the
   product's own colour, name, one line, a checklist and two actions. Both panels share one grid cell, so the page keeps its height when they change. */
export default function LoansDeposits() {
  const [kind, setKind] = useState("loan");
  const [open, setOpen] = useState(null);
  const picked = TABS.find((tab) => tab.id === kind);

  // links to #loans and #deposits open their own tab
  useEffect(() => {
    const read = () => {
      if (window.location.hash === "#loans") setKind("loan");
      if (window.location.hash === "#deposits") setKind("deposit");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  return (
    <section id="loans" className={x.section} aria-labelledby="loans-title">
      <div id="deposits" className={l.head}>
        <h2 id="loans-title" className={x.title}>
          სესხები და ანაბრები
        </h2>
        <div className={l.bar}>
          <SectionTabs id="lending" label="სესხები და ანაბრები" tabs={TABS} value={kind} onChange={setKind} />
          <MoreLink href={picked.allHref}>{picked.all}</MoreLink>
        </div>
      </div>

      <div className={l.panels}>
        {TABS.map((tab) => (
          <div
            key={tab.id}
            id={`lending-${tab.id}-panel`}
            className={l.panel}
            role="tabpanel"
            aria-labelledby={`lending-${tab.id}`}
            data-on={tab.id === kind || undefined}
          >
            {COLUMNS[tab.id].map((item) => (
              <ProductColumn key={item.id} item={item}>
                <Button variant="secondary" aria-haspopup="dialog" onClick={() => setOpen({ ...item.target, at: Date.now() })}>გამოთვალე</Button>
              </ProductColumn>
            ))}
          </div>
        ))}
      </div>

      <CalcWindow target={open} onClose={() => setOpen(null)} />
    </section>
  );
}
