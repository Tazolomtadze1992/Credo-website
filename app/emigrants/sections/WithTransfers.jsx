'use client';

// Transfers and currency rates, on the page or not (DialKit, Section 3). Only Variant 3 can hide them.
import { useTransfersShown } from '../grid/lines';

export default function WithTransfers({ children }) { return useTransfersShown() ? children : null; }
