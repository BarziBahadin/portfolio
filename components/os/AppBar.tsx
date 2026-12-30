"use client";

import { useEffect } from "react";
import { AppIcon, Line } from "./icons";
import PlaceLink from "./PlaceLink";
import { PLACES, useTravel } from "./travel";
import s from "./appbar.module.css";

/** The strip of BarziOS that stays at the top of Gallery and Kilim, with the way back */
export default function AppBar({ place }: { place: (typeof PLACES)[number]["id"] }) {
  const travel = useTravel();
  useEffect(() => {
    const keys = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) travel("os"); };
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  }, [travel]);

  return (
    <nav className={s.bar} data-place={place} aria-label="BarziOS">
      <PlaceLink to="os" className={s.back} title="Back to the desktop (Esc)"><Line name="back" /><AppIcon id="about" /><span><span className={s.more}>Back to </span>Desktop</span></PlaceLink>
      <ul>
        {PLACES.map((p) => (
          <li key={p.id}>
            <PlaceLink to={p.id} data-icon={p.id} aria-current={p.id === place ? "page" : undefined}><AppIcon id={p.id} /><span>{p.name}</span></PlaceLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
