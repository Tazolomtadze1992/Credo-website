'use client';

// Two ways to put the page together. What each answers first:
//   1 Calculator  "how much a month": the calculator stands beside the whole page and stays in view, with the page's one button
//   2 Photo       "is it for me": one big photo, the terms as big numbers, then that any income counts, and the calculator
// What the money is for and the bar at the bottom are gone since 23 Dec 2026 (in git at 178c836).
import { useState } from 'react';
import MoreLink from '../../../components/MoreLink';
import { Answer, Apply, Bars, Fields } from './Calculator';
import { VIDEO, faqTitle, heroPhoto, incomeFaq, incomeTitle, lede, title } from './digital-data.mjs';
import Income from './Income';
import { Faq, Marks, Photo, Section, TermRows, Terms, WhoNames } from './parts';
import StepsPlay from './StepsPlay';
import p from './parts.module.css';
import l from './layouts.module.css';

const Hero = ({ button, className = '' }) => <div className={`${l.words} ${className}`}><h1>{title}</h1><p className={l.lede}>{lede}</p>{button && <Apply className={l.heroButton} />}</div>;
const Video = () => <MoreLink plain href={VIDEO}>ნახე ვიდეოში</MoreLink>;
const Questions = () => <div className={l.questions}><Section title={faqTitle}><Faq /></Section></div>;

export function CalculatorLayout({ loan }) {
  return <div className={l.beside}>
    <div className={l.first}><Hero /><Photo photo={heroPhoto} wide={1000} sizes="720px" eager className={l.firstPhoto} /></div>
    <aside className={l.side} aria-label="კალკულატორი"><div className={`${l.card} ${p.framed}`}><Bars loan={loan} /><div><Answer loan={loan} /></div><Apply /><Marks /></div></aside>
    <div className={l.story}>
      <Section title={incomeTitle}><WhoNames /></Section>
      <Section title="პირობები"><TermRows /></Section>
      <StepsPlay loan={loan} link={<Video />} />
      <Section title={faqTitle}><Faq first={incomeFaq} /></Section>
    </div>
  </div>;
}

export function PhotoLayout({ loan, income }) {
  const [still, setStill] = useState(true);
  return <>
    <div className={l.opening}>
      <div className={l.top}><Hero button /></div>
      <Photo photo={heroPhoto} wide={1600} sizes="(max-width:1300px) 94vw, 1230px" eager className={l.wide} />
    </div>
    <section className={l.terms} aria-label="პირობები"><Terms /></section>
    <Income look={income} />
    <Section title="გამოთვალე შენატანი"><div className={`${l.card} ${l.across} ${p.framed}`} onKeyDownCapture={() => setStill(true)} onPointerDownCapture={() => setStill(false)}><Fields loan={loan} /><div className={l.reply}><Answer loan={loan} still={still} /><Apply /></div><Marks /></div></Section>
    <StepsPlay loan={loan} link={<Video />} />
    <Questions />
  </>;
}
