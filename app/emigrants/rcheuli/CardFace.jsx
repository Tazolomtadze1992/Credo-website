// The card's front, drawn as vectors, in three layers with the light between them (Card.jsx puts them together):
// CardGround (silver, pattern, chip), CardGlint (the pattern in white, shown only where the light falls), CardMarks (the logos and the stripe).
import { ARROW, BANK, EMBLEM, H, NAME, PLATINUM, VISA, W } from './card-art.mjs';

// two arrows per tile, every second row moved by half a step, as on the real card
function Pattern({ id, fill }) {
  return <pattern id={id} width="46.4" height="58.4" patternUnits="userSpaceOnUse">
    {[[3, 8], [26.2, 37.2]].map(([x, y]) => <path key={y} d={ARROW} transform={`translate(${x} ${y})`} fill={fill} />)}
  </pattern>;
}

// the pattern is strong along the top and gone by the middle
const Fade = ({ id }) => <>
  <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0.1" y2="1">
    <stop offset="0" stopColor="#fff" /><stop offset=".2" stopColor="#fff" stopOpacity=".85" /><stop offset=".56" stopColor="#fff" stopOpacity="0" />
  </linearGradient>
  <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}><rect width={W} height={H} fill={`url(#${id}-fade)`} /></mask>
</>;

const box = { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': true };

export function CardGlint({ className }) {
  return <svg className={className} {...box}>
    <defs><Pattern id="rch-light" fill="#fff" /><Fade id="rch-light" /></defs>
    <rect width={W} height={H} fill="url(#rch-light)" mask="url(#rch-light-mask)" />
  </svg>;
}

export function CardGround({ className }) {
  return <svg className={className} {...box}>
    <defs>
      <linearGradient id="rch-silver" x1="0" y1="0" x2="1" y2=".35">
        <stop offset="0" stopColor="#a3a5a9" /><stop offset=".5" stopColor="#a2a4a8" /><stop offset="1" stopColor="#95979b" />
      </linearGradient>
      <radialGradient id="rch-glow" cx="0" cy="1" r="1" gradientTransform="translate(0 .08) scale(.62 .92)">
        <stop offset="0" stopColor="#d9dadc" /><stop offset=".45" stopColor="#c9cbce" stopOpacity=".55" /><stop offset="1" stopColor="#c2c4c7" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="rch-chip" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b7b4b8" /><stop offset=".28" stopColor="#f3f2f3" /><stop offset=".5" stopColor="#c9c7ca" /><stop offset=".72" stopColor="#f7f7f7" /><stop offset="1" stopColor="#a5a2a7" />
      </linearGradient>
      <Pattern id="rch-dark" fill="#5d6168" /><Fade id="rch-dark" />
    </defs>
    <rect width={W} height={H} fill="url(#rch-silver)" />
    <rect width={W} height={H} fill="url(#rch-glow)" />
    <rect width={W} height={H} fill="url(#rch-dark)" mask="url(#rch-dark-mask)" opacity=".42" />

    {/* the chip */}
    <g transform="translate(201 350)">
      <rect width="210" height="158" rx="27" fill="url(#rch-chip)" />
      <rect x="1" y="1" width="208" height="156" rx="26" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" />
      <g fill="none" stroke="#55555b" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M84 2C68 18 64 38 66 54V104C64 122 70 142 86 156M126 2C142 18 146 38 144 54V104C146 122 140 142 124 156" />
        <path d="M1 54H66M1 104H66M144 54H209M144 104H209" />
      </g>
    </g>
  </svg>;
}

export function CardMarks({ className }) {
  return <svg className={className} {...box}>
    {/* the stripe is matte: above the light, so it stays one flat colour */}
    <rect y="944" width={W} height="56" fill="#003044" />
    <g fill="#fff">
      <g transform="translate(44 46) scale(4.32)">{EMBLEM.map(d => <path key={d.slice(0, 12)} d={d} />)}</g>
      <g transform="translate(201.5 67.2) scale(.371)" fillRule="evenodd">
        {NAME.map(([x, d]) => <path key={x} d={d} transform={`translate(${x} 0)`} />)}
        <path d={BANK} transform="translate(703 278)" />
      </g>
      <path d={VISA} transform="translate(1186.5 -25.5) scale(.497)" />
      <path d={PLATINUM} transform="translate(1336 206) scale(.488)" />
    </g>

    {/* the contactless mark */}
    <g fill="none" stroke="#fff" strokeOpacity=".82" strokeWidth="11" strokeLinecap="round">
      <path d="M1424 403a52 52 0 0 1 0 50" /><path d="M1449 386a88 88 0 0 1 0 84" /><path d="M1474 369a122 122 0 0 1 0 118" /><path d="M1499 352a158 158 0 0 1 0 152" />
    </g>
  </svg>;
}
