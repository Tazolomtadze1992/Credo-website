'use client';

// Review only: how a field looks in the booking form. Remove with the designs that lose.
import { useDialKit } from 'dialkit';
import { useEffect, useRef, useState } from 'react';
import { FIELDS, getReview, setReview } from './review';

export default function BookingPanel() {
  const [initial] = useState(getReview);
  const { fields } = useDialKit('Booking form', { fields: { type: 'select', options: FIELDS, default: initial.field } }, { id: 'booking-form' });
  const before = useRef(initial.field);
  useEffect(() => {
    if (before.current === fields) return;
    before.current = fields;
    setReview({ field: fields });
    const section = document.getElementById('booking'), { top, bottom } = section.getBoundingClientRect();
    if (top > window.innerHeight * .6 || bottom < window.innerHeight * .3) section.scrollIntoView();
  }, [fields]);
  return null;
}
