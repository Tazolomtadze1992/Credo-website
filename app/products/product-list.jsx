'use client';

// A list of the bank's products, for /loans and /insurance: the title, the tabs and a card for each product. Three designs to
// compare in DialKit: rounded, open on white (the one it opens with, Tazo, 22 Dec 2026), the Swiss grid, and gray cards: the rounded
// ones with the gray they have on hover, always. /insurance has two more, Pill and photo and Price on photo (PillCard.jsx). The page's frame, title and the first two designs are the offers page's own.
//   `page`: { id, title, tabsLabel, panel (the DialKit panel's name), tabs: [[id, label]], items, photos,
//   kinds: { group: label }, if the cards say their type while all are shown }, from the page's data file
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { CardList, ProductCard } from '../../components/Cards';
import HeaderSwitch from '../../components/nav-variants/HeaderSwitch';
import SiteFooter from '../../components/SiteFooter';
import SectionTabs from '../../components/SectionTabs';
import { useLook } from '../promotions/promo-swiss';
import top from '../promotions/promo-top.module.css';
import s from '../promotions/promotions.module.css';
import { KindIcon } from './kind-icons';
import PillCard, { onPhotoList, pillList } from './PillCard';
import { PILL, PRICE, designsFor } from './product-designs.mjs';
import l from './product-list.module.css';

const ProductDial = dynamic(() => import('./product-dial'), { ssr: false });

const away = href => (href.startsWith('https:') ? { target: '_blank', rel: 'noreferrer' } : {});

export default function ProductList({ page, initial }) {
  const { id: name, tabs, items, photos: fresh, kinds } = page;
  const [tab, setTab] = useState(tabs.some(([id]) => id === initial.tab) ? initial.tab : 'all');
  const [photos, setPhotos] = useState(initial.photos === 'bank' ? 'bank' : 'new');
  const [pill, setPill] = useState(initial.pill !== '0');
  const designs = designsFor(items), typeOf = Object.fromEntries(tabs);
  const look = useLook(initial, { design: 'now', main: '#products-main', lines: l, designs });
  const { design, swiss, three, columns, sides, corners, list } = look;
  const pilled = design === PILL || design === PRICE;
  const shown = tab === 'all' ? items : items.filter(item => item.group === tab);
  // The address keeps what differs from the defaults, so a tab or a look can be shared.
  useEffect(() => {
    const url = new URL(window.location.href), keep = (key, value, on) => (on ? url.searchParams.set(key, value) : url.searchParams.delete(key));
    keep('tab', tab, tab !== 'all');
    keep('photos', 'bank', photos === 'bank');
    keep('pill', '0', !!kinds && !pill);
    keep('design', design, design !== 'now');
    keep('row', '4', !three);
    keep('columns', '0', swiss && !columns);
    keep('sides', '0', swiss && !sides);
    keep('corners', corners, swiss && corners !== '8');
    window.history.replaceState(null, '', url);
  }, [tab, photos, kinds, pill, design, swiss, three, columns, sides, corners]);
  // On a phone the row of tabs is wider than the screen: the picked one comes to the middle.
  const rail = useRef(null);
  useEffect(() => {
    const el = rail.current, picked = el.querySelector('[aria-selected=true]').getBoundingClientRect();
    el.scrollLeft += picked.left + picked.width / 2 - el.getBoundingClientRect().left - el.clientWidth / 2;
  }, [tab]);
  return <div className={s.root}>
    <a className="skip-link" href="#products-main">გადასვლა შინაარსზე</a>
    <HeaderSwitch position="above" />
    <main id="products-main" className={s.main}>
      <h1 className={top.title}>{page.title}</h1>
      <div ref={rail} className={l.tabs}>
        <SectionTabs id={name} label={page.tabsLabel} value={tab} onChange={setTab} tabs={tabs.map(([id, label]) => ({ id, label, panel: 'list' }))} />
      </div>
      <section id={`${name}-list-panel`} role="tabpanel" aria-labelledby={`${name}-${tab}`}>
        <CardList className={`${l.list} ${three ? l.three : ''} ${design === 'gray' ? l.gray : ''} ${pilled ? pillList : ''} ${design === PRICE ? onPhotoList : ''} ${list.className}`}>
          {shown.map(({ id, group, before, title, text, fact, short, href, photo }) => {
            const picture = photos === 'bank' ? { photo } : { photo: fresh[id].src, at: fresh[id].at, cutout: fresh[id].cutout };
            const full = (before ?? '') + title;
            if (pilled) return <PillCard key={id} onPhoto={design === PRICE} group={group} type={typeOf[group]} title={full} text={text} fact={design === PRICE && short ? short : fact} href={href} {...away(href)} {...picture} />;
            return <ProductCard key={id} {...list.card} href={href} {...away(href)} kind={pill && tab === 'all' && kinds?.[group] && <><KindIcon kind={group} />{kinds[group]}</>} {...(pill ? { before, title } : { title: full })} fact={fact} {...picture} />;
          })}
        </CardList>
      </section>
    </main>
    <SiteFooter />
    {!initial.embed && <ProductDial name={page.panel} designs={designs} look={look} photos={photos} setPhotos={setPhotos} pill={kinds && pill} setPill={setPill} />}
  </div>;
}
