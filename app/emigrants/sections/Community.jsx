'use client';

// Emigrant community (spec #15) in three designs for review (?community=…): official channels and
// "სიახლეები ემიგრანტებისთვის". Only the Facebook page is confirmed; the rest are stand-ins.
import { communityLinks, news } from '../emigrants-data.mjs';
import Grid, { Index } from './grid';
import SectionVariants from './variant-dock';
import x from './sections.module.css';

const ICON = {
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z" />,
  group: <><circle cx="9" cy="9" r="3" /><path d="M3 19a6 6 0 0 1 12 0M16 6.5a3 3 0 0 1 0 5.5M18 14a5 5 0 0 1 3 5" /></>,
  telegram: <path d="m21 4-18 7 6 2 2 6 3-4 5 4 2-15ZM9 13l9-6" />,
};
const Icon = ({ id, size = 22 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[id]}</svg>;
const Arrow = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const ext = { target: '_blank', rel: 'noreferrer' };

function News({ title = true }) {
  return <div className={x.news}>
    {title && <h3 className={x.extraTitle}>სიახლეები ემიგრანტებისთვის</h3>}
    <ul>{news.map(n => <li key={n.title}><a href={n.href} {...ext}><time dateTime={n.date}>{n.label}</time><span>{n.title}</span></a></li>)}</ul>
  </div>;
}

/* A — the first draft: three channel cards beside the news. */
function Cards() {
  return <div className={x.community}>
    <ul className={x.channels}>
      {communityLinks.map(c => <li key={c.id}><a href={c.href} {...ext}>
        <span className={x.contactIcon} aria-hidden="true"><Icon id={c.id} /></span>
        <small>{c.meta}</small><b>{c.title}</b><span>{c.text}</span>
      </a></li>)}
    </ul>
    <News />
  </div>;
}

/* B, ბადე — channels on the top row, news on the bottom row, every cell a link. */
function GridView() {
  return <Grid cols={3} narrow>
    {communityLinks.map((c, i) => <li key={c.id}><a className={`${x.gCell} ${x.gHot}`} href={c.href} {...ext}>
      <span className={x.gTop}><span className={x.gIcon}><Icon id={c.id} /></span><Index n={i + 1} /></span>
      <span className={x.gKicker}>{c.meta}</span>
      <h3 className={x.gTitle} data-tight>{c.title}</h3>
      <p className={x.gText}>{c.text}</p>
      <span className={x.gArrow}><Arrow /></span>
    </a></li>)}
    {news.map(n => <li key={n.title}><a className={`${x.gCell} ${x.gHot}`} href={n.href} {...ext}>
      <span className={x.gTop}><span className={x.index}>სიახლე</span><time className={x.index} dateTime={n.date}>{n.label}</time></span>
      <h3 className={x.gTitle} data-news>{n.title}</h3>
      <span className={x.gArrow}><Arrow /></span>
    </a></li>)}
  </Grid>;
}

/* C — one invitation: the official page is the main door, the group and Telegram are side doors. */
function Banner() {
  const [main, ...others] = communityLinks;
  return <div className={x.community}>
    <div className={x.banner}>
      <span className={x.bannerIcon}><Icon id={main.id} size={28} /></span>
      <h3>შემოგვიერთდი: {main.title}</h3>
      <p>{main.text} იქ პირველი იგებ ახალ შეთავაზებებს და პასუხს იღებ კითხვებზე.</p>
      <a className="action" href={main.href} {...ext}>გამოიწერე გვერდი</a>
      <p className={x.bannerMore}>ასევე: {others.map((c, i) => <span key={c.id}>{i > 0 && ' · '}<a href={c.href} {...ext}>{c.meta}</a></span>)}</p>
    </div>
    <News />
  </div>;
}

/* D — plain rows: channels and news as two quiet lists, no cards. */
function List() {
  return <div className={x.community}>
    <div>
      <h3 className={x.extraTitle}>ოფიციალური არხები</h3>
      <ul className={x.channelRows}>
        {communityLinks.map(c => <li key={c.id}><a href={c.href} {...ext}>
          <span className={x.contactIcon} aria-hidden="true"><Icon id={c.id} /></span>
          <span><b>{c.title}</b><small>{c.meta} · {c.text}</small></span>
          <Arrow />
        </a></li>)}
      </ul>
    </div>
    <News />
  </div>;
}

const VARIANTS = [
  { id: 'cards', letter: 'A', label: 'ბარათები', Component: Cards },
  { id: 'grid', letter: 'B', label: 'ბადე', Component: GridView },
  { id: 'banner', letter: 'C', label: 'ბანერი', Component: Banner },
  { id: 'list', letter: 'D', label: 'სია', Component: List },
];
export default function Community({ initial }) {
  return <SectionVariants name="community" label="საზოგადოება" variants={VARIANTS} initial={initial} />;
}
