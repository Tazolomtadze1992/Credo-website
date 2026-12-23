/* Line icons for the products list, from Credo-website's app/emigrants/products/ProductIcon.jsx, plus four of our own
   (exchange, video, phone, pin) drawn in the same 24-grid and 1.4 stroke. Each is split into named parts so CSS can
   move one piece on hover (ProductsList.module.css, "icon motion"). */
const PARTS = {
  remittance: [["arrow", <path d="M4 12h12M12 8l4 4-4 4" />], ["bar", <path d="M20 5v14" />]],
  transfer: [["top", <path d="M4 8h14l-3-3" />], ["bottom", <path d="M20 16H6l3 3" />]],
  deposit: [["roof", <path d="M3 10l9-6 9 6" />], ["base", <path d="M5 10h14v9H5z" />], ["slot", <path d="M9 14h6" />]],
  card: [["body", <rect x="3" y="5" width="18" height="14" rx="3" />], ["stripe", <path d="M3 10h18" />], ["digits", <path d="M7 15h4" pathLength="1" />]],
  home: [["roof", <path d="m3 11 9-8 9 8" />], ["walls", <path d="M5 10v11h14V10" />], ["door", <path d="M10 21v-6h4v6" />]],
  loan: [["ring", <circle cx="12" cy="12" r="8" />], ["coin", <path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8m0 8v1.5" />]],
  shield: [["body", <path d="M12 3 5 6v5.5c0 4.3 2.9 8 7 9.5 4.1-1.5 7-5.2 7-9.5V6z" />], ["cross", <path d="M12 9v6M9 12h6" />]],
  split: [["a", <rect x="3" y="6" width="5" height="12" rx="1.5" />], ["b", <rect x="9.5" y="6" width="5" height="12" rx="1.5" />], ["c", <rect x="16" y="6" width="5" height="12" rx="1.5" />]],
  exchange: [["top", <path d="M5 10a7 7 0 0 1 12.5-3.5M18 3v4h-4" />], ["bottom", <path d="M19 14a7 7 0 0 1-12.5 3.5M6 21v-4h4" />]],
  video: [["body", <rect x="3" y="6" width="13" height="12" rx="2.5" />], ["lens", <path d="m16 10.5 5-3v9l-5-3" />]],
  phone: [["body", <rect x="6" y="2.5" width="12" height="19" rx="3" />], ["bar", <path d="M10.5 18.5h3" />]],
  pin: [["drop", <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />], ["dot", <circle cx="12" cy="9.5" r="2.5" />]],
  arrow: [["shaft", <path d="M5 12h14M13 6l6 6-6 6" />]],
} ;

export default function ProductIcon({ kind, size = 24, className }) {
  return (
    <svg className={className} data-kind={kind} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PARTS[kind].map(([part, shape]) => (
        <g key={part} data-part={part}>
          {shape}
        </g>
      ))}
    </svg>
  );
}
