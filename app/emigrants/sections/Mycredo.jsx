'use client';

// The Mycredo banner, its ribbon in the colour of the page's theme. The orange one is made from the blue by scripts/orange-fold.mjs.
import AppShowcase from '../../../components/AppShowcase';
import { useTheme } from '../grid/theme';

const RIBBON = { blue: 'blue-fold-v1', orange: 'orange-fold-v1' };

export default function Mycredo({ className }) {
  return <AppShowcase id="mycredo" title="მართე ფინანსები Mycredo-თი" className={className} switchable={false} background={`/assets/mycredo/app-banner/${RIBBON[useTheme()]}.webp`} />;
}
