"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/data";
import s from "./kilim.module.css";

type Slide = Project & { html: string; rows: number; top: number; commits: number };

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const centre = (slide: HTMLElement, behavior: ScrollBehavior) => {
  const list = slide.parentElement!;
  list.scrollTo({ left: slide.offsetLeft - (list.clientWidth - slide.clientWidth) / 2, behavior });
};

/** Brings a project to the middle, then the carousel into view. The kilim uses this. */
export function openProject(slug: string) {
  const slide = document.getElementById(slug)!;
  centre(slide, "instant");
  slide.parentElement!.focus({ preventScroll: true });
  document.getElementById("work")!.scrollIntoView();
}

export default function Work({ slides }: { slides: Slide[] }) {
  const [active, setActive] = useState(0);
  const [coding, setCoding] = useState<Record<string, boolean>>({});
  const track = useRef<HTMLUListElement>(null);
  const index = useRef<HTMLDivElement>(null);

  // The panel in the middle is the active one, however the visitor got there
  useEffect(() => {
    const list = track.current!;
    const watch = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive([...list.children].indexOf(e.target))),
      { root: list, rootMargin: "0px -49% 0px -49%" }
    );
    [...list.children].forEach((slide) => watch.observe(slide));
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const row = index.current!;
    const swatch = row.children[active] as HTMLElement;
    row.scrollTo({ left: swatch.offsetLeft - (row.clientWidth - swatch.clientWidth) / 2, behavior: still() ? "instant" : "smooth" });
  }, [active]);

  const go = (to: number) => {
    const slide = track.current!.children[Math.max(0, Math.min(slides.length - 1, to))] as HTMLElement;
    centre(slide, still() ? "instant" : "smooth");
  };

  return (
    <section id="work" className={s.work} aria-labelledby="work-title">
      <div className={`${s.wrap} ${s.controls}`}>
        <h2 id="work-title">Projects</h2>
        {/* Each swatch is cut from the project's band of the kilim */}
        <div className={s.index} ref={index}>
          {slides.map((p, i) => (
            <button key={p.slug} aria-label={p.name} title={p.name} aria-current={i === active} onClick={() => go(i)}>
              <span style={{ "--top": p.top, "--h": p.rows } as React.CSSProperties} />
            </button>
          ))}
        </div>
        <div className={s.arrows}>
          <button aria-label="Previous project" disabled={active === 0} onClick={() => go(active - 1)}>
            <svg viewBox="0 0 11 11" aria-hidden="true"><path d="M6 1h2v2H6zM4 3h2v2H4zM2 5h2v1H2zM4 6h2v2H4zM6 8h2v2H6z" /></svg>
          </button>
          <button aria-label="Next project" disabled={active === slides.length - 1} onClick={() => go(active + 1)}>
            <svg viewBox="0 0 11 11" aria-hidden="true"><path d="M3 1h2v2H3zM5 3h2v2H5zM7 5h2v1H7zM5 6h2v2H5zM3 8h2v2H3z" /></svg>
          </button>
        </div>
      </div>

      <ul
        ref={track}
        className={s.slides}
        tabIndex={0}
        aria-label="Projects, use the left and right arrow keys"
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
          e.preventDefault();
          go(active + (e.key === "ArrowRight" ? 1 : -1));
        }}
      >
        {slides.map((p, i) => {
          const code = coding[p.slug] ?? false;
          const show = (value: boolean) => setCoding((c) => ({ ...c, [p.slug]: value }));
          return (
            <li
              key={p.slug}
              id={p.slug}
              className={s.slide}
              data-active={i === active}
              onClick={() => i !== active && go(i)}
            >
              {/* inert here and not on the slide, so a panel at the side can still be clicked, and Tab stays with the active one */}
              <article inert={i !== active} className={s.panel} style={{ borderImageSource: `url(/kilim/weave/${p.slug}.png)` }}>
                <div className={s.window}>
                  <div className={s.tabs} role="group" aria-label={`${p.name} view`}>
                    <button aria-pressed={!code} onClick={() => show(false)}>App</button>
                    <button aria-pressed={code} onClick={() => show(true)}>{p.file}</button>
                  </div>
                  <div className={s.view}>
                    <Image src={p.image.src} alt={p.image.alt} fill sizes="(min-width: 1000px) 660px, 80vw" style={{ visibility: code ? "hidden" : undefined }} />
                    {code && <div className={s.code} tabIndex={0} role="region" aria-label={`Code from ${p.name}`} dangerouslySetInnerHTML={{ __html: p.html }} />}
                  </div>
                </div>
                <div className={s.about}>
                  <h3>{p.name}</h3>
                  <p>{p.what}</p>
                  <p className={s.stack}>{p.stack}</p>
                  {(p.live || p.code) && (
                    <p className={s.links}>
                      {p.live && <a href={p.live}>Visit site</a>}
                      {p.code && <a href={p.code}>GitHub</a>}
                    </p>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
