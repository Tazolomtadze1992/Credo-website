'use client';

// DialKit and the two measuring views (DialPanels.jsx), in the browser only.
import dynamic from 'next/dynamic';

const DialPanels = dynamic(() => import('./DialPanels'), { ssr: false });
export default function Dials(props) { return <DialPanels {...props} />; }
