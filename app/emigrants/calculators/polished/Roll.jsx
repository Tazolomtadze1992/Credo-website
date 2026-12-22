// The big number of an answer, and the small ones under it. After a press a digit that changed makes one short step, up when the
// amount grew and down when it fell: only the old and the new digit are ever seen, never an amount in between. The digits that
// stay and the currency's sign glide to their places. The small numbers fade in the same time. While an amount is typed or picked
// with the keys (`still`) all of it changes at once. Every digit is counted from the right, so tens stay tens.
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import s from './roll.module.css';

// What goes is out of sight before what comes is half there, so two digits are never read on top of each other
const MOVE = { duration: 0.24, ease: [0.19, 1, 0.22, 1] }, NOW = { duration: 0 };
const time = still => still ? NOW : { default: MOVE, opacity: { duration: 0.16, delay: 0.04, ease: 'linear' } };
const away = still => still ? NOW : { default: MOVE, opacity: { duration: 0.08, ease: 'linear' } };

const DIGIT = {
  in: ({ step }) => ({ opacity: 0, y: `${step * 0.4}em` }),
  on: ({ still }) => ({ opacity: 1, y: '0em', transition: time(still) }),
  out: ({ step, still }) => ({ opacity: 0, y: `${step * -0.4}em`, transition: away(still) }),
};
const PLAIN = {
  hidden: { opacity: 0 },
  shown: ({ still }) => ({ opacity: 1, transition: time(still) }),
  gone: ({ still }) => ({ opacity: 0, transition: away(still) }),
};
const number = value => Number(value.replace(/[^\d,]/g, '').replace(',', '.'));

/** A short text that fades into the next one. Its parent, or the parent's parent, is position:relative. */
export function Fade({ text, still }) {
  const how = { still };
  return <AnimatePresence initial={false} mode="popLayout" custom={how}>
    <motion.span key={text} className={s.text} custom={how} variants={PLAIN} initial="hidden" animate="shown" exit="gone">{text}</motion.span>
  </AnimatePresence>;
}

export default function Roll({ value, symbol, still }) {
  const calm = useReducedMotion(), [was, setWas] = useState(value), [grew, setGrew] = useState(true);
  if (value !== was) { setWas(value); setGrew(number(value) > number(was)); }
  const how = { still, step: calm ? 0 : grew ? 1 : -1 };
  const glide = { layout: calm ? false : 'position', layoutDependency: value, transition: time(still) };
  return <>
    <span className={s.said}>{value}</span>
    <span className={s.roll} aria-hidden="true">
      <AnimatePresence initial={false} mode="popLayout" custom={how}>
        {[...value].map((c, i) => {
          const place = value.length - i, isDigit = /\d/.test(c);
          return <motion.span key={isDigit ? place : `mark-${place}`} className={s.cell} custom={how} variants={PLAIN} initial="hidden" animate="shown" exit="gone" {...glide}>
            {isDigit ? <AnimatePresence initial={false} mode="popLayout" custom={how}>
              <motion.span key={c} className={s.text} custom={how} variants={DIGIT} initial="in" animate="on" exit="out">{c}</motion.span>
            </AnimatePresence> : c}
          </motion.span>;
        })}
      </AnimatePresence>
    </span>
    <motion.small className={s.cell} {...glide}><Fade text={symbol} still={still} /></motion.small>
  </>;
}
