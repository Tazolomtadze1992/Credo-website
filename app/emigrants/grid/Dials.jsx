'use client';

// DialKit while the page is being tuned: its hero button, the space above the title, globe, last two sections, content width, section spacing, columns, the spacing view, colours and type. Once settled, the numbers go to globals.css and this,
// DialPanels, HeroButtonPanel, HeroPanel, GlobePanel, LayoutPanel, SpacePanel, ColumnsPanel, SpacingPanel, ColourPanel, TypePanel and WidthPanel go away.
import dynamic from 'next/dynamic';

const DialPanels = dynamic(() => import('./DialPanels'), { ssr: false });
export default function Dials() { return <DialPanels />; }
