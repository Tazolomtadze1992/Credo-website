'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const GlobeDialKit = dynamic(() => import('./GlobeDialKit'), { ssr: false });

/* network: 'georgia' keeps every route to or from Georgia (the emigrants page); 'georgia-close' does too, for its
   big version; the homepage shows the whole world. */
export default function TransferGlobe({ network, theme = 'blue' }) {
  const rootRef = useRef(null), canvasRef = useRef(null), labelRefs = useRef([]), engineRef = useRef(null);
  const [controlsEnabled, setControlsEnabled] = useState(false);
  const framingRef = useRef(null);
  const changeFraming = useCallback(values => {
    framingRef.current = values;
    engineRef.current?.setFraming(values);
  }, []);
  useEffect(() => {
    let disposed = false;
    // DialKit on the emigrants page changed the big globe's size
    const reframe = () => engineRef.current?.setFraming(framingRef.current);
    window.addEventListener('globe-framing', reframe);
    setControlsEnabled(new URLSearchParams(window.location.search).get('globeControls') === '1');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Development-only preview for checking the same reduced-motion branch.
    const forceReduced = process.env.NODE_ENV === 'development' && new URLSearchParams(window.location.search).get('globeMotion') === 'reduce';
    const readPreference = () => {
      const reduce = preference.matches || forceReduced;
      engineRef.current?.setReduced(reduce);
    };
    readPreference(); preference.addEventListener('change', readPreference);
    Promise.all([import('../lib/create-transfer-globe.mjs'), import('../lib/globe-motion.mjs'), import('../lib/globe-colors.mjs')]).then(([{ createTransferGlobe }, { GEORGIA_NETWORK, GEORGIA_CLOSE }, { GLOBE_PALETTES }]) => {
      if (disposed) return;
      engineRef.current = createTransferGlobe({ root: rootRef.current, canvas: canvasRef.current, labels: labelRefs.current, reduced: preference.matches || forceReduced, network: { georgia: GEORGIA_NETWORK, 'georgia-close': GEORGIA_CLOSE }[network] ?? null, tones: GLOBE_PALETTES[theme] });
      if (framingRef.current) engineRef.current.setFraming(framingRef.current);
    });
    return () => { disposed = true; window.removeEventListener('globe-framing', reframe); preference.removeEventListener('change', readPreference); engineRef.current?.dispose(); engineRef.current = null; };
  }, [network, theme]);
  return <><div className="transfer-globe" id="transfer-globe" ref={rootRef} data-globe-state="loading">
    <canvas className="transfer-globe-canvas" ref={canvasRef} aria-hidden="true" />
    <div className="transfer-globe-labels" aria-hidden="true">
      {[0, 1, 2, 3].map(i => <div className="transfer-label" key={i} ref={el => { labelRefs.current[i] = el; }}><span className="transfer-flag"><img src="/assets/globe/flags/ge.svg" alt="" /></span><span className="transfer-label-text"><span data-amount>₾250</span><span data-currency>GEL</span></span></div>)}
    </div>
  </div>{controlsEnabled && <GlobeDialKit onFramingChange={changeFraming} />}</>;
}
