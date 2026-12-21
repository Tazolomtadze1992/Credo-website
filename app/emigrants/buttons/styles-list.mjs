// Four buttons by Eduard Bodak (100 Buttons, x.com/eduardbodak), redrawn here from his posts with our sizes, type and colours.
// The number is his. Nine more were tried and removed on 18 Dec 2026. `kinds`: the versions his post shows, for the tray.
export const KINDS = {
  text: ['Button', { kind: 'fill' }], alt: ['Second', { kind: 'soft' }], long: ['Long', { kind: 'fill', long: true }],
  left: ['Icon left', { kind: 'fill', side: 'left' }], icon: ['Icon', { kind: 'fill', side: 'only' }], withIcon: ['With icon', { kind: 'fill', side: 'left' }],
  noIcon: ['No icon', { kind: 'fill', side: 'none' }], round: ['Round', { kind: 'fill', shape: 'round' }],
  link: ['Link', { kind: 'link' }],
};
export const STYLES = [
  { id: 'centre', label: '013 Fills from the centre', kinds: ['text', 'alt', 'long', 'link'] },
  { id: 'swap', label: '014 Icon circle swaps', kinds: ['text', 'alt', 'long', 'left', 'icon', 'link'] },
  { id: 'flip', label: '034 Flips over', kinds: ['text', 'alt', 'long', 'withIcon', 'link'] },
  { id: 'capsule', label: '034 Flips over, round', kinds: ['text', 'alt', 'long', 'withIcon', 'link'] },
  { id: 'roll', label: '043 Rolls up, icon turns', kinds: ['text', 'alt', 'long', 'round', 'noIcon', 'link'] },
];
