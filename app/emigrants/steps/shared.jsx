'use client';

import { useEffect, useState } from 'react';

export const STEPS = [
  { id: 'book', icon: 'calendar', title: 'დაჯავშნე ვიდეოზარი', detail: 'აირჩიე დღე და საათი შენი ქვეყნის დროით. ჩვენ თბილისის დროს თავად გადავიყვანთ.' },
  { id: 'verify', icon: 'face', title: 'გაიარე იდენტიფიკაცია', detail: 'ბანკირი ზარში დაადასტურებს შენს ვინაობას პირადობის მოწმობით ან პასპორტით.' },
  { id: 'open', icon: 'card', title: 'გახსენი ანგარიში', detail: 'იმავე ზარში მიიღებ ანგარიშის ნომერს და ციფრულ ბარათს Mycredo-ში.' },
];

export const STEP_MS = 5600;

export function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => setReduce(query.matches);
    read(); query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, []);
  return reduce;
}

/* True while the element is at least 35% on screen — autoplay and scene
   animations wait for it, so nobody misses the start. */
// A callback ref, so it follows the element when React puts a new one in its place (the stage moves into another column
// when the Steps look changes after the first render).
export function useInView() {
  const [node, ref] = useState(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return [ref, inView];
}

export function Check({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>;
}
