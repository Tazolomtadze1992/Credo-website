// The site's footer, on every page: the bank's links, help, contacts and the app. A line or a light gray background shows where it starts (DialKit, Footer). From the expats page (Hellstaber/credo-web).
//   <SiteFooter />   `room`: for a page whose <main> leaves no space under itself.   `facebook`: the page's own Facebook, else none.
//   `dial`: for a page without a DialKit panel of its own.
//   Children are the page's small line at the very bottom: a licence, a source.
// Words without an address yet are plain text, so nothing looks like a link that leads nowhere.
import FooterDial from './FooterDial';
import FooterGroup from './FooterGroup';
import PhoneDial from './phone-version/PhoneDial';
import StoreButtons from './StoreButtons';
import s from './SiteFooter.module.css';

const SITE = 'https://credobank.ge';
const GROUPS = [
  { title: 'ჩვენ შესახებ', links: [
    ['კრედოს შესახებ', `${SITE}/about`], ['მმართველობა', `${SITE}/management`], ['ფინანსური მაჩვენებლები'], ['კარიერა', `${SITE}/vacancy`],
    ['მედია', `${SITE}/media-and-blog`], ['აქციონერთა კრება'], ['ეკო-სოციალური ჰაბი', `${SITE}/social-responsibility`],
  ] },
  { title: 'დახმარება', links: [['პირობები და ტარიფები'], ['გაცვლითი კურსი', `${SITE}/currency`], ['მომხმარებლის სახელმძღვანელო'], ['პრეტენზიების მართვა']] },
];
const CONTACTS = [
  ['phone', '+995 32 2 42 42 42', 'tel:+995322424242'],
  ['chat', 'ჩატი'],
  ['location', 'მისამართები', '/#branches'],
  ['mail', 'info@credo.ge', 'mailto:info@credo.ge'],
];
const SOCIALS = [['whatsapp', 'WhatsApp', 'https://wa.me/995322424242'], ['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['youtube', 'YouTube']];

const away = href => (href?.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {});
const icon = name => `/assets/expats/icons/footer/${name}.svg`;
const Item = ({ href, children }) => (href ? <a href={href} {...away(href)}>{children}</a> : <span>{children}</span>);

export default function SiteFooter({ room = false, facebook, dial = false, children }) {
  return <><footer className={s.footer} data-room={room || undefined} lang="ka">
    <div className={s.columns}>
      {GROUPS.map(({ title, links }) => <FooterGroup key={title} title={title}>
        <ul className={s.links}>{links.map(([label, href]) => <li key={label}><Item href={href}>{label}</Item></li>)}</ul>
      </FooterGroup>)}
      <div className={s.contact}>
        <div>
          <h2 className={s.title}>დაგვიკავშირდი</h2>
          <ul className={s.contacts}>{CONTACTS.map(([name, label, href]) => <li key={name}><Item href={href}><img src={icon(name)} width={20} height={20} alt="" />{label}</Item></li>)}</ul>
          <ul className={s.socials}>{SOCIALS.map(([name, label, address]) => {
            const href = name === 'facebook' ? facebook : address, picture = <img src={icon(name)} width={20} height={20} alt={href ? '' : label} />;
            return <li key={name}>{href ? <a href={href} aria-label={label} {...away(href)}>{picture}</a> : <span>{picture}</span>}</li>;
          })}</ul>
        </div>
        <div>
          <h2 className={s.title}>გადმოწერე მობაილბანკი</h2>
          <StoreButtons />
        </div>
      </div>
    </div>
    <div className={s.bottom}>
      <a className={s.logo} href="/" aria-label="კრედო ბანკი"><img src={icon('logo-mark')} width={29} height={29} alt="" /></a>
      <p>კრედო ბანკი, ყველა უფლება დაცულია</p>
      <div className={s.legal}><span>მომსახურების პირობები</span><a href={`${SITE}/data-protection`} {...away(SITE)}>მონაცემთა დაცვა</a></div>
    </div>
    {children && <p className={s.note}>{children}</p>}
  </footer><FooterDial own={dial} /><PhoneDial /></>;
}

// The licence of the head scan (steps on /emigrants and the expats pages) asks for this line wherever the head is shown.
export const HeadScanCredit = () => <>3D სკანი: „Infinite“, Lee Perry-Smith (Infinite Realities), <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a></>;
