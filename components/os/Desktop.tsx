"use client";

import PlaceLink from "./PlaceLink";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type TouchEvent } from "react";
import { flushSync } from "react-dom";
import { intro, profile, type Lang } from "@/lib/data";
import { About, Commits, Contact, Experience, Notes, ProjectView, type App } from "./apps";
import Terminal from "./Terminal";
import { PLACES, useTravel, warmGallery } from "./travel";
import { AppIcon, Line } from "./icons";
import { Hillside } from "./Wallpaper";
import s from "./os.module.css";

type Win = {
  id: string;
  /** Set on project windows; previous and next change it */
  slug?: string;
  state: "open" | "min" | "closed";
  max?: boolean;
  /** Where the visitor dragged it. Until then CSS places it, `k` steps down the pile. */
  pos?: { x: number; y: number };
  k: number;
  tab: string;
  moved: number;
};

/** The windows as they were left, for coming back from Gallery or Kilim */
let left: { wins: Win[]; order: string[]; count: number } | null = null;

const SYSTEM = [
  { id: "about", name: "About", tint: "oklch(0.79 0.07 65)" },
  { id: "notes", name: "Notes", tint: "oklch(0.79 0.09 90)" },
  { id: "terminal", name: "Terminal", tint: "oklch(0.79 0.06 150)" },
  { id: "commits", name: "Commits", tint: "oklch(0.79 0.05 165)" },
  { id: "experience", name: "Experience", tint: "oklch(0.79 0.045 170)" },
  { id: "contact", name: "Contact", tint: "oklch(0.79 0.06 215)" },
];
const LANGS: [Lang, string][] = [["en", "EN"], ["ku", "کوردی"], ["ar", "عربی"]];
const isPhone = () => matchMedia("(max-width: 759px), (max-height: 500px)").matches;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (id: string) => document.getElementById(id);

