'use client';

// Mobile prototypes in one phone frame: the two menu proposals (a live copy of the homepage, `/?menu=…&embed=1`)
// and the და-ყა-ვი offers page (`/promotions?tab=dayavi&embed=1`), whose filters and offers open as Vaul sheets.
import { useEffect, useRef, useState } from 'react';
import '../dayavi/picker.css';
import './mobile-menu.css';

const SCREEN = { width: 393, height: 852 };
const BEZEL = 12;
const PHONE = { width: SCREEN.width + BEZEL * 2, height: SCREEN.height + BEZEL * 2 };
const PROPOSALS = [
  { id: 'slide', tag: 'A', name: 'Slide-in', text: 'სექცია ცალკე ეკრანზე იხსნება' },
  { id: 'dropdown', tag: 'B', name: 'Dropdown', text: 'სექციები ადგილზე იშლება' },
  { id: 'offers', tag: 'C', name: 'შეთავაზებები', text: 'ფილტრები და აქცია ქვემოდან ამოდის (Vaul), ქვემოთ ჩამოწევით იხურება' },
];
const srcOf = mode => (mode === 'offers' ? '/promotions?tab=dayavi&embed=1' : `/?menu=${mode}&embed=1`);

function StatusBar() {
  return <div className="mm-status" aria-hidden="true">
    <span className="mm-time">9:41</span>
    <span className="mm-icons">
      <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
      <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 2.6c2.2 0 4.2.9 5.7 2.3l1.1-1.1A9.6 9.6 0 0 0 8 1 9.6 9.6 0 0 0 1.2 3.8l1.1 1.1A8.1 8.1 0 0 1 8 2.6Zm0 3.2c1.3 0 2.5.5 3.4 1.3l1.1-1.1A6.4 6.4 0 0 0 8 4.2c-1.7 0-3.3.7-4.5 1.8l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3Zm0 3.2c-.5 0-1 .2-1.3.5L8 11l1.3-1.5A1.9 1.9 0 0 0 8 9Z" /></svg>
      <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="20" height="9" rx="2.5" /><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" opacity=".45" /></svg>
    </span>
  </div>;
}

function Phone({ mode, scale, version }) {
  return <div className="mm-slot" style={{ width: PHONE.width * scale, height: PHONE.height * scale }}>
    <div className="mm-phone" style={{ width: PHONE.width, height: PHONE.height, padding: BEZEL, transform: `scale(${scale})` }}>
      <span className="mm-button mm-button-action" /><span className="mm-button mm-button-up" /><span className="mm-button mm-button-down" /><span className="mm-button mm-button-power" />
      <div className="mm-screen" style={{ width: SCREEN.width, height: SCREEN.height }}>
        <StatusBar />
        <span className="mm-island" aria-hidden="true" />
        {/* Loaded once per reset; later mode switches are posted into the frame so the open drawer keeps its state. */}
        <iframe key={version} title="მობილური პროტოტიპი" src={srcOf(mode)} width={SCREEN.width} height={SCREEN.height - 54} />
        <span className="mm-home" aria-hidden="true" />
      </div>
    </div>
  </div>;
}

export default function MobileMenuShowcase() {
  const [scale, setScale] = useState(1);
  const [mode, setMode] = useState('slide');
  const [loadedMode, setLoadedMode] = useState(null);
  const [version, setVersion] = useState(0);
  const stageRef = useRef(null);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('menu');
    const initial = PROPOSALS.some(p => p.id === requested) ? requested : 'slide';
    setMode(initial);
    setLoadedMode(initial);
  }, []);
  useEffect(() => {
    // Fit the phone to the window height (room for the switcher below), never upscaling.
    const fit = () => {
      const top = stageRef.current?.getBoundingClientRect().top ?? 0;
      setScale(Math.max(.5, Math.min(1, (window.innerHeight - top - 104) / PHONE.height)));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  const choose = id => {
    setMode(id);
    // The offers page is a different page, so switching to or from it reloads the frame.
    if (id === 'offers' || loadedMode === 'offers') { setLoadedMode(id); setVersion(v => v + 1); }
    else stageRef.current?.querySelector('iframe')?.contentWindow?.postMessage({ type: 'credo:menu-mode', mode: id }, window.location.origin);
    const url = new URL(window.location.href);
    url.searchParams.set('menu', id);
    window.history.replaceState(null, '', url);
  };
  const reset = () => { setLoadedMode(mode); setVersion(v => v + 1); };
  const current = PROPOSALS.find(p => p.id === mode);
  return <main className="mm-page">
    <header className="mm-header">
      <h1>{mode === 'offers' ? 'შეთავაზებები მობილურზე' : 'მობილური მენიუ'}</h1>
      <p>{current.tag} · {current.name}: {current.text}</p>
    </header>
    <div ref={stageRef} className="mm-stage">
      {loadedMode && <Phone mode={loadedMode} scale={scale} version={version} />}
    </div>
    <nav className="proto-picker mm-picker" aria-label="მენიუს ვარიანტი">
      {PROPOSALS.map(p => <button key={p.id} type="button" className="proto-picker-item" data-active={p.id === mode ? '' : undefined} aria-pressed={p.id === mode} onClick={() => choose(p.id)}>{p.tag} · {p.name}</button>)}
      <span className="proto-picker-divider" aria-hidden="true" />
      <button type="button" className="proto-picker-item" onClick={reset}>თავიდან</button>
    </nav>
  </main>;
}
