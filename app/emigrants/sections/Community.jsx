// The emigrants' group on Facebook, the last section before the footer. In all three designs; the words picked from ten looks (22 Dec 2026).
// The title and the reasons are the bank's, only with ჯგუფი everywhere, like the button, not თემი. Left out from its wireframe: four faces that would pass for real members, and a small note.
// The picture is a phone with the group's notifications (../community/Notices.jsx), instead of a photo of a woman on a call: “people don't browse facebook with calling” (23 Dec 2026).
// Stand-in: the button opens the bank's Facebook page until there is a link to the group.
import Button from '../../../components/Button';
import SectionHeading from '../../../components/SectionHeading';
import { CheckFilled } from '../../../components/icons';
import Notices from '../community/Notices';
import { FACEBOOK_URL } from '../emigrants-data.mjs';
import s from './community.module.css';

const REASONS = ['გაუზიარე გამოცდილება სხვა ემიგრანტებს', 'დასვი კითხვები და მიიღე პასუხი ჯგუფისგან', 'გაეცანი კრედო ბანკის სიახლეებს პირველმა'];
const LOGO = 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.350 9.101 11.647Z';

const Logo = props => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d={LOGO} /></svg>;

export default function Community({ className }) {
  return <section className={`${className} ${s.community}`} id="community" aria-labelledby="community-heading">
    <div>
      <Logo className={s.logo} width={72} height={72} />
      <SectionHeading id="community-heading" title="შემოუერთდი კრედოს ემიგრანტთა ჯგუფს Facebook-ზე" alone />
      <ul className={s.reasons}>{REASONS.map(text => <li key={text}><CheckFilled />{text}</li>)}</ul>
      <Button href={FACEBOOK_URL} target="_blank" rel="noreferrer">შემოუერთდი ჯგუფს</Button>
    </div>
    <div className={s.picture}><Notices /></div>
  </section>;
}
