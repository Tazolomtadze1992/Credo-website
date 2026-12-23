"use client";

import { useEffect, useState } from "react";

const DAY = 86_400_000;

/* Whole days from today to the offer's last day, both in Tbilisi time (UTC+4) */
function daysLeft(end, now) {
  const today = Math.floor((now + 4 * 3_600_000) / DAY);
  const last = Math.floor(Date.parse(`${end}T00:00:00Z`) / DAY);
  return last - today;
}

/* Worded as on Credo-website's /promotions: "დარჩა 13 დღე", the last two days by name */
function wording(days) {
  if (days < 0) return "დასრულდა";
  if (days === 0) return "დღეს სრულდება";
  if (days === 1) return "ხვალ სრულდება";
  return `დარჩა ${days} დღე`;
}

/* The page is built ahead of time, so the count is made in the browser, from today's date;
   until then it is made from the build's date and the browser corrects it. */
export default function DaysLeft({ end, className, icon }) {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(Date.now()), []);
  const days = daysLeft(end, now ?? Date.now());
  return (
    <span className={className} data-urgent={(days >= 0 && days <= 3) || undefined}>
      {icon}
      <span suppressHydrationWarning>{wording(days)}</span>
    </span>
  );
}
