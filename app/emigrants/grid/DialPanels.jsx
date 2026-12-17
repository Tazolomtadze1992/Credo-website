'use client';

import { DialRoot } from 'dialkit';
import 'dialkit/styles.css';
import ColourPanel from './ColourPanel';
import ColumnsPanel from './ColumnsPanel';
import GlobePanel from './GlobePanel';
import HeroButtonPanel from './HeroButtonPanel';
import HeroPanel from './HeroPanel';
import LayoutPanel from './LayoutPanel';
import SpacePanel from './SpacePanel';
import SpacingPanel from './SpacingPanel';
import TypePanel from './TypePanel';
import WidthPanel from './WidthPanel';

export default function DialPanels() {
  return <>
    <HeroButtonPanel />
    <HeroPanel />
    <GlobePanel />
    <LayoutPanel />
    <WidthPanel />
    <SpacePanel />
    <ColumnsPanel />
    <SpacingPanel />
    <ColourPanel />
    <TypePanel />
    <DialRoot position="bottom-right" theme="light" defaultOpen={false} productionEnabled />
  </>;
}
