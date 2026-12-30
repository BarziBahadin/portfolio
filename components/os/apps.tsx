"use client";

import PlaceLink from "./PlaceLink";
import Image from "next/image";
import { useState } from "react";
import { background, experiences, intro, notes, profile, skills, smaller, type Lang, type Project } from "@/lib/data";
import commits from "@/data/commits.json";
import { Line } from "./icons";
import s from "./os.module.css";

export type App = Project & { html: string };

export function About({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const t = intro[lang];
  return (
    <div className={s.about} lang={t.code} dir={t.dir}>
      <h1>
        {t.headline.map((part, i) =>
          typeof part === "string" ? <span key={i}>{part}</span> : (
            <span key={part.lang} className={s.keep}>
              <button aria-pressed={part.lang === lang} onClick={() => setLang(part.lang)}>{part.word}</button>{part.after}
            </span>
          )
        )}
      </h1>
      <p>{t.about}</p>
      <div className={s.actions}>
        <a className={s.primary} href={`mailto:${profile.email}`}>{t.mail}</a>
        <a className={s.secondary} href="/Barzi_Bahadin.pdf">{t.cv}</a>
      </div>
    </div>
  );
}

export function Notes() {
  return (
    <div className={s.notes}>
      {notes.map((n) => <section key={n.title}><h3>{n.title}</h3><p>{n.text}</p></section>)}
      <section>
        <h3>Smaller things I made</h3>
        <ul>{smaller.map((x) => <li key={x.name}><a href={x.code}>{x.name}</a> {x.what}</li>)}</ul>
      </section>
    </div>
  );
}

/** Every project is in the HTML; only the current one is shown. */
export function ProjectView({ apps, slug, tab, moved }: { apps: App[]; slug: string; tab: "screen" | "code"; moved: number }) {
  const at = apps.findIndex((a) => a.slug === slug);
  return apps.map((p, i) => {
    const near = moved !== 0 && Math.min(Math.abs(i - at), apps.length - Math.abs(i - at)) < 2;
    return (
      <article key={p.slug} hidden={i !== at} className={s.project} data-moved={moved || undefined}>
        <h3 className={s.sr}>{p.name}</h3>
        <div className={s.screen} data-slug={p.slug} hidden={tab !== "screen"}>
          <Image src={p.image.src} alt={p.image.alt} fill sizes="(max-width: 759px) 100vw, (max-width: 1239px) 660px, 900px" loading={i === at || near ? "eager" : "lazy"} />
        </div>
        <div className={s.code} hidden={tab !== "code"} data-file={p.file} tabIndex={0} role="region" aria-label={`Code from ${p.name}, ${p.file}`} dir="ltr" dangerouslySetInnerHTML={{ __html: p.html }} />
        <div className={s.facts}>
          <p>{p.what}</p>
          <div>
            <p className={s.stack}><span className={s.sr}>Built with </span>{p.stack}</p>
            {(p.live || p.code) && (
              <p className={s.links}>
                {p.live && <a href={p.live}>Visit site<span className={s.sr}>: {p.name}</span></a>}
                {p.code && <a href={p.code}>GitHub<span className={s.sr}>: {p.name}</span></a>}
              </p>
            )}
          </div>
        </div>
      </article>
    );
  });
}

/* Commits */
type Day = Record<string, number>;
const days = commits as Record<string, Day>;
const DAY = 86_400_000;
const FROM = Date.UTC(2026, 2, 1);
const TO = Date.UTC(2026, 11, 31);
const HALF = 22; // on phones the calendar breaks into two rows of 22 weeks
const dates = Array.from({ length: (TO - FROM) / DAY + 1 }, (_, i) => new Date(FROM + i * DAY));
const say = (d: Date | string, o: Intl.DateTimeFormatOptions) => new Date(d).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const totals = Object.values(days).flatMap(Object.entries).reduce<Day>((sum, [slug, n]) => ({ ...sum, [slug]: (sum[slug] ?? 0) + n }), {});
const all = Object.values(totals).reduce((a, b) => a + b, 0);
const place = (week: number, row: number) =>
  ({ "--c": week + 1, "--r": row, "--c2": (week % HALF) + 1, "--r2": row + (week >= HALF ? 8 : 0) }) as React.CSSProperties;

export function Commits({ apps, open }: { apps: App[]; open: (slug: string) => void }) {
  const [only, setOnly] = useState<string | null>(null);
  const shown = [...apps].sort((a, b) => (totals[b.slug] ?? 0) - (totals[a.slug] ?? 0));
  const chosen = apps.find((a) => a.slug === only);
  const active = Object.keys(days).filter((d) => only && days[d][only]).sort();
  return (
    <div className={s.commits}>
      <h3>{all} commits in 2026</h3>
      <p>Each square is a day, coloured by project. <PlaceLink to="kilim">See them woven as a kilim</PlaceLink></p>
      <div className={s.calendar} role="img" aria-label={`Calendar of ${all} commits. ${shown.map((p) => `${p.name} ${totals[p.slug] ?? 0}`).join(", ")}.`}>
        {dates.map((d, i) => d.getUTCDate() === 1 && <span key={`m${i}`} className={s.month} style={place(Math.floor(i / 7), 1)}>{say(d, { month: "short" })}</span>)}
        {dates.map((d, i) => {
          const day = days[d.toISOString().slice(0, 10)];
          const made = apps.filter((p) => day?.[p.slug]);
          const lit = only ? made.filter((p) => p.slug === only) : made;
          const step = 100 / lit.length;
          return (
            <span
              key={i}
              className={s.day}
              title={made.length ? `${say(d, { day: "numeric", month: "long" })}: ${made.map((p) => `${p.name} ${day[p.slug]}`).join(", ")}` : undefined}
              style={{
                ...place(Math.floor(i / 7), d.getUTCDay() + 2),
                background: lit.length ? `linear-gradient(135deg, ${lit.map((p, n) => `oklch(from ${p.tint} 0.66 calc(c + 0.025) h) ${n * step}% ${(n + 1) * step}%`).join(", ")})` : undefined,
              }}
            />
          );
        })}
      </div>
      <div className={s.legend}>
        {shown.map((p) => (
          <button key={p.slug} aria-pressed={only === p.slug} onClick={() => setOnly(only === p.slug ? null : p.slug)} style={{ "--tint": p.tint } as React.CSSProperties}>
            <i />{p.name}<span>{totals[p.slug] ?? 0}</span>
          </button>
        ))}
      </div>
      <div className={s.chosen} aria-live="polite">
        {chosen ? (
          <>
            <p>{chosen.name}: {totals[chosen.slug]} commits on {active.length} days, {say(active[0], { day: "numeric", month: "short" })} to {say(active[active.length - 1], { day: "numeric", month: "short" })}.</p>
            <button onClick={() => open(chosen.slug)}>Open {chosen.name}</button>
          </>
        ) : <p>Choose a project to see only its days.</p>}
      </div>
    </div>
  );
}

/* Experience */
const FIRST = 2020;
const at = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return ((y + (m - 1) / 12 - FIRST) / 7) * 100;
};
const label = (month: string) => say(`${month}-01T00:00:00Z`, { month: "short", year: "numeric" });

