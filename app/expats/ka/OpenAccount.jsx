"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ARROW_BLUE, ARROW_CORAL, BLUE, CORAL, EXP, EXP_VIEWBOX, ICON_VIEWBOX } from "./logo-parts.mjs";
import { VIDEO_CALL_HREF } from "./data.mjs";
import { createCubes, createFaceScan } from "./openAccountScenes.mjs";
import Button from "../../../components/Button";
import v from "./OpenAccount.module.css";

/* 2 · Open an account by video call, as Credo-website's expats video banking variant A ("Interface",
   app/expats/video/Interface.jsx): the claim and two actions beside a quiet grey stage with tumbling wireframe
   cubes, where a real-looking product dialog plays each step the customer will see. The four steps advance on
   their own while the block is on screen; the active step's rule fills as the timer. */

const CARPET = "/assets/expats/carpet.svg";
const STEP_MS = 6200;
const CALLBACK_HREF = "#banker";

const STEPS = [
  { id: "call", title: "დაიწყე ან დაჯავშნე ზარი", lead: "დაიწყე ვიდეოზარი ახლავე", text: "ან დაჯავშნე სასურველ დროს." },
  { id: "details", title: "შეიყვანე მონაცემები", lead: "შეიყვანე მონაცემები", text: "და დაეთანხმე ზარის ჩაწერას." },
  { id: "verify", title: "დაადასტურე ვინაობა კამერით", lead: "კრედოს სპეციალისტი", text: "შეამოწმებს პასპორტს და დაადასტურებს შენს ვინაობას." },
  { id: "account", title: "მიიღე ანგარიში და ბარათი", lead: "შენი ანგარიში გახსნილია.", text: "ციფრულ ბარათს მაშინვე მიიღებ." },
];

/* ───── small parts ───── */

const I = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const Check = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 4.5 4.5L19 7" />
  </svg>
);

const Arrows = ({ className }) => (
  <svg className={className} viewBox={ICON_VIEWBOX} aria-hidden="true">
    <path data-arrow="coral" fill={CORAL} d={ARROW_CORAL} />
    <path data-arrow="blue" fill={BLUE} d={ARROW_BLUE} />
  </svg>
);

const STEP_ICONS = [
  "M3.5 7.5h10v9h-10zM13.5 10.5l5-2.5v8l-5-2.5",
  "M5 4.5h10l3 3v12H5zM8 10h7M8 13h7M8 16h4",
  "M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M9 10.5h.01M15 10.5h.01M9.5 15c1.5 1.2 3.5 1.2 5 0",
  "M3.5 6.5h17v11h-17zM3.5 10h17M7 14.5h4",
];

/* The expat card in miniature, from Credo-website's offers BankCard (kind "expat") */
function MiniCard() {
  return (
    <span className={v.miniCard} aria-hidden="true">
      <span className={v.card}>
        <span className={v.cardMedallion}>
          <img src={CARPET} alt="" draggable="false" />
          <Arrows className={v.cardArrows} />
        </span>
        <span className={v.cardTop}>
          <span>Credo Bank</span>
          <svg className={v.cardExp} viewBox={EXP_VIEWBOX} aria-hidden="true">
            {EXP.map((d) => (
              <path key={d.slice(0, 24)} d={d} />
            ))}
          </svg>
        </span>
        <span className={v.cardChip} />
        <span className={v.cardFoot}>
          <span>•••• 2026</span>
        </span>
        <span className={v.cardSheen} />
      </span>
    </span>
  );
}

/* ───── the dialog's four panels ───── */

const VIDEO = "M3.5 7.5h10v9h-10zM13.5 10.5l5-2.5v8l-5-2.5";
const CAL = "M4.5 6h15v13.5h-15zM4.5 10h15M8.5 4v4M15.5 4v4";
const COPY = "M8 8h11v11H8zM5 15V5h10";
const DAYS = [["ორშ", 23], ["სამ", 24], ["ოთხ", 25], ["ხუთ", 26], ["პარ", 27]];
const SLOTS = ["10:00", "11:30", "14:00", "16:30"];
const FIELDS = [
  ["სრული სახელი", "Sam Taylor"],
  ["მოქალაქეობა", "გაერთიანებული სამეფო"],
  ["პასპორტის ნომერი", "•••• •••• 4821"],
  ["ელფოსტა", "sam@example.com"],
];

