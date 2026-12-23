'use client';

// The page's design (Swiss grid or before it) and the Swiss grid's panel. The buttons' test (../buttons) are put away like the older panels (colours, type, spacing, globe, hero button …) are put away, their
// defaults are in the CSS; /emigrants?dials=all brings them back. Shift + G and Shift + F work with or without them.
import { DialRoot } from 'dialkit';
import 'dialkit/styles.css';
import { useState } from 'react';
import DialTips from '../../../components/DialTips';
import ButtonPanel from '../buttons/ButtonPanel';
import ColumnsView from './ColumnsView';
import { TIPS } from './dial-tips.mjs';
import GlobePanel from './GlobePanel';
import HeroButtonPanel from './HeroButtonPanel';
import HeroPanel from './HeroPanel';
import LayoutPanel from './LayoutPanel';
import { readLink } from './share-link.mjs';
import SpacePanel from './SpacePanel';
import SpacingView from './SpacingView';
import ThemePanel from './ThemePanel';
import TypePanel from './TypePanel';
import VersionPanel from './VersionPanel';
import WidthPanel from './WidthPanel';

export default function DialPanels({ onDesign, onNavigation, onLooks, onTransfers, onRange, onCalculator, onTheme, onButtons }) {
  useState(readLink); // once, before the panels below look for their saved picks
  // loaded in the browser only (Dials.jsx), so the address is there
  const all = new URLSearchParams(location.search).get('dials') === 'all';
  return <>
    {/* Page is back (21 Dec 2026) to flip to the design before the Swiss grid; Buttons stays put away, ?dials=all shows it */}
    <VersionPanel onDesign={onDesign} onNavigation={onNavigation} onLooks={onLooks} onTransfers={onTransfers} onRange={onRange} onCalculator={onCalculator} />
    {all && <><ButtonPanel onButtons={onButtons} /><ThemePanel onTheme={onTheme} /><HeroButtonPanel /><HeroPanel /><GlobePanel /><LayoutPanel /><WidthPanel /><SpacePanel /><TypePanel /></>}
    <ColumnsView />
    <SpacingView />
    <DialRoot position="bottom-right" theme="light" productionEnabled />
    <DialTips tips={TIPS} />
  </>;
}
