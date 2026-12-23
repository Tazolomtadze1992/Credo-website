'use client';

// The hero's second button, straight down to the booking form, the same as under the steps (Steps.jsx). Only in Variant 3
// (DialKit, Page, Design); his own two keep the one button.
import Button from '../../../components/Button';
import { useAsked } from '../grid/lines';

export default function HeroRequest() {
  return useAsked() ? <Button variant="secondary" href="#booking">მოითხოვე ვიდეოზარი</Button> : null;
}
