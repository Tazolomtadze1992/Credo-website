'use client';

// The DialKit switch between the two phone versions (PhonePanel.jsx), in the browser only.
import dynamic from 'next/dynamic';
import './phone-version.css'; // here and not in the panel: it has to be there for the first paint

const PhonePanel = dynamic(() => import('./PhonePanel'), { ssr: false });
export default function PhoneDial() { return <PhonePanel />; }
