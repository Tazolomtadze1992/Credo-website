// A product's card in the "Pill and photo" design (DialKit, 23 Dec 2026): its type with an icon in a coloured pill, the name, a sentence, the one
// fact (a shield stood before it; "makes no sense", so none), and the photo at the foot. /insurance only, as only its products have a `text`.
// `onPhoto`: the fact in a white pill on the photo instead ("Price on photo" in DialKit); the list then takes `onPhotoList` too.
import { Photo } from '../../components/Cards';
import { KindIcon } from './kind-icons';
import p from './pill-card.module.css';

export const pillList = p.list, onPhotoList = p.four;

// "30 000 ₾-მდე" and "24-საათიანი" stay in one piece
const whole = text => text.replace(/(\d) (?=[\d₾])/g, '$1\u00a0').replace(/([\d₾%])-(?=\S)/g, '$1-\u2060');

export default function PillCard({ group, type, title, text, fact, photo, at, cutout, onPhoto, ...link }) {
  return <a className={p.card} {...link}>
    <span className={p.pill} data-type={group}><KindIcon kind={group} />{type}</span>
    <h3 className={p.title}>{title}</h3>
    <span className={p.text}>{whole(text)}</span>
    {!onPhoto && <span className={p.fact}>{whole(fact)}</span>}
    <Photo src={photo} at={at} cutout={cutout} phone="94vw">{onPhoto && <span className={p.onPhoto}>{whole(fact)}</span>}</Photo>
  </a>;
}
