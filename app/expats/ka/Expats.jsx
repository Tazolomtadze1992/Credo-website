import Button from "../../../components/Button";
import MoreLink from "../../../components/MoreLink";
import { ARROW_BLUE, ARROW_CORAL, BLUE, CORAL, EXP, ICON_VIEWBOX, WORDMARK } from "./logo-parts.mjs";
import { Fragment } from "react";
import { HERO_CAMPAIGN, PACKAGES } from "./data.mjs";
import styles from "./Expats.module.css";

/* The exchange arrows of the EXP logo; the SVG box is centred on the carpet, so it turns in place */
function Arrows({ className }) {
  return (
    <svg className={className} viewBox={ICON_VIEWBOX} aria-hidden="true">
      <path fill={CORAL} d={ARROW_CORAL} />
      <path fill={BLUE} d={ARROW_BLUE} />
    </svg>
  );
}

/* "CREDO BANK exp" wordmark */
function Lockup() {
  return (
    <span className={styles.lockup} role="img" aria-label="Credo Bank Exp">
      <svg viewBox="540 476 1245 230" aria-hidden="true">
        {WORDMARK.map((shape, i) =>
          shape.tag === "polygon" ? (
            <polygon key={i} fill={BLUE} points={shape.v} />
          ) : (
            <path key={i} fill={BLUE} d={shape.v} />
          ),
        )}
        {EXP.map((d) => (
          <path key={d.slice(0, 24)} fill={CORAL} d={d} />
        ))}
      </svg>
    </span>
  );
}

/* Lens hero, ported from Credo-website's expats hero (variant D): the whole hero is a faint
   carpet and a lens framed by the logo's arrows shows it in colour. Here the lens stays put
   and only the arrows turn. Under the buttons, the offer ticket of Credo-website's expats hero
   (icon, deadline, one phrase with the price) that the CMS swaps. */
export function ExpatsHero() {
  return (
    <section className={styles.heroWrap} aria-labelledby="expats-title">
      <div className={styles.lensField} aria-hidden="true">
        <span className={styles.lensBase} />
        <span className={styles.lensWash} />
        <span className={styles.lensColor} />
        <span className={styles.lensRing}>
          <Arrows className={styles.fill} />
        </span>
      </div>
      <div className={styles.hero}>
        <div className={styles.copy}>
          <Lockup />
          <h1 id="expats-title" className={styles.title}>
            კრედო ექსპატებისთვის
          </h1>
          <p className={styles.lede}>
            სპეციალური პირობები და ექსპატ სერვისცენტრები საქართველოში მცხოვრები უცხოელებისთვის.
          </p>
          <div className={styles.actions}>
            <Button href="#products">
              პროდუქტები &amp; სერვისები
            </Button>
            <MoreLink plain href="#">ვიდეობანკი</MoreLink>
          </div>
          {/* the offer ticket, as on Credo-website's expats hero: a carpet badge, until when, both packages' prices */}
          <a className={styles.ticket} href={HERO_CAMPAIGN.href}>
            <span className={styles.ticketBadge}>{HERO_CAMPAIGN.badge}</span>
            <span className={styles.ticketText}>
              <b>{HERO_CAMPAIGN.deadline}</b>
              <span>
                {PACKAGES.map((pack, i) => (
                  <Fragment key={pack.id}>
                    {i > 0 && " · "}
                    {pack.name} {pack.monthly.promo ?? pack.monthly.standard} ₾/თვე{" "}
                    {pack.monthly.promo !== undefined && <s>{pack.monthly.standard}</s>}
                  </Fragment>
                ))}
              </span>
            </span>
            <svg className={styles.ticketArrow} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
