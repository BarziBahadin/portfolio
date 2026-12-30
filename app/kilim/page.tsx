import type { Metadata } from "next";
import { Hanken_Grotesk, Noto_Kufi_Arabic, Zilla_Slab } from "next/font/google";
import { readFileSync, readdirSync } from "node:fs";
import Link from "next/link";
import { codeToHtml } from "shiki";
import { background, experiences, profile, projects, skills } from "@/lib/data";
import { bands, FRINGE, GAP, ROWS, WIDTHS } from "./bands";
import AppBar from "@/components/os/AppBar";
import Hero from "./Hero";
import Work from "./Work";
import s from "./kilim.module.css";

const slab = Zilla_Slab({ subsets: ["latin"], weight: ["500", "600"], variable: "--slab" });
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--sans" });
// Only the Kurdish and Arabic intro uses this, so it is not preloaded
const kufi = Noto_Kufi_Arabic({ subsets: ["arabic"], variable: "--kufi", preload: false });

export const metadata: Metadata = { title: "Kilim", description: "A kilim woven from Barzi Bahaalddin’s commits in 2026. Each band is a project." };

/** Colours the code samples at build time, so no highlighter is sent to the browser */
async function slides() {
  const folder = `${process.cwd()}/data/code`;
  const files = readdirSync(folder);
  return Promise.all(
    projects.map(async (p, i) => {
      const file = files.find((f) => f.startsWith(`${p.slug}.`))!;
      const lang = { swift: "swift", py: "python", ts: "ts", js: "js" }[file.split(".").pop()!]!;
      const html = await codeToHtml(readFileSync(`${folder}/${file}`, "utf8").trimEnd(), { lang, theme: "github-dark-high-contrast" });
      const { rows, top, commits } = bands[i];
      return { ...p, html, rows, top, commits };
    })
  );
}

const FIRST = 2020;
const LAST = 2027;
/** "2024-12" → position on the 2020 to 2027 scale, in percent */
const at = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return ((y + (m - 1) / 12 - FIRST) / (LAST - FIRST)) * 100;
};
const label = (month: string) =>
  new Date(month + "-01T00:00:00Z").toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export default async function KilimPage() {
  const today = new Date().toISOString().slice(0, 7);
  const cloth = { "--rows": ROWS + FRINGE, "--woven": ROWS, "--gap": GAP, "--s": WIDTHS.s, "--m": WIDTHS.m, "--l": WIDTHS.l } as React.CSSProperties;
  const thumbs = Object.fromEntries(projects.map((p) => [p.slug, { src: p.image.src, stack: p.stack }]));

  return (
    <>
    <AppBar place="kilim" />
    <div className={`${s.root} ${slab.variable} ${sans.variable} ${kufi.variable}`} style={cloth}>
      <main id="main">
        <Hero bands={bands} thumbs={thumbs} />
        <Work slides={await slides()} />

        <section id="experience" className={`${s.wrap} ${s.section} ${s.jobs}`}>
          <h2>From the help desk to leading a department</h2>
          <div className={s.scale} aria-hidden="true">
            <div>
              {[2020, 2022, 2024, 2026].map((y) => <span key={y} style={{ left: `${at(`${y}-01`)}%` }}>{y}</span>)}
            </div>
          </div>
          <ol>
            {experiences.map((job) => {
              const start = at(job.start);
              return (
                <li key={job.title} className={s.role}>
                  <div>
                    <h3>{job.title}</h3>
                    <p className={s.soft}>{job.company}, {job.startLabel ?? label(job.start)} to {job.end ? label(job.end) : "now"}</p>
                  </div>
                  <div>
                    <div className={s.weft} aria-hidden="true">
                      <span data-now={!job.end} style={{ left: `${start}%`, width: `${Math.min(at(job.end ?? today), 100) - start}%` }} />
                    </div>
                    <p>{job.summary}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className={s.cols}>
            {[...skills, ...background].map((group) => (
              <div key={group.label}>
                <h3>{group.label}</h3>
                {group.items.length > 4 ? <p>{group.items.join(", ")}</p> : <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <section id="contact" className={s.contact}>
        <div className={s.wrap}>
          <h2>Have something to build, or a role to fill?</h2>
          <a className={s.mail} href={`mailto:${profile.email}`}>{profile.email}</a>
          <p className={s.links}>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.github}>GitHub</a>
          </p>
          <footer className={s.foot}>
            <span>{profile.name}, {profile.location}</span>
            <Link href="/research">Academic papers</Link>
          </footer>
        </div>
      </section>
    </div>
    </>
  );
}
