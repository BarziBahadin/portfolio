"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { adhd, intro, profile, skills } from "@/lib/data";
import type { App } from "./apps";
import { useTravel } from "./travel";
import s from "./os.module.css";

type Line = { asked: string; said: ReactNode };
const START = ["help", "projects", "skills", "adhd"];
const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

export default function Terminal({ apps, open, go }: { apps: App[]; open: (slug: string) => void; go: (id: string) => void }) {
  const travel = useTravel();
  const [lines, setLines] = useState<Line[]>([{ asked: "whoami", said: intro.en.about }]);
  const [text, setText] = useState("");
  const back = useRef(0); // how far up the history the arrow keys are
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const box = end.current!.parentElement!;
    box.scrollTop = box.scrollHeight;
  }, [lines]);

  const commands: Record<string, { about: string; run: (rest: string) => ReactNode }> = {
    help: { about: "this list", run: () => <dl>{Object.entries(commands).map(([name, c]) => <div key={name}><dt>{name}</dt><dd>{c.about}</dd></div>)}</dl> },
    whoami: { about: "who I am", run: () => intro.en.about },
    projects: { about: "everything I can show", run: () => <>{apps.map((a) => a.name).join(", ")}. Try: open gymos</> },
    open: {
      about: "open a project, like: open roza",
      run: (rest) => {
        const wanted = plain(rest);
        const app = wanted && apps.find((a) => plain(a.name).startsWith(wanted) || plain(a.slug).startsWith(wanted));
        if (!app) return rest ? `No project called ${rest}. Type projects to see them.` : "Open what? Type projects to see them.";
        open(app.slug);
        return `Opening ${app.name}`;
      },
    },
    skills: { about: "what I work with", run: () => <dl>{skills.map((g) => <div key={g.label}><dt>{g.label}</dt><dd>{g.items.join(", ")}</dd></div>)}</dl> },
    adhd: { about: "how my head works", run: () => adhd },
    notes: { about: "longer notes about me", run: () => { go("notes"); return "Opening Notes"; } },
    commits: { about: "my year, one square a day", run: () => { go("commits"); return "Opening Commits"; } },
    gallery: { about: "my projects in 3D", run: () => { travel("gallery"); return "Opening Gallery"; } },
    kilim: { about: "my commits as a rug", run: () => { travel("kilim"); return "Opening Kilim"; } },
    contact: { about: "how to reach me", run: () => <><a href={`mailto:${profile.email}`}>{profile.email}</a>, <a href={profile.github}>GitHub</a>, <a href={profile.linkedin}>LinkedIn</a></> },
    clear: { about: "empty the window", run: () => null },
  };

  const run = (typed: string) => {
    const asked = typed.trim();
    back.current = 0;
    setText("");
    if (!asked) return;
    const [name, ...rest] = asked.split(/\s+/);
    const key = name.toLowerCase();
    if (key === "clear") return setLines([]);
    const said = key === "sudo" ? <>You have my permission. <a href={`mailto:${profile.email}`}>Email me</a></>
      : Object.hasOwn(commands, key) ? commands[key].run(rest.join(" "))
      : `I don’t know ${name} yet. Type help.`;
    setLines((all) => [...all.slice(-40), { asked, said }]);
  };

  const keys = (e: KeyboardEvent) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    if (e.shiftKey) return; // moves the window
    e.preventDefault();
    back.current = Math.max(0, Math.min(lines.length, back.current + (e.key === "ArrowUp" ? 1 : -1)));
    setText(back.current ? lines[lines.length - back.current].asked : "");
  };

  return (
    <div className={s.terminal} onClick={() => !getSelection()?.toString() && matchMedia("(hover: hover)").matches && input.current?.focus({ preventScroll: true })}>
      <div className={s.lines} role="log" tabIndex={0} aria-label="Terminal output">
        {lines.map((l, i) => (
          <div key={i}>
            <p><b aria-hidden="true">~ %</b> {l.asked}</p>
            <div>{l.said}</div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <b aria-hidden="true">~ %</b>
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={keys} aria-label="Type a command" placeholder="type help" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" />
      </form>
      <div className={s.tries}>{START.map((c) => <button key={c} onClick={() => run(c)}>{c}</button>)}</div>
    </div>
  );
}
