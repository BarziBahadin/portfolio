"use client";

import { useEffect, useRef, useState } from "react";
import { intro, profile, type Lang } from "@/lib/data";
import s from "./gallery.module.css";

const langs: { key: Lang; label: string }[] = [
  { key: "en", label: "EN" },
  { key: "ku", label: "کوردی" },
  { key: "ar", label: "عربی" },
];

/** A three-sided sign with one language on each side. Switching language turns it. */
export default function Sign() {
  const [side, setSide] = useState(0); // keeps counting, so the sign always takes the short way round
  const box = useRef<HTMLDivElement>(null);
  const now = ((side % 3) + 3) % 3;

  useEffect(() => {
    const el = box.current!;
    const watch = new ResizeObserver(() => el.style.setProperty("--h", `${el.offsetHeight}px`));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <section id="about" className={`${s.section} ${s.about}`} aria-label="About">
      <div className={s.langs} role="group" aria-label="Language">
        {langs.map(({ key, label }, i) => (
          <button key={key} lang={intro[key].code} aria-pressed={i === now} onClick={() => setSide(side + ((i - now + 4) % 3) - 1)}>{label}</button>
        ))}
      </div>
      <div className={s.sign}>
        <div ref={box} className={s.prism} style={{ transform: `translateZ(calc(var(--h) * -0.2887)) rotateX(${side * -120}deg)` }}>
          {langs.map(({ key }, i) => {
            const t = intro[key];
            return (
              <div key={key} className={s.side} lang={t.code} dir={t.dir} inert={i !== now} aria-hidden={i !== now} style={{ transform: `rotateX(${i * 120}deg) translateZ(calc(var(--h) * 0.2887))` }}>
                <h2>{t.headline.map((part) => (typeof part === "string" ? part : part.word + (part.after ?? ""))).join("")}</h2>
                <div>
                  <p>{t.about}</p>
                  <p className={s.links}>
                    <a href={`mailto:${profile.email}`}>{t.mail}</a>
                    <a href="/Barzi_Bahadin.pdf">{t.cv}</a>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
