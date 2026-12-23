"use client";

import { useEffect, useRef, useState } from "react";
import SectionTabs from "../../../components/SectionTabs";
import Button from "../../../components/Button";
import { PACKAGES } from "./data.mjs";
import x from "./Sections.module.css";
import p from "./Packages.module.css";

const PERIODS = [
  { id: "monthly", label: "თვიური", panel: "prices" },
  { id: "yearly", label: "წლიური", panel: "prices" },
];

const UNIT = { monthly: "/ თვე", yearly: "/ წელი" };

/* True once the block has been on screen: the price animation waits for it */
function useSeen(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return seen;
}

/* 4 · Expat Package & Credo Rcheuli, as Credo-website's expats "cut" coupons: two tickets with a
   perforated tear line; where there is a promo price the standard price is sliced in two, the halves
   fall away and the promo price rises in its place (once on scroll-in, again on a period change). */
export default function Packages() {
  const [period, setPeriod] = useState("monthly");
  const area = useRef(null);
  const seen = useSeen(area);

  return (
    <section
      ref={area}
      id="packages"
      className={`${x.section} ${p.cut}`}
      data-seen={seen || undefined}
      aria-labelledby="packages-title"
    >
      <div className={p.head}>
        <div>
          <h2 id="packages-title">Expat Package და კრედო რჩეული</h2>
          <p>შეადარე და აირჩიე შენი.</p>
        </div>
        <SectionTabs id="period" label="გადახდის პერიოდი" tabs={PERIODS} value={period} onChange={setPeriod} />
      </div>

      <div id="period-prices-panel" role="tabpanel" aria-labelledby={`period-${period}`} className={p.coupons}>
        {PACKAGES.map((pack, i) => {
          const price = pack[period];
          const hasPromo = price.promo !== undefined && price.promo < price.standard;
          const now = `${hasPromo ? price.promo : price.standard} ₾`;
          const was = `${price.standard} ₾`;
          return (
            <article key={pack.id} className={p.coupon} data-plan={pack.id} style={{ "--delay": `${i * 260}ms` } }>
              <div className={p.top}>
                <div className={p.couponHead}>
                  <div>
                    <h3>{pack.name}</h3>
                    <p>{pack.tagline}</p>
                  </div>
                  {hasPromo && pack.promoNote && period === "monthly" && <span className={p.badge}>{pack.promoNote}</span>}
                </div>
                <div
                  className={p.stage}
                  key={period}
                  data-promo={hasPromo || undefined}
                  style={{ "--slash-w": `${was.length * 0.58}em` } }
                  aria-live="polite"
                >
                  <span className={p.srOnly}>
                    {now} {UNIT[period]}
                    {hasPromo && `, სტანდარტული ფასი ${was}`}
                  </span>
                  {hasPromo && (
                    <>
                      <span className={p.oldHalf} data-h="top" aria-hidden="true">{was}</span>
                      <span className={p.oldHalf} data-h="bottom" aria-hidden="true">{was}</span>
                      <i className={p.slash} aria-hidden="true" />
                    </>
                  )}
                  <span className={p.newPrice} aria-hidden="true">
                    <b>{now}</b>
                    <span>{UNIT[period]}</span>
                  </span>
                </div>
                {hasPromo && (
                  <p className={p.was}>
                    სტანდარტული ფასი <s>{was}</s> {UNIT[period]}
                  </p>
                )}
              </div>
              <div className={p.bottom}>
                <ul className={p.features}>
                  {pack.includes.map((item) => (
                    <li key={item}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
                <Button href={pack.href} variant={pack.featured ? "primary" : "secondary"} aria-label={pack.cta}>
                  {pack.cta}
                </Button>
              </div>
            </article>
          );
        })}
      </div>

    </section>
  );
}
