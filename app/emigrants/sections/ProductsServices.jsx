// Products and services (spec #9) in one grid: accounts and cards as a list, the services as cards beside it.
// Loans and deposits have their own section above, so they are not listed again here.
import ProductIcon from '../products/ProductIcon';
import { accounts, services } from '../emigrants-data.mjs';
import x from './sections.module.css';

export default function ProductsServices() {
  return <ul className={x.catalog}>
    <li className={x.group}>
      <div className={x.groupHead}>
        <span className={x.productIcon} aria-hidden="true"><ProductIcon kind={accounts.icon} size={24} /></span>
        <h3>{accounts.title}</h3>
      </div>
      <ul className={x.groupItems}>
        {accounts.items.map(i => <li key={i.label}><a href={i.href} target="_blank" rel="noreferrer">{i.label}<ProductIcon kind="arrow" size={16} /></a></li>)}
      </ul>
    </li>
    {services.map(s => <li key={s.title} className={x.service}><a href={s.href} {...(s.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      <span className={x.contactIcon} aria-hidden="true"><ProductIcon kind={s.icon} size={22} /></span>
      <h3>{s.title}</h3>
      <p>{s.text}</p>
    </a></li>)}
  </ul>;
}