export default function Desktop({ apps, wallpaper, today, fonts }: { apps: App[]; wallpaper: ReactNode; today: string; fonts: string }) {
  const [wins, setWins] = useState<Win[]>(() => left?.wins ?? [
    { id: "about", state: "open", k: 0, tab: "", moved: 0 },
    { id: "p0", slug: apps[0].slug, state: "open", k: 0, tab: "screen", moved: 0 },
    { id: "notes", state: "closed", k: 0, tab: "", moved: 0 },
    { id: "terminal", state: "closed", k: 0, tab: "", moved: 0 },
    { id: "commits", state: "closed", k: 0, tab: "", moved: 0 },
    { id: "experience", state: "closed", k: 0, tab: "jobs", moved: 0 },
    { id: "contact", state: "closed", k: 0, tab: "", moved: 0 },
  ]);
  const [order, setOrder] = useState(() => left?.order ?? ["contact", "experience", "commits", "notes", "about", "terminal", "p0"]);
  /** The app that fills the screen on a phone */
  const [page, setPage] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [menu, setMenu] = useState<string | null>(null);
  const count = useRef(left?.count ?? 1);
  const travel = useTravel();
  const arriving = useRef<string | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const front = [...order].reverse().find((id) => wins.find((w) => w.id === id)?.state === "open");
  const change = (id: string, to: Partial<Win>) => setWins((all) => all.map((w) => (w.id === id ? { ...w, ...to } : w)));
  const raise = (id: string) => setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id]));
  const nameOf = (w: Win) => apps.find((a) => a.slug === w.slug)?.name ?? SYSTEM.find((a) => a.id === w.id)!.name;
  const iconOf = (w: Win) => w.slug ?? w.id;

  /** Grows a window out of its dock icon, or shrinks it back */
  const fly = (id: string, icon: string, out = false) => {
    const node = el(id), from = el(`dock-${icon}`)?.getBoundingClientRect();
    if (!node || !from || calm()) return;
    const to = node.getBoundingClientRect();
    const small = {
      transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${Math.max(from.width / to.width, 0.08)})`,
      opacity: 0,
    };
    const rest = { transform: "none", opacity: 1 };
    return node.animate(out ? [rest, small] : [small, rest], { duration: out ? 220 : 300, easing: out ? "cubic-bezier(0.5, 0, 0.9, 0.5)" : "cubic-bezier(0.2, 0.9, 0.3, 1)", fill: out ? "forwards" : "none" });
  };

  useLayoutEffect(() => {
    const id = arriving.current;
    if (!id) return;
    arriving.current = null;
    const w = wins.find((x) => x.id === id);
    if (w) fly(id, iconOf(w));
    el(id)?.focus({ preventScroll: true });
  });

  const show = (id: string, to: Partial<Win> = {}) => {
    const w = wins.find((x) => x.id === id)!;
    if (w.state !== "open" || isPhone()) arriving.current = id;
    else el(id)?.focus({ preventScroll: true });
    change(id, { ...to, state: "open" });
    raise(id);
    setMenu(null);
    if (isPhone()) {
      if (!page) history.pushState({}, ""); // so the phone's Back button returns home
      setPage(id);
    }
  };

  const openProject = (slug: string) => {
    const found = wins.find((w) => w.slug === slug);
    if (found) return show(found.id);
    // A phone keeps one project page, and a closed window is used again
    const spare = wins.find((w) => w.slug && (w.state === "closed" || isPhone()));
    const k = wins.filter((w) => w.slug && w.state !== "closed").length % 5;
    const fresh = { slug, k, tab: "screen", moved: 0, pos: undefined, max: false };
    if (spare) return show(spare.id, fresh);
    const id = `p${count.current++}`;
    arriving.current = id;
    setWins((all) => [...all, { id, state: "open", ...fresh }]);
    setOrder((o) => [...o, id]);
    setMenu(null);
  };

  const leave = (w: Win, state: "min" | "closed") => {
    const icon = iconOf(w);
    if (isPhone()) return history.back();
    const done = () => {
      flushSync(() => change(w.id, { state, ...(state === "closed" && { pos: undefined, max: false }) }));
      el(`dock-${icon}`)?.focus({ preventScroll: true });
    };
    const flight = state === "min" ? fly(w.id, icon, true) : undefined;
    if (!flight) return done();
    flight.onfinish = () => { done(); flight.cancel(); };
  };

  const step = (w: Win, by: 1 | -1) => {
    const slug = apps[(apps.findIndex((a) => a.slug === w.slug) + by + apps.length) % apps.length].slug;
    // If that project already has a window, this one takes its place
    setWins((all) => all.map((x) => (x.id === w.id ? { ...x, slug, moved: by } : x)).filter((x) => x.id === w.id || x.slug !== slug));
    el(w.id)?.querySelector(`.${s.body}`)?.scrollTo(0, 0);
  };

  const tidy = () => {
    let k = 0;
    setWins((all) => all.map((w) => ({ ...w, pos: undefined, max: false, k: w.slug && w.state !== "closed" ? k++ % 5 : 0 })));
    setMenu(null);
  };
  const everything = (state: "min" | "closed") => {
    setWins((all) => all.map((w) => (w.state === "open" ? { ...w, state } : w)));
    setMenu(null);
  };
  const chooseLang = (l: Lang) => {
    setLang(l);
    if (!isPhone() && (front !== "about")) { change("about", { state: "open" }); raise("about"); }
  };

  // Phones wait for a tap, to save their battery and data
  useEffect(() => {
    if (!matchMedia("(hover: hover)").matches || !("requestIdleCallback" in window)) return;
    const id = setTimeout(() => requestIdleCallback(warmGallery), 1500);
    return () => clearTimeout(id);
  }, []);

  // A big screen has room for the terminal under the first window
  useEffect(() => {
    if (!left && matchMedia("(min-width: 1240px) and (min-height: 860px)").matches) change("terminal", { state: "open" });
  }, []);

  useEffect(() => () => { left = { wins, order, count: count.current }; }, [wins, order]);

  useEffect(() => {
    const home = () => {
      const w = wins.find((x) => x.id === page);
      setPage(null);
      if (w) requestAnimationFrame(() => el(`dock-${w.slug ?? w.id}`)?.focus({ preventScroll: true }));
    };
    addEventListener("popstate", home);
    return () => removeEventListener("popstate", home);
  }, [page, wins]);

  useEffect(() => {
    if (!menu) return;
    const away = (e: Event) => { if (!(e.target as Element).closest?.(`.${s.menus}`)) setMenu(null); };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [menu]);

  const drag = (e: PointerEvent<HTMLElement>, w: Win) => {
    if (e.button || w.max || isPhone() || (e.target as Element).closest("button, a")) return;
    const node = el(w.id)!, bar = e.currentTarget;
    const start = { x: e.clientX, y: e.clientY, left: node.offsetLeft, top: node.offsetTop };
    const desk = node.offsetParent!;
    const limit = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
    const where = (ev: { clientX: number; clientY: number }) => ({
      x: limit(start.left + ev.clientX - start.x, 140 - node.offsetWidth, desk.clientWidth - 140),
      y: limit(start.top + ev.clientY - start.y, 12, desk.clientHeight - 56),
    });
    bar.setPointerCapture(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => { const p = where(ev); node.style.left = `${p.x}px`; node.style.top = `${p.y}px`; };
    const end = (ev: globalThis.PointerEvent) => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", end);
      bar.removeEventListener("pointercancel", end);
      if (ev.clientX !== start.x || ev.clientY !== start.y) change(w.id, { pos: where(ev) });
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
  };

  const keys = (e: KeyboardEvent<HTMLElement>, w: Win) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === "Escape") { e.stopPropagation(); leave(w, "closed"); }
    else if (dir && e.shiftKey && !w.max && !isPhone()) {
      e.preventDefault();
      const node = el(w.id)!;
      change(w.id, { pos: { x: node.offsetLeft + dir[0] * 32, y: Math.max(12, node.offsetTop + dir[1] * 32) } });
    } else if (dir?.[0] && !e.shiftKey && w.slug && !(e.target as Element).closest(`.${s.code}`)) {
      e.preventDefault();
      step(w, dir[0] as 1 | -1);
    }
  };

  const touch = (w: Win) => w.slug ? {
    onTouchStart: (e: TouchEvent) => {
      swipe.current = e.touches.length === 1 && !(e.target as Element).closest(`.${s.code}`) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    },
    onTouchEnd: (e: TouchEvent) => {
      if (!swipe.current || !isPhone()) return;
      const x = e.changedTouches[0].clientX - swipe.current.x, y = e.changedTouches[0].clientY - swipe.current.y;
      if (Math.abs(x) > 56 && Math.abs(x) > Math.abs(y) * 1.6) step(w, x < 0 ? 1 : -1);
    },
  } : {};

  const system = (id: string, tab?: string) => show(id, tab ? { tab } : {});
  const menus: { name: string; items: ({ label: string; icon?: string; run?: () => void; href?: string; note?: string } | null)[] }[] = [
    { name: "Work", items: [...apps.map((a) => ({ label: a.name, icon: a.slug, run: () => openProject(a.slug) })), null, { label: "Commits", icon: "commits", run: () => system("commits") }, ...PLACES.map((p) => ({ label: p.name, icon: p.id, run: () => { setMenu(null); travel(p.id); } }))] },
    { name: "Experience", items: [
      { label: "Jobs", run: () => system("experience", "jobs") },
      { label: "Skills and training", run: () => system("experience", "skills") },
      null, { label: "Download CV", href: "/Barzi_Bahadin.pdf" },
    ] },
    { name: "Contact", items: [
      { label: "Contact details", run: () => system("contact") }, null,
      { label: "Email", href: `mailto:${profile.email}` }, { label: "LinkedIn", href: profile.linkedin }, { label: "GitHub", href: profile.github },
    ] },
    { name: "Windows", items: [
      { label: "Tidy up", run: tidy }, { label: "Minimise all", run: () => everything("min") }, { label: "Close all", run: () => everything("closed") },
    ] },
  ];
  const menuKeys = (e: KeyboardEvent<HTMLElement>) => {
    const names = menus.map((m) => m.name);
    const root = e.currentTarget;
    const items = [...root.querySelectorAll<HTMLElement>("[role=menuitem]")];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const focusFirst = () => requestAnimationFrame(() => root.querySelector<HTMLElement>("[role=menuitem]")?.focus());
    if (e.key === "Escape" && menu) { setMenu(null); el(`menu-${menu}`)?.focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const name = menu ?? (document.activeElement?.id.replace("menu-", "") || names[0]);
      if (!menu) { setMenu(name); focusFirst(); }
      else items.at(e.key === "ArrowDown" ? (at + 1) % items.length : at <= 0 ? -1 : at - 1)?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const now = menu ?? document.activeElement?.id.replace("menu-", "") ?? "";
      const next = names[(names.indexOf(now) + (e.key === "ArrowRight" ? 1 : -1) + names.length) % names.length];
      if (menu) { setMenu(next); focusFirst(); } else el(`menu-${next}`)?.focus();
    } else if (e.key === "Home") items[0]?.focus();
    else if (e.key === "End") items.at(-1)?.focus();
    else if (e.key === "Tab" && menu) { setMenu(null); return; }
    else return;
    e.preventDefault();
  };

  const dockButton = (id: string, name: string, project: boolean) => {
    const w = wins.find((x) => iconOf(x) === id && x.state !== "closed");
    const isFront = !!w && w.id === front && w.state === "open";
    return (
      <li key={id} data-app={id}>
        <button
          id={`dock-${id}`}
          data-state={isFront ? "front" : w?.state}
          onClick={() => (isFront && !isPhone() ? leave(w, "min") : project ? openProject(id) : show(id))}
        >
          <AppIcon id={id} />
          <span>{name}</span>
          {w && <span className={s.sr}>{w.state === "min" ? ", minimised" : ", open"}</span>}
        </button>
      </li>
    );
  };

  return (
    <main id="main" className={`${s.root} ${fonts}`} data-place="os" data-page={page ? "" : undefined}>
      {wallpaper}
      <header className={s.bar} inert={!!page && typeof window !== "undefined" && isPhone()}>
        <button className={s.brand} onClick={() => (isPhone() ? scrollTo({ top: 0 }) : show("about"))}>{profile.shortName}</button>
        <nav className={s.menus} aria-label="Main" onKeyDown={menuKeys}>
          {menus.map((m) => (
            <div key={m.name}>
              <button id={`menu-${m.name}`} aria-haspopup="menu" aria-expanded={menu === m.name} onClick={() => setMenu(menu === m.name ? null : m.name)} onPointerEnter={(e) => e.pointerType === "mouse" && menu && setMenu(m.name)}>
                {m.name}
              </button>
              {menu === m.name && (
                <ul role="menu" aria-label={m.name}>
                  {m.items.map((item, i) => !item ? <li key={i} role="separator" /> : (
                    <li key={item.label} role="none">
                      {item.href
                        ? <a role="menuitem" tabIndex={-1} href={item.href} onClick={() => setMenu(null)}>{item.icon && <AppIcon id={item.icon} />}{item.label}</a>
                        : <button role="menuitem" tabIndex={-1} onClick={item.run}>{item.icon && <AppIcon id={item.icon} />}{item.label}</button>}
                    </li>
                  ))}
                  {m.name === "Windows" && <li role="none" className={s.hint}>Shift and arrow keys move a window. Left and right change the project. Esc closes it.</li>}
                </ul>
              )}
            </div>
          ))}
        </nav>
        <div className={s.langs} role="group" aria-label="Language of the introduction">
          {LANGS.map(([l, name]) => <button key={l} lang={intro[l].code} aria-pressed={lang === l} onClick={() => chooseLang(l)}>{name}</button>)}
        </div>
        <Clock />
      </header>

      <div className={s.desk}>
        {wins.map((w) => {
          const project = apps.find((a) => a.slug === w.slug);
          const i = project ? apps.indexOf(project) : 0;
          const name = nameOf(w);
          const tabs = project ? [["screen", "Screen"], ["code", project.file]] : w.id === "experience" ? [["jobs", "Jobs"], ["skills", "Skills"]] : [];
          const [before, after] = [apps[(i - 1 + apps.length) % apps.length], apps[(i + 1) % apps.length]];
          return (
            <section
              key={w.id}
              id={w.id}
              tabIndex={-1}
              aria-label={name}
              hidden={w.state !== "open"}
              className={s.window}
              data-kind={project ? "project" : w.id}
              data-front={w.id === front || undefined}
              data-page={w.id === page || undefined}
              data-max={w.max || undefined}
              onPointerDownCapture={() => raise(w.id)}
              onFocusCapture={() => raise(w.id)}
              onKeyDown={(e) => keys(e, w)}
              style={{ zIndex: order.indexOf(w.id) + 1, "--k": w.k, "--tint": project?.tint ?? SYSTEM.find((a) => a.id === w.id)!.tint, ...(w.pos && !w.max && { left: `min(${w.pos.x}px, 100vw - 140px)`, top: `min(${w.pos.y}px, var(--deskh) - 56px)` }) } as CSSProperties}
            >
              <header className={s.title} onPointerDown={(e) => drag(e, w)} onDoubleClick={(e) => !isPhone() && !(e.target as Element).closest("button") && change(w.id, { max: !w.max })}>
                <button className={s.home} onClick={() => leave(w, "closed")}><Line name="back" /><span className={s.sr}>Back to the </span>Home</button>
                <AppIcon id={iconOf(w)} />
                <h2 aria-live={project ? "polite" : undefined}>{name}</h2>
                {tabs.length > 0 && (
                  <div className={s.tabs} role="group" aria-label={`Views of ${name}`}>
                    {tabs.map(([id, text]) => <button key={id} aria-pressed={w.tab === id} data-file={id === "code" || undefined} onClick={() => change(w.id, { tab: id })}>{id === "code" ? <><span className={s.long}>{text}</span><span className={s.short}>Code</span></> : text}</button>)}
                  </div>
                )}
                <div className={s.controls}>
                  <button onClick={() => leave(w, "min")} title="Minimise"><Line name="min" /><span className={s.sr}>Minimise {name}</span></button>
                  <button onClick={() => change(w.id, { max: !w.max })} title={w.max ? "Make smaller" : "Fill the desktop"}><Line name={w.max ? "restore" : "max"} /><span className={s.sr}>{w.max ? "Make smaller" : "Fill the desktop"}</span></button>
                  <button onClick={() => leave(w, "closed")} title="Close"><Line name="close" /><span className={s.sr}>Close {name}</span></button>
                </div>
              </header>
              <div className={s.body} {...touch(w)}>
                {project ? <ProjectView apps={apps} slug={project.slug} tab={w.tab as "screen" | "code"} moved={w.moved} />
                  : w.id === "about" ? <About lang={lang} setLang={chooseLang} />
                  : w.id === "notes" ? <Notes />
                  : w.id === "terminal" ? <Terminal apps={apps} open={openProject} go={(id) => show(id)} />
                  : w.id === "commits" ? <Commits apps={apps} open={openProject} />
                  : w.id === "experience" ? <Experience tab={w.tab as "jobs" | "skills"} today={today} />
                  : <Contact />}
              </div>
              {project && (
                <footer className={s.stepper}>
                  <button onClick={() => step(w, -1)}><Line name="prev" /><span className={s.sr}>Previous: </span><span>{before.name}</span></button>
                  <p>{i + 1} of {apps.length}</p>
                  <button onClick={() => step(w, 1)}><span className={s.sr}>Next: </span><span>{after.name}</span><Line name="next" /></button>
                </footer>
              )}
            </section>
          );
        })}
      </div>

      <div className={s.crest}><Hillside /></div>
      <nav className={s.dock} aria-label="Apps" inert={!!page && typeof window !== "undefined" && isPhone()}>
        <ul className={s.work} aria-label="Projects" data-label="Projects">
          {apps.map((a) => dockButton(a.slug, a.short ?? a.name, true))}
        </ul>
        <ul className={`${s.work} ${s.views}`} aria-label="Other views" data-label="Other views">
          {PLACES.map((p) => <li key={p.id}><PlaceLink to={p.id} data-icon={p.id}><AppIcon id={p.id} /><span>{p.name}</span></PlaceLink></li>)}
        </ul>
        <div className={s.ground}>
          <Hillside />
          <ul aria-label="More about me" data-label="More about me">{SYSTEM.map((a) => dockButton(a.id, a.name, false))}</ul>
        </div>
      </nav>
    </main>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => { setNow(new Date()); timer = setTimeout(tick, 60_000 - (Date.now() % 60_000)); };
    tick();
    return () => clearTimeout(timer);
  }, []);
  const say = (o: Intl.DateTimeFormatOptions) => now?.toLocaleString("en-GB", { ...o, timeZone: "Asia/Baghdad" });
  return (
    <p className={s.clock}>
      <span>{say({ weekday: "short", day: "numeric", month: "short" })}</span>
      <time dateTime={now?.toISOString()}>{say({ hour: "2-digit", minute: "2-digit" }) ?? "00:00"}</time>
      <span>in Kurdistan</span>
    </p>
  );
}
