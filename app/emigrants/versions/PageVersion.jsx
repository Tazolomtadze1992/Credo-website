'use client';

// Review only: versions of the page's look, by address (?version=before). Each is one stylesheet in this folder that works
// while <html data-version="…"> names it. now.css is the default, the picks of 16 Dec 2026; "Before" is the page with none
// of them. Once it is final, move now.css into the sections' own styles and remove this folder, VERSIONS in
// ../grid/review.jsx and the data-ui markers.
import { useLayoutEffect } from 'react';
import { useReview } from '../grid/review';
import './now.css';
import './shift-nudge.css';
import './interface-craft.css';
import './claude.css';
import './fable.css';

export default function PageVersion() {
  const { version } = useReview();
  useLayoutEffect(() => {
    document.documentElement.dataset.version = version;
    return () => { delete document.documentElement.dataset.version; };
  }, [version]);
  return null;
}
