'use client';

// The hero's second button, down to the offers. Only in Variant 3 (DialKit, Page, Design); his own two keep the one button.
import Button from '../../../components/Button';
import { useAsked } from '../grid/lines';

export default function HeroOffers() {
  return useAsked() ? <Button variant="secondary" href="#offers">ნახე შეთავაზებები</Button> : null;
}
