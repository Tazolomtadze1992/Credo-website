'use client';

// The hero's globe: the original by default, or the big one when DialKit asks for it (GlobePanel.jsx).
// If the big one is dropped: use TransferGlobe in page.jsx again, and remove this folder, GlobePanel.jsx, GEORGIA_CLOSE in
// lib/globe-motion.mjs, and --globe-radius and `facing` in lib/create-transfer-globe.mjs.
import { useEffect, useState } from 'react';
import TransferGlobe from '../../../components/TransferGlobe';
import big from './big-globe.module.css';

export default function HeroGlobe({ className }) {
  const [version, setVersion] = useState('original');
  useEffect(() => {
    const change = event => setVersion(event.detail);
    window.addEventListener('hero-globe', change);
    return () => window.removeEventListener('hero-globe', change);
  }, []);
  // The key starts the globe again, as the two turn differently
  return version === 'big'
    ? <div key="big" className={big.stage}><TransferGlobe network="georgia-close" /></div>
    : <div key="original" className={className}><TransferGlobe network="georgia" /></div>;
}
