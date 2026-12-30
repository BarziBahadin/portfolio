"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { AppIcon } from "@/components/os/icons";
import type { Project } from "@/lib/data";
import { looks, plates, STEP } from "./looks";
import type { Stage } from "./stage";
import s from "./gallery.module.css";

type Item = Project & { html: string };

const css = (vars: Record<string, string | number>) => vars as CSSProperties;
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** How many places project i is from the front when the table is turned to `pos` */
const offset = (i: number, pos: number, n: number) => ((((i - pos) % n) + n * 1.5) % n) - n / 2;
/** What the project is, and how far along it is. The rest is shown with the code. */
const brief = (what: string) => {
  const [first, ...rest] = what.split(/(?<=\.) /);
  return { first, stage: rest.find((t) => /^(Prototype|In development|In review)/.test(t))?.replace(/\.$/, "") };
};
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Gallery({ projects }: { projects: Item[] }) {
  const n = projects.length;
  const [active, setActive] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [flat, setFlat] = useState(false); // no WebGL: show plain screenshots
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLElement>(null);
  const scene = useRef<Stage | null>(null);
  const names = useRef<(HTMLDivElement | null)[]>([]);
  const index = useRef<HTMLDivElement>(null);
  // Position and speed live outside React; one frame loop runs only while something moves
  const m = useRef({ pos: 0, v: 0, target: 0, frame: 0, last: 0, held: false, dragged: false });

  /** Moves the names and draws the table. True while the scene is still moving by itself. */
  const paint = useCallback((dt = 0) => {
    const { pos } = m.current;
    names.current.forEach((el, i) => {
      if (!el) return;
      const d = offset(i, pos, n);
      const near = Math.max(0, 1 - Math.abs(d) * 1.45);
      el.style.visibility = near ? "" : "hidden";
      if (!near) return;
      el.style.opacity = near.toFixed(3);
      el.style.transform = `translateX(${(d * 46).toFixed(3)}cqw)`;
    });
    const front = ((Math.round(pos) % n) + n) % n;
    setActive(front);
    scene.current?.tone(looks[projects[front].slug].tone);
    return scene.current?.draw(pos, dt, calm()) ?? false;
  }, [n, projects]);

  const run = useCallback(() => {
    const c = m.current;
    if (c.frame) return;
    c.last = performance.now();
    const tick = (now: number) => {
      const gone = Math.min(0.05, (now - c.last) / 1000);
      let dt = gone;
      c.last = now;
      if (!c.held) {
        // A lightly damped spring: it keeps the speed of the throw and settles on a project
        for (; dt > 0; dt -= 0.004) {
          const h = Math.min(dt, 0.004);
          c.v += (-70 * (c.pos - c.target) - 14.5 * c.v) * h;
          c.pos += c.v * h;
        }
        if (Math.abs(c.pos - c.target) < 0.0006 && Math.abs(c.v) < 0.004) {
          c.pos = c.target;
          c.v = 0;
        }
      }
      const busy = paint(gone);
      const still = c.held || (c.pos === c.target && c.v === 0);
      c.frame = still && !busy ? 0 : requestAnimationFrame(tick);
      // The rest of the page changes colour once, after the table has stopped
      if (still && !c.held) stage.current!.closest<HTMLElement>("[data-gallery]")!.dataset.tone = looks[projects[((c.pos % n) + n) % n].slug].tone;
    };
    c.frame = requestAnimationFrame(tick);
  }, [n, paint, projects]);

  const settle = useCallback((target: number) => {
    const c = m.current;
    if (target !== c.target) setFlipped(false);
    c.target = target;
    if (calm()) {
      c.pos = target;
      c.v = 0;
    }
    run();
  }, [run]);

  const step = useCallback((by: number) => settle(Math.round(m.current.target) + by), [settle]);
  const go = useCallback((i: number) => {
    const { target } = m.current;
    settle(target + Math.round(offset(i, target, n)));
  }, [n, settle]);

  useBeforePaint(() => {
    paint();
    return () => cancelAnimationFrame(m.current.frame);
  }, [paint]);

  // three.js arrives after the page, so the text is never kept waiting
  useEffect(() => {
    let gone = false;
    let watch: ResizeObserver | undefined;
    const el = canvas.current!;
    import("./stage").then(({ getStage }) => {
      if (gone) return;
      const { canvas: drawing, stage: made } = getStage();
      el.append(drawing);
      scene.current = made;
      made.onChange(run);
      const fit = () => {
        const unit = measure.current;
        if (!unit) return;
        made.resize(el.clientWidth, el.clientHeight, unit.getBoundingClientRect().width, unit.offsetTop, matchMedia("(max-width: 760px)").matches);
        paint();
      };
      fit();
      run();
      watch = new ResizeObserver(fit);
      watch.observe(el);
    }).catch(() => !gone && setFlat(true));
    return () => {
      gone = true;
      watch?.disconnect();
      scene.current?.onChange(() => {});
      scene.current?.turn(-1);
      scene.current = null;
    };
  }, [paint, run]);

  useEffect(() => {
    scene.current?.turn(flipped ? active : -1);
    run();
  }, [active, flipped, run]);

  // The name is brought into view in the row below
  useEffect(() => {
    const row = index.current!;
    const name = row.children[active] as HTMLElement;
    row.scrollTo({ left: name.offsetLeft - (row.clientWidth - name.clientWidth) / 2, behavior: "smooth" });
  }, [active, projects]);

  // Drag, swipe and sideways scroll. Vertical movement is always left to the page.
  useEffect(() => {
    const el = stage.current!;
    const c = m.current;
    const reach = () => Math.max(220, measure.current!.offsetWidth * 0.95);
    const under = (e: MouseEvent) => {
      const box = el.getBoundingClientRect();
      return scene.current?.hit(e.clientX - box.left, e.clientY - box.top) ?? -1;
    };
    const release = () => {
      c.held = false;
      const ahead = Math.max(-3, Math.min(3, c.v * 0.42));
      settle(Math.round(c.pos + ahead));
    };

    let id = -1;
    let x0 = 0;
    let p0 = 0;
    let trail: [number, number][] = [];
    const down = (e: PointerEvent) => {
      if (e.button || id !== -1) return;
      // Code can be selected with the mouse
      if (e.pointerType === "mouse" && (e.target as Element).closest("[data-code]")) return;
      id = e.pointerId;
      x0 = e.clientX;
      p0 = c.pos;
      trail = [[e.timeStamp, c.pos]];
      c.dragged = false;
    };
    const move = (e: PointerEvent) => {
      if (id === -1 && e.pointerType === "mouse") {
        const i = under(e);
        el.dataset.over = String(i !== -1 && Math.abs(offset(i, c.pos, n)) > 0.5);
      }
      if (e.pointerId !== id) return;
      if (!c.dragged) {
        if (Math.abs(e.clientX - x0) < 6) return;
        c.dragged = true;
        c.held = true;
        setFlipped(false);
        x0 = e.clientX;
        p0 = c.pos;
        el.setPointerCapture(id);
        el.dataset.held = "";
      }
      c.pos = p0 - (e.clientX - x0) / reach();
      trail.push([e.timeStamp, c.pos]);
      trail = trail.filter(([t]) => e.timeStamp - t < 90);
      run();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      delete el.dataset.held;
      if (!c.dragged) return;
      const [t, p] = trail[0];
      c.v = e.timeStamp - t > 8 ? ((c.pos - p) / (e.timeStamp - t)) * 1000 : 0;
      release();
    };

    let idle = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      c.held = true;
      setFlipped(false);
      c.v = 0;
      c.pos += e.deltaX / reach();
      run();
      clearTimeout(idle);
      idle = window.setTimeout(release, 110);
    };

    const click = (e: MouseEvent) => {
      if (c.dragged || (e.target as Element).closest("[data-code]")) return;
      const i = under(e);
      if (i !== -1 && Math.abs(offset(i, c.pos, n)) > 0.5) go(i);
    };

    el.addEventListener("click", click);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      clearTimeout(idle);
      el.removeEventListener("click", click);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [go, n, run, settle]);

  const now = projects[active];
  const plate = plates[looks[now.slug].kind];

  return (
    <section
      id="work"
      className={s.hero}
      aria-roledescription="carousel"
      aria-label="Projects"
      onKeyDown={(e) => {
        if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <div className={s.walls} aria-hidden="true">
        {(["mist", "sage", "stone", "clay"] as const).map((tone) => (
          <i key={tone} data-tone={tone} data-on={looks[projects[active].slug].tone === tone} />
        ))}
      </div>

      <div
        ref={stage}
        className={s.stage}
        tabIndex={0}
        role="group"
        aria-label="Project carousel. Use the left and right arrow keys."
      >
        <i ref={measure} className={s.measure} />
        <div className={s.names} aria-hidden="true">
          {projects.map((p, i) => {
            const look = looks[p.slug];
            const lines = look.small?.lines ?? [p.name];
            return (
              <div
                key={p.slug}
                ref={(el) => { names.current[i] = el; }}
                className={s.name}
                data-tone={look.tone}
                data-lines={lines.length}
                style={{ ...css({ "--em": look.em, "--em-small": look.small?.em ?? look.em }), fontStretch: `${look.wide}%`, visibility: i ? "hidden" : undefined }}
              >
                {lines.map((line, k) => <span key={line}>{line}{k < lines.length - 1 && " "}</span>)}
              </div>
            );
          })}
        </div>

        {flat
          ? <Image className={s.plain} src={now.image.src} alt={now.image.alt} width={1440} height={900} />
          : <div ref={canvas} className={s.canvas} role="img" aria-label={now.image.alt} />}

        {/* The code is real text, laid over the back of the turned device */}
        <div className={s.sheet} data-on={flipped} data-flat={flat} data-tone={looks[now.slug].tone} style={css({ "--sw": plate.sw, "--sh": plate.sh - 0.024, "--yb": plate.yb + 0.024, "--t": plate.t })}>
          {flipped && (
            <>
              <p>{now.file}</p>
              <div data-code className={s.code} tabIndex={0} role="region" aria-label={`Code from ${now.name}`} dangerouslySetInnerHTML={{ __html: now.html }} />
            </>
          )}
        </div>
      </div>

      <div className={s.bench}>
        <div className={s.captions}>
          {projects.map((p, i) => {
            const { first, stage: progress } = brief(p.what);
            return (
            <article key={p.slug} data-on={i === active} data-tone={looks[p.slug].tone}>
              <h2 className="sr">{p.name}</h2>
              <p className={s.what}>{flipped ? p.what : first}</p>
              <div className={s.facts}>
                {flipped ? <p className={s.stack}>{p.stack}</p> : progress && <p className={s.soft}>{progress}</p>}
                {(p.live || p.code) && (
                  <p className={s.links}>
                    {p.live && <a href={p.live}>Visit site</a>}
                    {p.code && <a href={p.code}>GitHub</a>}
                  </p>
                )}
              </div>
            </article>
            );
          })}
        </div>
        <div className={s.controls}>
          <button className={s.flip} aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M8 7 4 8.5v7L8 17M16 7l4 1.5v7L16 17" /></svg>
            <span data-on={!flipped}>Flip to code</span>
            <span data-on={flipped}>Flip to app</span>
          </button>
          <button className={s.arrow} aria-label="Previous project" onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" /></svg>
          </button>
          <button className={s.arrow} aria-label="Next project" onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <div ref={index} className={s.index} role="group" aria-label="All projects">
        {projects.map((p, i) => (
          <button key={p.slug} aria-current={i === active} aria-label={p.name} title={p.name} onClick={() => go(i)}><AppIcon id={p.slug} /></button>
        ))}
      </div>
      <p className="sr" role="status">{projects[active].name}, {active + 1} of {n}</p>
    </section>
  );
}
