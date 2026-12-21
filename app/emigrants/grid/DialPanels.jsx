'use client';

// The Swiss grid's panel. The page's design and the buttons' test (../buttons) are put away like the older panels (colours, type, spacing, globe, hero button …) are put away, their
// defaults are in the CSS; /emigrants?dials=all brings them back. Shift + G and Shift + F work with or without them.
import { DialRoot } from 'dialkit';
import 'dialkit/styles.css';
import ButtonPanel from '../buttons/ButtonPanel';
import ColumnsView from './ColumnsView';
import GlobePanel from './GlobePanel';
import HeroButtonPanel from './HeroButtonPanel';
import HeroPanel from './HeroPanel';
import LayoutPanel from './LayoutPanel';
import SpacePanel from './SpacePanel';
import SpacingView from './SpacingView';
import ThemePanel from './ThemePanel';
import TypePanel from './TypePanel';
import VersionPanel, { SwissOnly } from './VersionPanel';
import WidthPanel from './WidthPanel';

export default function DialPanels({ onDesign, onLooks, onTheme, onButtons }) {
  // loaded in the browser only (Dials.jsx), so the address is there
  const all = new URLSearchParams(location.search).get('dials') === 'all';
  return <>
    {/* Page and Buttons put away on 21 Dec 2026 (his word: "for now"); ?dials=all shows them again */}
    {all ? <VersionPanel onDesign={onDesign} onLooks={onLooks} /> : <SwissOnly onDesign={onDesign} onLooks={onLooks} />}
    {all && <><ButtonPanel onButtons={onButtons} /><ThemePanel onTheme={onTheme} /><HeroButtonPanel /><HeroPanel /><GlobePanel /><LayoutPanel /><WidthPanel /><SpacePanel /><TypePanel /></>}
    <ColumnsView />
    <SpacingView />
    <DialRoot position="bottom-right" theme="light" productionEnabled />
  </>;
}
