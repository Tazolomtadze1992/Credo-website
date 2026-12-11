// Products and services (spec #9): products in three categories, services as cards, then "ყველა სერვისი".
// Products on this page jump to their section; the rest open credobank.ge.
import ProductIcon from '../products/ProductIcon';
import { ALL_SERVICES_URL, productGroups, services } from '../emigrants-data.mjs';
import x from './sections.module.css';

const linkProps = href => href.startsWith('#') ? {} : { target: '_blank', rel: 'noreferrer' };

export default function ProductsServices() {
  return <div className={x.catalog}>
    <h3 className={x.extraTitle}>პროდუქტები</h3>
    <ul className={x.groups}>
      {productGroups.map(g => <li key={g.id} className={x.group}>
        <div className={x.groupHead}>
          <span className={x.productIcon} aria-hidden="true"><ProductIcon kind={g.icon} size={24} /></span>
          <h4>{g.title}</h4>
        </div>
        <ul className={x.groupItems}>
          {g.items.map(i => <li key={i.label}><a href={i.href} {...linkProps(i.href)}>{i.label}<ProductIcon kind="arrow" size={16} /></a></li>)}
        </ul>
        <a className={x.link} href={g.all} target="_blank" rel="noreferrer">ყველა: {g.title.toLowerCase()}</a>
      </li>)}
    </ul>
    <div className={x.servicesHead}>
      <h3 className={x.extraTitle}>სერვისები</h3>
      <a className={x.link} href={ALL_SERVICES_URL} target="_blank" rel="noreferrer">ყველა სერვისი</a>
    </div>
    <ul className={x.services}>
      {services.map(s => <li key={s.title}><a href={s.href} {...(s.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        <span className={x.contactIcon} aria-hidden="true"><ProductIcon kind={s.icon} size={22} /></span>
        <b>{s.title}</b>
        <span>{s.text}</span>
      </a></li>)}
    </ul>
  </div>;
}