function BookPanel() {
  return (
    <>
      <header className={v.mHead}>
        <h3>ვიდეობანკინგი</h3>
        <p>ესაუბრე კრედოს სპეციალისტს ინგლისურად.</p>
      </header>
      <div className={v.choice}>
        <span className={v.tile}>
          <I d={VIDEO} />
          <b>ახლავე დაწყება</b>
          <small>პირველი თავისუფალი სპეციალისტი</small>
        </span>
        <span className={v.tile} data-pick>
          <I d={CAL} />
          <b>დროის დაჯავშნა</b>
          <small>შენთვის მოსახერხებელი დრო</small>
        </span>
      </div>
      <p className={v.mLabel}>ნოემბერი</p>
      <div className={v.days}>
        {DAYS.map(([d, n]) => (
          <span key={n} data-pick={n === 26 || undefined}>
            <small>{d}</small>
            {n}
          </span>
        ))}
      </div>
      <div className={v.slots}>
        {SLOTS.map((s) => (
          <span key={s} data-pick={s === "14:00" || undefined}>
            {s}
          </span>
        ))}
      </div>
      <footer className={v.mFoot}>
        <span className={v.zone}>
          14:00 თბილისში · <b>11:00 ბერლინში</b>
        </span>
        <span className={v.mBtn} data-press>
          <span>დაჯავშნე ზარი</span>
          <span>
            <Check size={14} />
            დაჯავშნილია
          </span>
        </span>
      </footer>
    </>
  );
}

function DetailsPanel() {
  return (
    <>
      <header className={v.mHead}>
        <h3>შენი მონაცემები</h3>
        <p>როგორც პასპორტშია.</p>
      </header>
      <div className={v.fields}>
        {FIELDS.map(([k, val], i) => (
          <span key={k} className={v.input} style={{ "--i": i } }>
            <small>{k}</small>
            <span>
              <span>{val}</span>
            </span>
          </span>
        ))}
      </div>
      <span className={v.consent}>
        <i>
          <Check size={12} />
        </i>
        ვეთანხმები ვიდეოზარის ჩაწერას
      </span>
      <footer className={v.mFoot}>
        <span className={v.zone}>ნაბიჯი 2 / 4</span>
        <span className={v.mBtn} data-press data-late>
          <span>გაგრძელება</span>
          <span>გაგრძელება</span>
        </span>
      </footer>
    </>
  );
}

function VerifyPanel({ play }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  useEffect(() => {
    scene.current = createFaceScan(canvas.current);
    return () => scene.current?.destroy();
  }, []);
  useEffect(() => {
    if (play) scene.current?.play();
    else scene.current?.rest();
  }, [play]);
  return (
    <>
      <header className={v.mHead}>
        <h3>ვინაობის დადასტურება</h3>
        <p>აჩვენე პასპორტი, როცა სპეციალისტი გთხოვს.</p>
      </header>
      <div className={v.feed}>
        <canvas ref={canvas} aria-hidden="true" />
        <span className={v.rec}>
          <i />
          ჩაწერა
        </span>
        <span className={v.agent}>
          <span className={v.agentMark}>
            <img src={CARPET} alt="" />
            <Arrows className={v.agentArrows} />
          </span>
          კრედოს სპეციალისტი
        </span>
      </div>
      <ul className={v.checks}>
        <li style={{ "--d": "1.6s" } }>
          <span className={v.spin} />
          <Check size={14} />
          პასპორტი შემოწმდა
        </li>
        <li style={{ "--d": "3.4s" } }>
          <span className={v.spin} />
          <Check size={14} />
          ვინაობა დადასტურდა
        </li>
      </ul>
    </>
  );
}

