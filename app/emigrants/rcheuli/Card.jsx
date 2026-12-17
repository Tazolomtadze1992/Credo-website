'use client';

/* The silver რჩეული card.
 *
 *  once, when it comes into view   it turns the last 27 degrees to its resting pose, and the light runs in with it
 *  pointer over it                 the side under it tips back a few degrees; the light and the glint in the pattern follow the angle
 *  pointer leaves                  back to rest
 *
 * One spring drives the two angles. The light is worked out from the angle, so the card only shines when it turns. */
import { useEffect, useRef } from 'react';
import { CardGlint, CardGround, CardMarks } from './CardFace';
import k from './card.module.css';

const REST = { x: 9, y: -13 };      // degrees
const START = { x: 6, y: -40 };      // before it comes into view
const LEAN = { x: 5, y: 8 };         // how far the pointer can lean it
const ENTER = { stiffness: 34, damping: 11.6 };   // critically damped: no bounce
const FOLLOW = { stiffness: 90, damping: 19 };

export default function Card({ label }) {
  const stage = useRef(null);

  useEffect(() => {
    const el = stage.current, card = el.firstElementChild;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const at = { ...REST }, speed = { x: 0, y: 0 };
    let target = REST, spring = ENTER, frame = 0, last = 0;

    const paint = () => {
      el.style.setProperty('--rx', `${at.x.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${at.y.toFixed(2)}deg`);
      // 0 = the light is off the left edge, 1 = off the right
      const light = .56 + (at.y - REST.y) * .021 + (at.x - REST.x) * .012;
      el.style.setProperty('--light', light.toFixed(4));
    };
    const tick = now => {
      const dt = Math.min(.032, (now - last) / 1000 || .016);
      last = now;
      let moving = false;
      for (const axis of ['x', 'y']) {
        speed[axis] += ((target[axis] - at[axis]) * spring.stiffness - speed[axis] * spring.damping) * dt;
        at[axis] += speed[axis] * dt;
        if (Math.abs(speed[axis]) > .02 || Math.abs(target[axis] - at[axis]) > .02) moving = true;
      }
      paint();
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const go = (to, how) => {
      target = to; spring = how;
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };

    // hide it only if it is still below the screen, so nothing blinks
    let seen = el.getBoundingClientRect().top < innerHeight;
    let observer;
    if (!seen) {
      Object.assign(at, START); paint(); el.dataset.wait = '';
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect(); seen = true; delete el.dataset.wait; go(REST, ENTER);
      }, { threshold: .45 });
      observer.observe(el);
    }

    const move = event => {
      if (event.pointerType !== 'mouse' || !seen) return;
      const box = el.getBoundingClientRect();
      // -1 to 1 across the card as it lies flat (its offset size ignores the turn); a little way off it counts as left
      const px = (event.clientX - box.x - box.width / 2) / (card.offsetWidth / 2);
      const py = (event.clientY - box.y - box.height / 2) / (card.offsetHeight / 2);
      if (Math.abs(px) > 1.15 || Math.abs(py) > 1.2) return go(REST, FOLLOW);
      go({ x: REST.x - py * LEAN.x, y: REST.y + px * LEAN.y }, FOLLOW);
    };
    const leave = () => seen && go(REST, FOLLOW);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame); observer?.disconnect(); delete el.dataset.wait;
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <div ref={stage} className={k.stage} role="img" aria-label={label}>
    <div className={k.card}>
      <i className={k.shadow} />
      {[4, 3, 2, 1].map(n => <i key={n} className={k.side} style={{ '--n': n }} />)}
      <div className={k.face}>
        <CardGround className={k.art} />
        <CardGlint className={`${k.art} ${k.glint}`} />
        <i className={k.light} />
        <CardMarks className={k.art} />
      </div>
    </div>
  </div>;
}
