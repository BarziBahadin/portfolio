import { readFileSync, readdirSync } from "node:fs";
import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, Spline_Sans_Mono, Vazirmatn } from "next/font/google";
import { codeToHtml, createCssVariablesTheme } from "shiki";
import { background, profile, projects, skills } from "@/lib/data";
import AppBar from "@/components/os/AppBar";
import Gallery from "./Gallery";
import Sign from "./Sign";
import Timeline from "./Timeline";
import Year from "./Year";
import s from "./gallery.module.css";

// The width axis lets short project names run wide and long ones run narrow
const display = Archivo({ subsets: ["latin"], variable: "--g-display", axes: ["wdth"] });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--g-mono", preload: false });
const arabic = Vazirmatn({ subsets: ["arabic"], variable: "--g-arabic", preload: false });

export const metadata: Metadata = { title: "Gallery", description: "Every project by Barzi Bahaalddin on a 3D turntable. Turn a device around to read its code." };

// Token colours are CSS variables, so the code takes the ink of the room it is in
const theme = createCssVariablesTheme({ name: "room", variablePrefix: "--code-", fontStyle: false });

async function withCode() {
  const folder = `${process.cwd()}/data/code`;
  const files = readdirSync(folder);
  return Promise.all(
    projects.map(async (p) => {
      const file = files.find((f) => f.startsWith(`${p.slug}.`))!;
      const lang = { swift: "swift", py: "python", ts: "ts", js: "js" }[file.split(".").pop()!]!;
      return { ...p, html: await codeToHtml(readFileSync(`${folder}/${file}`, "utf8").trimEnd(), { lang, theme }) };
    })
  );
}

export default async function Page() {
  return (
    <>
    <AppBar place="gallery" />
    <div className={`${s.root} ${display.variable} ${mono.variable} ${arabic.variable}`} data-tone="mist" data-gallery>
      <header className={s.head}>
        <div className={s.who}>
          <h1>{profile.shortName}</h1>
        </div>
        <nav aria-label="Main">
          <a href="#about">About</a>
          <a href="#commits">Commits</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="main">
        <Gallery projects={await withCode()} />
        <Sign />
        <Year projects={projects.map(({ slug, name, tint }) => ({ slug, name, tint }))} />

        <section id="experience" className={s.section}>
          <h2>From the help desk to leading a department</h2>
          <p className={s.soft}>Press a job, or drag the line, to see what I was doing then.</p>
          <Timeline today={new Date().toISOString().slice(0, 7)} />
        </section>

        <section id="tools" className={s.section}>
          <h2>What I work with</h2>
          <div className={s.kit}>
            {skills.map((group) => (
              <div key={group.label}>
                <h3>{group.label}</h3>
                <ul className={s.keys}>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
          <div className={s.cols}>
            {background.map((group) => (
              <div key={group.label}>
                <h3>{group.label}</h3>
                <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className={`${s.section} ${s.contact}`}>
          <h2>Have something to build, or a role to fill?</h2>
          <a className={s.mail} href={`mailto:${profile.email}`}>{profile.email}</a>
          <p className={s.links}>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>
            <a href={profile.linkedin}>LinkedIn</a>
            <a href={profile.github}>GitHub</a>
          </p>
        </section>
      </main>

      <footer className={s.foot}>
        <span>{profile.name}, {profile.location}</span>
        <Link href="/research">Academic papers</Link>
      </footer>
    </div>
    </>
  );
}
