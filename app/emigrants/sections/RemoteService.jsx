// Service at a distance (spec #2): the animated three steps (passed in as children, with the booking button under
// the list), then short video guides and what to have ready. Existing customers get one line under the button
// instead of a separate path: everything they need is the same video call or Mycredo.
import ProductIcon from '../products/ProductIcon';
import { documents, videoGuides } from '../emigrants-data.mjs';
import x from './sections.module.css';

function Play() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>;
}

export default function RemoteService({ children }) {
  return <div className={x.remote}>
    {children}
    <div className={x.remoteExtras}>
      <div>
        <h3 className={x.extraTitle}>ვიდეოინსტრუქციები</h3>
        <ul className={x.videos}>
          {videoGuides.new.map(v => <li key={v.title}><a href={v.href} target="_blank" rel="noreferrer">
            <span className={x.poster} aria-hidden="true"><span className={x.play}><Play /></span><span className={x.length}>{v.length}</span></span>
            <span className={x.videoTitle}>{v.title}<span className={x.srOnly}> · {v.length} წუთი, იხსნება Facebook-ზე</span></span>
          </a></li>)}
        </ul>
      </div>
      <div className={x.docs}>
        <h3 className={x.extraTitle}>რა დაგჭირდება</h3>
        <ul>{documents.new.map(d => <li key={d}><ProductIcon kind="check" size={18} />{d}</li>)}</ul>
      </div>
    </div>
  </div>;
}