export function Experience({ tab, today }: { tab: "jobs" | "skills"; today: string }) {
  return (
    <>
      <div hidden={tab !== "jobs"} className={s.jobs}>
        <div className={s.years} aria-hidden="true">
          {[2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => <span key={y}>{y}</span>)}
        </div>
        <ol>
          {experiences.map((job) => (
            <li key={job.title}>
              <div>
                <h3>{job.title}</h3>
                <p>{job.company}</p>
                <p>{job.startLabel ?? label(job.start)} to {job.end ? label(job.end) : "now"}</p>
              </div>
              <div>
                <div className={s.track} aria-hidden="true">
                  <span data-now={!job.end || undefined} style={{ left: `${at(job.start)}%`, width: `${Math.min(at(job.end ?? today), 100) - at(job.start)}%` }} />
                </div>
                <p>{job.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div hidden={tab !== "skills"} className={s.skills}>
        {skills.map((g) => (
          <div key={g.label}>
            <h3>{g.label}</h3>
            <ul className={s.chips}>{g.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ))}
        {background.map((g) => (
          <div key={g.label}>
            <h3>{g.label}</h3>
            <ul>{g.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ))}
      </div>
    </>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const rows = [
    ["Phone", profile.phone, `tel:${profile.phone.replace(/\s/g, "")}`],
    ["LinkedIn", profile.linkedin.split("/").pop()!, profile.linkedin],
    ["GitHub", profile.github.split("/").pop()!, profile.github],
  ];
  return (
    <div className={s.contact}>
      <h3>Have something to build, or a role to fill?</h3>
      <div className={s.mail}>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <button onClick={() => navigator.clipboard.writeText(profile.email).then(() => setCopied(true), () => {})}>
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span><span className={s.sr}> email address</span>
        </button>
      </div>
      <ul>
        {rows.map(([name, value, href]) => (
          <li key={name}><a href={href}><span>{name}</span><b>{value}</b><Line name="next" /></a></li>
        ))}
      </ul>
      <p>{profile.location}</p>
    </div>
  );
}
