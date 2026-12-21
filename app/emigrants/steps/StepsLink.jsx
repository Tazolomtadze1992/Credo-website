'use client';

// The heading's "დაჯავშნე ვიდეოზარი" link, kept only in the present design: when the steps stand left of the picture
// (DialKit, Swiss grid, Steps) the two buttons under them start the call, so the heading needs no second way to it.
import { useStepsLook } from '../grid/lines';
import BookCall from '../sections/BookCall';

export default function StepsLink() {
  return useStepsLook() ? null : <BookCall link />;
}
