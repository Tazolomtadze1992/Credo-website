'use client';

// DialKit while the page is being tuned: its colours and its type. Once settled, the numbers go to globals.css and this,
// DialPanels, ColourPanel and TypePanel go away.
import dynamic from 'next/dynamic';

const DialPanels = dynamic(() => import('./DialPanels'), { ssr: false });
export default function Dials() { return <DialPanels />; }
