"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { measureSpacing } from "./measure-spacing.mjs";
import g from "./GridOverlays.module.css";

/* Design aids from Credo-website's /emigrants (app/emigrants/grid): Shift + G lays the page's 12 columns over it, Shift + F
   draws every distance on the page. Each stays on over a reload, until the browser tab closes. There they are DialKit
   switches; here the keys alone turn them on and off. */

/* A switch kept in sessionStorage, turned with Shift and a letter. `code` is the key's place, so it works with the Georgian
   keyboard too. Not while you type. */
function useShiftToggle(code, key) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(sessionStorage.getItem(key) === "1");
    function toggle(event) {
      if (event.code !== code || !event.shiftKey || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if ((event.target )?.closest?.("input,textarea,select,[contenteditable=true]")) return;
      event.preventDefault();
      setOn((was) => {
        sessionStorage.setItem(key, was ? "0" : "1");
        return !was;
      });
    }
    window.addEventListener("keydown", toggle);
    return () => window.removeEventListener("keydown", toggle);
  }, [code, key]);
  return on;
}

function Bands() {
  const [bands, setBands] = useState([]);
  useEffect(() => {
    let last = "";
    // tabs, maps and animations all move things, so it looks again a few times a second and draws only what changed
    const look = () => {
      const next = measureSpacing(document.querySelector("main")) ;
      const key = JSON.stringify(next);
      if (key !== last) {
        last = key;
        setBands(next);
      }
    };
    look();
    const timer = setInterval(look, 300);
    return () => clearInterval(timer);
  }, []);
  return createPortal(
    <div className={g.layer} data-spacing aria-hidden="true">
      {bands.map(({ value, ...box }, i) => (
        <span key={i} className={g.band} style={box}>
          <b>{value}</b>
        </span>
      ))}
    </div>,
    document.body,
  );
}

export default function GridOverlays() {
  const columns = useShiftToggle("KeyG", "expats-columns");
  const spacing = useShiftToggle("KeyF", "expats-spacing");
  return (
    <>
      {columns && (
        <div className={g.columns} data-columns aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      )}
      {spacing && <Bands />}
    </>
  );
}
