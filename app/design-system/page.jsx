// The website's design system: what the first page on the new design, /emigrants, is made of. It grows with each page after it. Everything here is the live code and the live tokens, so it can't go out of date.
// Not linked from the site, and kept out of search.
import Decided from './Decided';
import OpenDecisions from './OpenDecisions';
import TypeStyles from './TypeStyles';
import Colours from './Colours';
import Space from './Space';
import Components from './Components';
import d from './design-system.module.css';

export const metadata = { title: 'Design system · Credo website', robots: { index: false, follow: false } };

const SECTIONS = [
  ['open', 'To decide', OpenDecisions],
  ['decisions', 'Decisions', Decided],
  ['type', 'Type', TypeStyles],
  ['colour', 'Colour', Colours],
  ['space', 'Space', Space],
  ['components', 'Components', Components],
];

export default function DesignSystem() {
  return <div className={d.page} lang="en">
    <a className="skip-link" href="#open">Skip to content</a>
    <header className={d.bar}><div className={d.frame}>
      <h1>Design system</h1>
      <nav aria-label="Sections">{SECTIONS.map(([id, title]) => <a key={id} href={`#${id}`}>{title}</a>)}</nav>
    </div></header>
    <main className={d.frame}>
      {SECTIONS.map(([id, title, Section]) => <section key={id} id={id} className={d.section} aria-labelledby={`${id}-title`}>
        <h2 id={`${id}-title`}>{title}</h2>
        <Section />
      </section>)}
    </main>
  </div>;
}
