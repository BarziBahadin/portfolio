"use client";

import Image from "next/image";
import { useState } from "react";
import { intro, profile, type Lang } from "@/lib/data";
import { openProject } from "./Work";
import s from "./kilim.module.css";

type Band = { slug: string; name: string; commits: number; rows: number; top: number };
type Props = { bands: Band[]; thumbs: Record<string, { src: string; stack: string }> };

export default function Hero({ bands, thumbs }: Props) {
  const [lang, setLang] = useState<Lang>("en");
  const [over, setOver] = useState<string | null>(null);
  const t = intro[lang];
  const band = bands.find((b) => b.slug === over);

  return (
    <section className={s.hero} aria-label="Introduction">
      <div className={s.side}>
        <header className={s.head}>
          <a className={s.name} href="#main">{profile.shortName}</a>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>

        <div className={s.intro} lang={t.code} dir={t.dir}>
          {/* The language names in the sentence are the switch */}
          <h1>
            {t.headline.map((part, i) =>
              typeof part === "string" ? (
                <span key={i}>{part}</span>
              ) : (
                // Keeps the comma or full stop on the same line as its word
                <span key={part.lang} className={s.keep}>
                  <button className={s.word} aria-pressed={part.lang === lang} onClick={() => setLang(part.lang)}>{part.word}</button>
                  {part.after}
                </span>
              )
            )}
          </h1>
          <p>{t.about}</p>
          <p className={s.links}>
            <a href={`mailto:${profile.email}`}>{t.mail}</a>
            <a href="/Barzi_Bahadin.pdf">{t.cv}</a>
          </p>
        </div>

        <div className={s.key}>
          <p hidden={!!band}>Each band of this kilim is a project, and more rows means more commits. Choose a band to open its project.</p>
          {band && (
            <div className={s.peek} aria-hidden="true">
              <Image src={thumbs[band.slug].src} alt="" width={176} height={110} />
              <div>
                <strong>{band.name}</strong>
                <span>{band.commits} commits</span>
                <span>{thumbs[band.slug].stack}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={s.loom}>
        <picture>
          <source media="(min-width: 1280px)" srcSet="/kilim/weave/kilim-l.png" />
          <source media="(min-width: 600px)" srcSet="/kilim/weave/kilim-m.png" />
          {/* Already a small, exact-size PNG, so it skips the image optimiser */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/kilim/weave/kilim-s.png" alt="A woven kilim with one patterned band for each project" fetchPriority="high" />
        </picture>
        <ol>
          {bands.map((b, i) => (
            <li key={b.slug}>
              <a
                href={`#${b.slug}`}
                style={{ "--top": b.top, "--h": b.rows } as React.CSSProperties}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOver(b.slug)}
                onPointerLeave={() => setOver(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(b.slug)}
                onBlur={() => setOver(null)}
                onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); openProject(b.slug); }}
              >
                <span className={s.label}>
                  <b>{b.name}</b> <span>{b.commits}<span className={i ? "sr" : undefined}> commits</span></span>
                </span>
                <span className={s.veil} />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
