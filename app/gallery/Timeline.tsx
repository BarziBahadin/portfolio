"use client";

import { useState, type CSSProperties } from "react";
import { AppIcon } from "@/components/os/icons";
import commits from "@/data/commits.json";
import { background, experiences, projects } from "@/lib/data";
import s from "./gallery.module.css";

const FIRST = 2020;
/** "2024-12" as a number of months since the start of the scale */
const month = (key: string) => (Number(key.slice(0, 4)) - FIRST) * 12 + Number(key.slice(5, 7)) - 1;
const yearOf = (m: number) => FIRST + Math.floor(m / 12);
const keyOf = (m: number) => `${yearOf(m)}-${String((m % 12) + 1).padStart(2, "0")}`;
const say = (m: number, style: "long" | "short" = "long") =>
  new Date(`${keyOf(m)}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: style, year: "numeric", timeZone: "UTC" });

const made = Object.entries(commits as Record<string, Record<string, number>>);
const education = background.find((g) => g.label === "Education")!.items;
const training = background.find((g) => g.label === "Training")!.items;

type Row = { name: string; from: number; to: number; when: string; text?: string };

export default function Timeline({ today }: { today: string }) {
  const now = month(today);
  const months = (yearOf(now) - FIRST + 1) * 12;
  const [at, setAt] = useState(now);

  // `to` is the first month after it ended
  const rows: Row[] = [
    { name: "My own projects", from: month(made.map(([day]) => day).sort()[0]), to: now + 1, when: "" },
    ...experiences.map((job) => ({
      name: job.title, from: month(job.start), to: job.end ? month(job.end) : now + 1, text: job.summary,
      when: `${job.company}, ${job.startLabel ?? say(month(job.start), "short")} to ${job.end ? say(month(job.end), "short") : "now"}`,
    })),
    { name: education[0], from: 0, to: month("2023-01"), when: `${education[1]}, ${education[2]}` },
  ];
  const active = rows.filter((r) => r.from <= at && at < r.to);
  const counts = new Map<string, number>();
  for (const [day, by] of made) if (day.startsWith(keyOf(at))) for (const [slug, n] of Object.entries(by)) counts.set(slug, (counts.get(slug) ?? 0) + n);
  const built = projects.filter((p) => counts.get(p.slug)).sort((a, b) => counts.get(b.slug)! - counts.get(a.slug)!);
  const courses = training.filter((t) => t.endsWith(`, ${yearOf(at)}`)).map((t) => t.replace(/, \d{4}$/, ""));

  const put = (m: number) => setAt(Math.max(0, Math.min(now, m)));
  const pointed = (e: React.MouseEvent, box: Element) => {
    const { left, width } = box.getBoundingClientRect();
    return Math.floor(((e.clientX - left) / width) * months);
  };

  return (
    <>
      <div className={s.time} style={{ "--months": months } as CSSProperties}>
        <div className={s.years} aria-hidden="true">
          {Array.from({ length: months / 12 }, (_, i) => <span key={i}>{FIRST + i}</span>)}
        </div>
        <input
          className={s.scrub} type="range" min={0} max={months - 1} value={at} aria-label="Month" aria-valuetext={say(at)}
          onChange={(e) => put(Number(e.target.value))}
        />
        <i className={s.needle} style={{ left: `${((at + 0.5) / months) * 100}%` }} />
        <ul className={s.rows} onClick={(e) => put(pointed(e, e.currentTarget))}>
          {rows.map((r) => (
            <li key={r.name}>
              <button
                className={s.bar}
                aria-pressed={active.includes(r)}
                data-late={r.from > months * 0.55}
                style={{ left: `${(r.from / months) * 100}%`, width: `${((r.to - r.from) / months) * 100}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  // The keyboard has no position, so it goes to the middle of the job
                  const m = e.detail ? pointed(e, e.currentTarget.closest("ul")!) : Math.floor((r.from + r.to) / 2);
                  put(Math.max(r.from, Math.min(r.to - 1, m)));
                }}
              >
                <span>{r.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.then} aria-live="polite">
        <h3>{say(at)}</h3>
        <ul>
          {active.filter((r) => r.when).map((r) => (
            <li key={r.name}>
              <h4>{r.name}</h4>
              <p className={s.soft}>{r.when}</p>
              {r.text && <p>{r.text}</p>}
            </li>
          ))}
          {built.length > 0 && (
            <li>
              <h4>Building my own projects</h4>
              <p className={s.made}>{built.map((p) => <span key={p.slug}><AppIcon id={p.slug} />{p.name}, {counts.get(p.slug)} {counts.get(p.slug) === 1 ? "commit" : "commits"}</span>)}</p>
            </li>
          )}
          {courses.length > 0 && <li><h4>Courses in {yearOf(at)}</h4><p>{courses.join(", ")}</p></li>}
        </ul>
      </div>
    </>
  );
}
