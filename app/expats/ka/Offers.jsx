import MoreLink from "../../../components/MoreLink";
import Image from "next/image";

import DaysLeft from "./DaysLeft";
import x from "./Sections.module.css";
import c from "./Offers.module.css";

/* "E-Motions" never breaks at its hyphen */
const whole = (title) => title.replace(/(\w)-(?=\S)/g, "$1-\u2060");

function Clock() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.75 7.75V7H11.25V7.75H12.75ZM12 12H11.25V12.3107L11.4697 12.5303L12 12ZM14.2197 15.2803C14.5126 15.5732 14.9874 15.5732 15.2803 15.2803C15.5732 14.9874 15.5732 14.5126 15.2803 14.2197L14.2197 15.2803ZM20.5 12C20.5 16.6944 16.6944 20.5 12 20.5V22C17.5228 22 22 17.5228 22 12H20.5ZM12 20.5C7.30558 20.5 3.5 16.6944 3.5 12H2C2 17.5228 6.47715 22 12 22V20.5ZM3.5 12C3.5 7.30558 7.30558 3.5 12 3.5V2C6.47715 2 2 6.47715 2 12H3.5ZM12 3.5C16.6944 3.5 20.5 7.30558 20.5 12H22C22 6.47715 17.5228 2 12 2V3.5ZM11.25 7.75V12H12.75V7.75H11.25ZM11.4697 12.5303L14.2197 15.2803L15.2803 14.2197L12.5303 11.4697L11.4697 12.5303Z" />
    </svg>
  );
}

/* 5 · Offers, in Credo-website's offer cards (components/Cards.jsx, as on its /emigrants): open on white, a round
   4:3 photo, the title, a clock with the days left under it (red in the last three), a gray plate behind on hover.
   The whole card is the link. */
export default function Offers({ offers, id, allHref }) {
  return (
    <section id={id} className={x.section} aria-labelledby={`${id}-title`}>
      <div className={`${x.head} ${c.head}`}>
        <h2 id={`${id}-title`} className={x.title}>
          შეთავაზებები
        </h2>
        <MoreLink href={allHref}>სრულად</MoreLink>
      </div>
      <div className={c.box}>
        <ul className={c.list} data-even={offers.length % 4 === 0 || undefined}>
          {offers.map((offer) => {
            return (
              <li key={offer.title}>
                <a className={c.card} href={offer.href}>
                  <span className={c.photo}>
                    <Image src={offer.image} alt="" fill sizes="(max-width: 560px) 288px, (max-width: 1100px) 50vw, 290px" />
                  </span>
                  <span className={c.text}>
                    <h3 className={c.title}>{whole(offer.title)}</h3>
                    <span className={c.lines}>
                      <DaysLeft end={offer.end} className={c.until} icon={<Clock />} />
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
