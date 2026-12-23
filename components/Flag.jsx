// A country's or a currency's flag, 22 by 15. The name stands beside it, so the picture has no words of its own.
// The flags are from country-flag-icons (MIT, public/assets/globe/flags/LICENSE.txt) and the globe's own set.
//   <Flag id="gr" />   <Flag src="/assets/emigrants/flag-eu.svg" />
import f from './Flag.module.css';

export default function Flag({ id, src = `/assets/globe/flags/${id}.svg` }) { return <img className={f.flag} src={src} alt="" width="22" height="15" />; }
