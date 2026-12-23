'use client';

// One page with two switches in DialKit (VersionPanel.jsx, ThemePanel.jsx): its design, as it is, with the lines of the Swiss grid or with the changes the bank asked for (lines.jsx), and its
// colours, blue or orange (theme.jsx). The buttons being tried are in ../buttons. Once both are picked, this file, the two panels and the contexts that lost go away.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Buttons from '../buttons/Buttons';
import Dials from './Dials';
import { setSceneColors } from '../steps/canvas-stage.mjs';
import { CalculatorLook, Design, FIRST_LOOKS, Looks, NavigationLook, RangeLook, TransfersShown } from './lines';
import { Theme } from './theme';

const SECTIONS = ['steps', 'offers', 'transfers', 'loans', 'mycredo', 'products', 'booking', 'community'];

// Where the reader is: the last section whose top has passed the middle of the screen, and where that top stands
function readPlace() {
  const at = SECTIONS.map(id => ({ id, top: document.getElementById(id)?.getBoundingClientRect().top }))
    .filter(x => x.top < innerHeight / 2).sort((a, b) => b.top - a.top)[0];
  return at && { id: at.id, top: Math.max(0, at.top) };
}

// The section a link points at (#community). On a reload the browser goes back to where the reader was instead
function readAnchor() {
  if (performance.getEntriesByType('navigation')[0]?.type === 'reload') return null;
  return location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
}

// CSS reads the theme from <html>, the step scenes from their own list. Nothing fades while the colours change.
function paint(theme) {
  const root = document.documentElement;
  setSceneColors(theme);
  if ((root.dataset.theme ?? 'blue') === theme) return;
  const still = document.createElement('style');
  still.textContent = '*,*::before,*::after{transition:none!important}';
  document.head.append(still);
  if (theme === 'blue') delete root.dataset.theme; else root.dataset.theme = theme;
  getComputedStyle(document.body).color;
  requestAnimationFrame(() => requestAnimationFrame(() => still.remove()));
}

export default function Versions({ children }) {
  const [design, setDesign] = useState('now');
  const [looks, setLooks] = useState(FIRST_LOOKS);
  const [navigation, setNavigation] = useState('ours');
  const [transfers, setTransfers] = useState(false);
  const [range, setRange] = useState('app');
  const [calculator, setCalculator] = useState('big');
  const [theme, setTheme] = useState('blue');
  const [buttons, setButtons] = useState({ look: null, colour: 'var(--blue-500)', tray: true });
  const [ready, setReady] = useState(false); // DialKit has said which design it is
  const place = useRef(null);
  const landBy = useRef();
  const pickDesign = useCallback(version => { place.current = readPlace(); setDesign(version); setReady(true); }, []);
  const pickTheme = useCallback(next => { paint(next); setTheme(next); }, []);
  // the other pages are blue
  useEffect(() => () => paint('blue'), []);

  // The same section stays on the screen, so the three can be compared
  useLayoutEffect(() => {
    const section = place.current && document.getElementById(place.current.id);
    if (section) scrollTo({ top: scrollY + section.getBoundingClientRect().top - place.current.top, behavior: 'instant' });
  }, [design]);

  // The browser glides to a link's section, and the design coming in stops it half way: once it is in, go straight there.
  // DialKit names its default design first and the link's just after, so for a second each design
  // lands there; later than that a change of design is the reader's own.
  useLayoutEffect(() => {
    if (!ready) return;
    landBy.current ??= performance.now() + 1000;
    if (performance.now() < landBy.current) readAnchor()?.scrollIntoView({ behavior: 'instant' });
  }, [design, ready]);

  return <Theme value={theme}><Design value={design}><NavigationLook value={navigation}><Looks value={looks}><TransfersShown value={transfers}><RangeLook value={range}><CalculatorLook value={calculator}><Buttons {...buttons}>{children}</Buttons><Dials onDesign={pickDesign} onNavigation={setNavigation} onLooks={setLooks} onTransfers={setTransfers} onRange={setRange} onCalculator={setCalculator} onTheme={pickTheme} onButtons={setButtons} /></CalculatorLook></RangeLook></TransfersShown></Looks></NavigationLook></Design></Theme>;
}
