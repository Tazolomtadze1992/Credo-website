// A section's title, with its link or button on the right and the same air under it everywhere (--head-gap).
//   <section aria-labelledby="offers-heading">
//     <SectionHeading id="offers-heading" title="…"><MoreLink href="…">…</MoreLink></SectionHeading>
// `alone`: only the title, where the block under it sets its own distance.
import s from './SectionHeading.module.css';

export default function SectionHeading({ id, title, alone, children }) {
  return <div className={s.heading} data-alone={alone || undefined}><h2 id={id}>{title}</h2>{children}</div>;
}