function AccountPanel() {
  return (
    <>
      <header className={`${v.mHead} ${v.done}`}>
        <span className={v.badge}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" />
          </svg>
        </span>
        <h3>კეთილი იყოს შენი მობრძანება კრედო ბანკში</h3>
        <p>შენი მრავალვალუტიანი ანგარიში გახსნილია.</p>
      </header>
      <div className={v.iban} style={{ "--d": ".35s" } }>
        <small>ანგარიშის ნომერი</small>
        <span>GE29 CD00 0000 0123 4567 89</span>
        <I d={COPY} size={16} />
      </div>
      <div className={v.ccy} style={{ "--d": ".5s" } }>
        {[["GEL", "₾"], ["USD", "$"], ["EUR", "€"]].map(([code, sym]) => (
          <span key={code}>
            <i>{sym}</i>
            {code}
          </span>
        ))}
      </div>
      <div className={v.cardRow} style={{ "--d": ".7s" } }>
        <MiniCard />
        <span>
          <b>ციფრული Visa ბარათი</b>
          <small>მყისიერად გაიცემა Mycredo-ში</small>
        </span>
      </div>
      <footer className={v.mFoot}>
        <span className={v.zone}>Mycredo მზადაა</span>
        <span className={v.mBtn}>
          <span>გახსენი Mycredo</span>
          <span>გახსენი Mycredo</span>
        </span>
      </footer>
    </>
  );
}

const PANELS = [BookPanel, DetailsPanel, VerifyPanel, AccountPanel];

/* ───── hooks ───── */

/* True while at least 35% of the stage is on screen: the steps and scenes wait for it */
function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, inView] ;
}

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduce(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return reduce;
}

/* ───── the block ───── */

export default function OpenAccount({ id = "onboarding" }) {
  const [stageRef, inView] = useInView();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [hover, setHover] = useState(false);
  const run = inView && !reduce && !hover;
  const play = inView && !reduce;

  // the cubes drift while the stage is on screen
  const cubesRef = useRef(null);
  const cubes = useRef(null);
  useEffect(() => {
    cubes.current = createCubes(cubesRef.current);
    return () => cubes.current?.destroy();
  }, []);
  useEffect(() => {
    if (play) cubes.current?.start();
    else cubes.current?.stop();
  }, [play]);

  // the dialog grows and shrinks to each panel
  const inner = useRef(null);
  const [h, setH] = useState(null);
  useLayoutEffect(() => {
    const el = inner.current;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [step]);

  const Panel = PANELS[step];
  const next = () => setStep((s) => (s + 1) % STEPS.length);

  return (
    <section id={id} className={v.section} aria-labelledby={`${id}-title`}>
      <div className={v.agWrap}>
        <div className={v.agCopy}>
          <div className={v.heading}>
            <h2 id={`${id}-title`}>
              გახსენი ანგარიში
              <span>მსოფლიოს ნებისმიერი წერტილიდან.</span>
            </h2>
            <p>საკმარისია უცხოური პასპორტი და ერთი ვიდეოზარი.</p>
          </div>
          <div className={v.ctas}>
            <Button href={VIDEO_CALL_HREF}>დაიწყე ვიდეოზარი</Button>
            <Button variant="secondary" href={CALLBACK_HREF}>მოითხოვე ზარი</Button>
          </div>
          <ol className={v.steps}>
            {STEPS.map((st, i) => (
              <li key={st.id} data-active={i === step || undefined}>
                <button type="button" className={v.stepBtn} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
                  <I d={STEP_ICONS[i]} size={16} />
                  <span>
                    {i + 1}. {st.title}
                  </span>
                </button>
                <div className={v.stepBody} aria-hidden={i !== step}>
                  <div>
                    <p>
                      {i === step && (
                        <i className={v.timer} aria-hidden="true">
                          <i style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: run ? "running" : "paused" }} onAnimationEnd={next} />
                        </i>
                      )}
                      <b>{st.lead}</b> {st.text}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div
          className={v.agStage}
          ref={stageRef}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHover(true);
          }}
          onPointerLeave={() => setHover(false)}
        >
          <canvas ref={cubesRef} className={v.cubes} aria-hidden="true" />
          <div className={v.modal} style={{ height: h ?? undefined }} aria-hidden="true">
            <div ref={inner} className={v.modalInner} key={step} data-play={play || undefined}>
              <Panel play={play} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
