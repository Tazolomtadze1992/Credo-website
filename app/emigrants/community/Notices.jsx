'use client';

// The Facebook group's picture: a locked phone, the group's news dropping in one by one. The new one pushes the rest down, and they
// grow older. Picked from five on 23 Dec 2026 (a feed, a question, reactions, a photo with a chat). Out of view or paused it waits;
// with reduced motion it stands still.
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { PlayPause } from '../../../components/icons';
import { useInView, useReducedMotion } from '../steps/shared';
import s from './notices.module.css';

const EVERY = 2400; // ms between two
const NEWS = ['კრედო ბანკმა უპასუხა შენს კითხვას', 'ახალი შეთავაზება შენთვის', 'ახალი კითხვა იტალიიდან', 'შენი პასუხი მოეწონათ', 'ახალი კითხვა საბერძნეთიდან'];
const AGES = ['ახლა', '5 წთ', '12 წთ'];
const SPRING = { type: 'spring', duration: 0.6, bounce: 0.12 };

const Signal = () => <svg viewBox="0 0 20.33 13.67" width="17" height="11.5" fill="currentColor">{[6.33, 8.67, 11, 13.67].map((h, i) => <rect key={h} x={i * 5.667} y={13.67 - h} width="3.333" height={h} rx="1.667" />)}</svg>;
const Battery = () => <svg viewBox="0 0 27 14" width="23" height="12" fill="currentColor"><rect width="24" height="14" rx="4.6" /><path d="M25 4.600v4.800c1-.4 1.700-1.300 1.700-2.400S26 5 25 4.600Z" /></svg>;
const FacebookApp = () => <svg className={s.app} viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="10" fill="#0866ff" /><path fill="#fff" d="M22 40V25.500h5.200l1-6H22v-3.400c0-1.800.9-3.400 3.500-3.400h2.900V7.400S26 7 23.600 7C18.700 7 15.500 10 15.500 15.300v4.200H10v6h5.500V40Z" /></svg>;

export default function Notices() {
  const still = useReducedMotion(), [view, inView] = useInView(), [paused, setPaused] = useState(false);
  const [newest, setNewest] = useState(AGES.length - 1), live = inView && !paused && !still;
  useEffect(() => {
    if (!live) return;
    const timer = setTimeout(() => setNewest(n => n + 1), EVERY);
    return () => clearTimeout(timer);
  }, [newest, live]);
  return <div className={s.stage} ref={view}>
    <div className={s.phone} aria-hidden="true"><div className={s.screen}>
      <div className={s.status}><b>9:41</b><span><Signal /><Battery /></span></div>
      <i className={s.island} />
      <div className={s.clock}><span>ხუთშაბათი, 24 დეკემბერი</span><b>9:41</b></div>
      <div className={s.list}><AnimatePresence initial={false} mode="popLayout">{AGES.map((when, age) => {
        const n = newest - age;
        return <motion.div key={n} className={s.notice} layout={!still && 'position'} transition={SPRING} initial={{ opacity: 0, y: -28, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          <FacebookApp />
          <p><b>ემიგრანტთა ჯგუფი</b><time>{when}</time><span>{NEWS[n % NEWS.length]}</span></p>
        </motion.div>;
      })}</AnimatePresence></div>
    </div></div>
    {!still && <button type="button" className={s.pause} onClick={() => setPaused(on => !on)}><PlayPause paused={paused} />{paused ? 'გაგრძელება' : 'პაუზა'}</button>}
  </div>;
}
