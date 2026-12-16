'use client';

import { DialRoot } from 'dialkit';
import 'dialkit/styles.css';
import ColourPanel from './ColourPanel';
import TypePanel from './TypePanel';

export default function DialPanels() {
  return <>
    <ColourPanel />
    <TypePanel />
    <DialRoot position="bottom-right" theme="light" defaultOpen={false} productionEnabled />
  </>;
}
