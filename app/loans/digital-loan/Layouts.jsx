'use client';

// Three ways to put the page together. What each answers first:
//   1 Calculator  "how much a month": the calculator stands beside the whole page and stays in view, with the page's one button
//   2 Photo       "what for": one big photo, the terms as big numbers, then what the money is for
//   3 Bottom bar  the same page as 2, and once its button is scrolled away a bar with it stays at the bottom, as "add to bag" does in shops
import { useEffect, useRef, useState } from 'react';
import MoreLink from '../../../components/MoreLink';
import { Answer, Apply, Bars, Fields } from './Calculator';
import { APPLY, VIDEO, faqTitle, heroPhoto, lede, purposeTitle, title, whoFaq, whoTitle } from './digital-data.mjs';
import { Faq, Marks, Photo, PurposeList, PurposePhotos, Section, TermRows, Terms, Who, WhoNames } from './parts';
import PurposePicker from './PurposePicker';
import StepsPlay from './StepsPlay';
import p from './parts.module.css';
import l from './layouts.module.css';

const Hero = ({ button, className = '' }) => <div className={`${l.words} ${className}`}><h1>{title}</h1><p className={l.lede}>{lede}</p>{button && <Apply className={l.heroButton} />}</div>;
const Video = () => <MoreLink plain href={VIDEO}>ნახე ვიდეოში</MoreLink>;
const Questions = () => <div className={l.questions}><Section title={faqTitle}><Faq /></Section></div>;

export function CalculatorLayout({ loan }) {
  const card = useRef(null), [away, setAway] = useState(false);
  // On a phone the card can't stay beside the text, so once its button is gone a small bar takes over
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setAway(!e.isIntersecting && e.boundingClientRect.top < 0));
    seen.observe(card.current.querySelector('a'));
    return () => seen.disconnect();
  }, []);
  return <div className={l.beside}>
    <div className={l.first}><Hero /><Photo photo={heroPhoto} wide={1000} sizes="720px" eager className={l.firstPhoto} /></div>
    <aside ref={card} className={l.side} aria-label="კალკულატორი"><div className={`${l.card} ${p.framed}`}><Bars loan={loan} /><div><Answer loan={loan} lines={loan.lines.filter(([name]) => name !== 'სულ პროცენტი')} /></div><Apply /><Marks /></div></aside>
    <div className={l.story}>
      <Section title={whoTitle}><WhoNames /></Section>
      <Section title={purposeTitle}><PurposePhotos sizes="(max-width:640px) 94vw, 220px" /></Section>
      <Section title="პირობები"><TermRows /></Section>
      <StepsPlay loan={loan} link={<Video />} />
      <Section title={faqTitle}><Faq first={whoFaq} /></Section>
    </div>
    <div className={`${l.follow} ${l.phoneOnly}`} data-on={away || undefined} inert={!away}><p><span>თვეში</span><b>{loan.payment} ₾</b></p><Apply /></div>
  </div>;
}

// What the loan is and the button. It comes when the page's first button has gone up out of view and leaves while the calculator's own
// is there, so the same button never stands twice. No amount in it: one that can't be changed there reads as already decided.
// `controls`: with the amount, the length and what they cost a month, all to change right there. They are the calculator's own, so what
// is picked here is picked there too, and this one leaves as soon as the calculator itself is in view.
function BottomBar({ loan, controls }) {
  const bar = useRef(null), [on, setOn] = useState(false);
  useEffect(() => {
    const buttons = [...document.querySelectorAll(`main a[href="${APPLY}"]`)].filter(a => !bar.current.contains(a)), first = buttons[0], inView = new Set();
    let passed = false;
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target);
        if (e.target === first) passed = !e.isIntersecting && e.boundingClientRect.top < 0;
      }
      setOn(passed && inView.size === 0);
    });
    (controls ? [first, document.querySelector(`main .${l.across}`)] : buttons).forEach(b => seen.observe(b));
    return () => seen.disconnect();
  }, [controls]);
  return <div ref={bar} className={l.follow} data-bottom-bar={controls ? 'controls' : ''} data-on={on || undefined} inert={!on}>
    <b className={l.barName}>{title}</b>
    {controls && <><Bars loan={loan} small className={l.controls} /><p><span>თვეში</span><b>{loan.payment}{!loan.wrong && ' ₾'}</b></p></>}
    <Apply />
  </div>;
}

export const BottomBarLayout = ({ loan, bar, purpose }) => <><PhotoLayout loan={loan} purpose={purpose} /><BottomBar loan={loan} controls={bar === 'controls'} /></>;

export function PhotoLayout({ loan, purpose }) {
  const [still, setStill] = useState(true);
  return <>
    <div className={l.top}><Hero button /></div>
    <Photo photo={heroPhoto} wide={1600} sizes="(max-width:1300px) 94vw, 1230px" eager className={l.wide} />
    <section className={l.terms} aria-label="პირობები"><Terms /></section>
    <Section title={purposeTitle}>{purpose === 'picker' ? <PurposePicker /> : <PurposeList />}</Section>
    <Section title={whoTitle}><Who n={4} /></Section>
    <Section title="გამოთვალე შენატანი"><div className={`${l.card} ${l.across} ${p.framed}`} onKeyDownCapture={() => setStill(true)} onPointerDownCapture={() => setStill(false)}><Fields loan={loan} /><div className={l.reply}><Answer loan={loan} still={still} /><Apply /></div><Marks /></div></Section>
    <StepsPlay loan={loan} link={<Video />} />
    <Questions />
  </>;
}
