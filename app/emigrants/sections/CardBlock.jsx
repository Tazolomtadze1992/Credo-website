// Mastercard for emigrants (spec #10): the homepage's 3D card beside what matters from abroad.
import BankCard3D from '../../../components/BankCard3D';
import { CardArt } from '../../../components/DesignArt';
import { ArtStage } from '../../../components/LoanCardArtwork';
import { CARD_URL, cardFacts } from '../emigrants-data.mjs';
import x from './sections.module.css';

export default function CardBlock() {
  return <div className={x.card}>
    <div className={x.cardCopy}>
      <h2 id="card-heading">Mastercard სადებეტო ბარათი ემიგრანტებისთვის</h2>
      <p>შეუკვეთე ბარათი Mycredo-ში, საზღვარგარეთიდან. ციფრული ბარათით მაშინვე გადაიხდი, ფიზიკურს კი მიიღებ საქართველოში ან იქ, სადაც ცხოვრობ.</p>
      <dl className={x.facts}>
        {cardFacts.map(f => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
      </dl>
      <div className={x.actions}>
        <a className="action" href="#mycredo">შეუკვეთე Mycredo-ში</a>
        <a className={x.link} href={CARD_URL} target="_blank" rel="noreferrer">ღირებულება და პირობები</a>
      </div>
    </div>
    <div className={x.cardStage}>
      <BankCard3D><div className="bank-card-art"><ArtStage width={244} height={387}><CardArt /></ArtStage></div></BankCard3D>
    </div>
  </div>;
}
