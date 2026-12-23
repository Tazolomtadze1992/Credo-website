'use client';

// The footer's DialKit panel (FooterPanel.jsx), in the browser only.
import dynamic from 'next/dynamic';

const FooterPanel = dynamic(() => import('./FooterPanel'), { ssr: false });
export default function FooterDial(props) { return <FooterPanel {...props} />; }
