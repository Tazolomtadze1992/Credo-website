'use client';

// Review only (?app=between): where the Mycredo banner stands, between loans and products or after them.
import { useReview } from '../grid/review';

export default function AppPlace({ at, children }) { return useReview().app === at ? children : null; }
