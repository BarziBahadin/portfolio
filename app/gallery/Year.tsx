"use client";

import { useRef, useState } from "react";
import commits from "@/data/commits.json";
import s from "./gallery.module.css";

type Entry = { slug: string; name: string; tint: string };
const days = commits as Record<string, Record<string, number>>;
const DAY = 86_400_000;
const FROM = Date.UTC(2026, 2, 1); // a Sunday, just before the first commit
const TO = Date.UTC(2026, 11, 31);
const dates = Array.from({ length: (TO - FROM) / DAY + 1 }, (_, i) => {
  const d = new Date(FROM + i * DAY);
  return { key: d.toISOString().slice(0, 10), date: d, week: Math.floor(i / 7), row: i % 7 };
});
const WEEKS = dates[dates.length - 1].week + 1;
const say = (d: Date, options: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

/** The project's own hue, at the lightness a lit or shaded face needs */
const face = (tint: string, light: number) => {
  const [, chroma, hue] = tint.match(/[\d.]+/g)!.map(Number);
  return `oklch(${light} ${(chroma * 0.95).toFixed(3)} ${hue})`;
};

const PITCH = Math.sin((33 * Math.PI) / 180);
const RISE = Math.cos((33 * Math.PI) / 180);
const LIMIT = 18;

type Look = { projects: Entry[]; yaw: number; only: string | null; picked: string | null };

/** Weeks `a` to `b` of the year as blocks on a tray, seen from above at an angle */
function Tray({ a, b, unit, projects, yaw, only, picked, className }: Look & { a: number; b: number; unit: number; className: string }) {
  const turn = (yaw * Math.PI) / 180;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const span = b - a;
  const at = (x: number, y: number, z = 0): [number, number] => {
    const X = (x - a - span / 2) * unit;
    const Y = (y - 3.5) * unit;
    return [X * cos + Y * sin, (-X * sin + Y * cos) * PITCH - z * RISE];
  };
  const poly = (...p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const shown = dates.filter((d) => d.week >= a && d.week < b);
  const m = 0.45; // tray margin
  const deep = unit * 0.55;
  const near = sin < 0 ? b + m : a - m; // the end turned towards the visitor
  const tall = unit * 0.48 * Math.sqrt(223) * RISE;
  const w = (span + 2) * unit;
  const down = ((span / 2 + m) * Math.sin((LIMIT * Math.PI) / 180) + 4) * unit * PITCH + unit * 1.9;
  const top = 4 * unit * PITCH + tall + unit * 0.5;

  const blocks = shown
    .filter((d) => days[d.key])
    .map((d) => ({ ...d, depth: at(d.week, d.row)[1] }))
    .sort((p, q) => p.depth - q.depth);

  return (
    <svg className={className} viewBox={`${-w / 2} ${-top} ${w} ${top + down}`} aria-hidden="true">
      <polygon className={s.trayShade} points={poly(at(a - 0.2, 8.2, -deep), at(b + 1.2, 8.2, -deep), at(b + 1.2, 0.6, -deep), at(a - 0.2, 0.6, -deep))} />
      <polygon className={s.trayFront} points={poly(at(a - m, 7 + m), at(b + m, 7 + m), at(b + m, 7 + m, -deep), at(a - m, 7 + m, -deep))} />
      <polygon className={s.trayEnd} points={poly(at(near, -m), at(near, 7 + m), at(near, 7 + m, -deep), at(near, -m, -deep))} />
      <polygon className={s.trayTop} points={poly(at(a - m, -m), at(b + m, -m), at(b + m, 7 + m), at(a - m, 7 + m))} />
      {shown.map((d) => (
        <polygon key={d.key} data-day={d.key} className={s.cell} data-odd={d.date.getUTCMonth() % 2 === 1}
          points={poly(at(d.week + 0.08, d.row + 0.08), at(d.week + 0.92, d.row + 0.08), at(d.week + 0.92, d.row + 0.92), at(d.week + 0.08, d.row + 0.92))} />
      ))}
      {shown.filter((d) => d.date.getUTCDate() === 1).map((d) => {
        const [x, y] = at(d.week + 0.1, 7 + m, -deep);
        return <text key={d.key} className={s.month} x={x} y={y + unit * 0.95} fontSize={unit * 0.62}>{say(d.date, { month: "short" })}</text>;
      })}
      {blocks.map((d) => {
        const made = projects.filter((p) => days[d.key][p.slug]);
        const total = made.reduce((sum, p) => sum + days[d.key][p.slug], 0);
        const height = unit * 0.48 * Math.sqrt(total) + unit * 0.12;
        const [x0, x1, y0, y1] = [d.week + 0.1, d.week + 0.9, d.row + 0.1, d.row + 0.9];
        const x = sin < 0 ? x1 : x0;
        let z = 0;
        return (
          <g key={d.key} data-day={d.key} className={s.block} data-picked={picked === d.key}>
            {made.map((p) => {
              const from = z;
              z += (height * days[d.key][p.slug]) / total;
              const off = only !== null && only !== p.slug;
              const paint = (light: number) => (off ? undefined : face(p.tint, light));
              return (
                <g key={p.slug} data-off={off}>
                  <polygon points={poly(at(x, y0, from), at(x, y1, from), at(x, y1, z), at(x, y0, z))} style={{ fill: paint(0.52) }} />
                  <polygon points={poly(at(x0, y1, from), at(x1, y1, from), at(x1, y1, z), at(x0, y1, z))} style={{ fill: paint(0.63) }} />
                  <polygon points={poly(at(x0, y0, z), at(x1, y0, z), at(x1, y1, z), at(x0, y1, z))} style={{ fill: paint(0.79) }} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

export default function Year({ projects }: { projects: Entry[] }) {
  const [only, setOnly] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [yaw, setYaw] = useState(-11);
  const drag = useRef<{ x: number; yaw: number } | null>(null);

  const total = (slug: string) => Object.values(days).reduce((sum, day) => sum + (day[slug] ?? 0), 0);
  const all = projects.reduce((sum, p) => sum + total(p.slug), 0);
  const shown = [...projects].sort((a, b) => total(b.slug) - total(a.slug));
  const tell = (key: string) =>
    `${say(new Date(key), { day: "numeric", month: "long" })}: ${projects.filter((p) => days[key][p.slug]).map((p) => `${p.name} ${days[key][p.slug]}`).join(", ")}`;
  const pick = (target: EventTarget) => {
    const key = (target as Element).closest<SVGElement>("[data-day]")?.dataset.day;
    setPicked(key && days[key] ? key : null);
  };
  const look = { projects, yaw, only, picked };

  return (
    <section id="commits" className={s.section}>
      <h2>{all} commits in 2026</h2>
      <p className={s.soft}>Each block is a day, and a taller block means more commits. Drag to turn the year.</p>
      <div
        className={s.year}
        onPointerDown={(e) => { drag.current = { x: e.clientX, yaw }; pick(e.target); }}
        onPointerMove={(e) => {
          if (!drag.current || !e.buttons) return pick(e.target);
          if (Math.abs(e.clientX - drag.current.x) < 5) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setYaw(Math.max(-LIMIT, Math.min(LIMIT, drag.current.yaw - (e.clientX - drag.current.x) / 9)));
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setPicked(null); }}
      >
        <Tray {...look} a={0} b={WEEKS} unit={28} className={s.whole} />
        <Tray {...look} a={0} b={22} unit={28} className={s.half} />
        <Tray {...look} a={22} b={WEEKS} unit={28} className={s.half} />
      </div>
      <div className={s.readout}>
        <p>{picked ? tell(picked) : "Point at a block to see its day."}</p>
        <label>
          Turn
          <input type="range" min={-LIMIT} max={LIMIT} step={1} value={Math.round(yaw)} onChange={(e) => setYaw(Number(e.target.value))} />
        </label>
      </div>
      <div className={s.legend} role="group" aria-label="Show one project">
        {shown.map((p) => (
          <button key={p.slug} aria-pressed={only === p.slug} onClick={() => setOnly(only === p.slug ? null : p.slug)}>
            <i style={{ background: face(p.tint, 0.63) }} />{p.name} <span>{total(p.slug)}</span>
          </button>
        ))}
      </div>
      <ul className="sr">{Object.keys(days).map((key) => <li key={key}>{tell(key)}</li>)}</ul>
    </section>
  );
}
