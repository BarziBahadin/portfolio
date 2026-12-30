"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

/** Gallery and Kilim are pages of their own, but they open and close like apps on the desktop. */
export const PLACES = [
  { id: "gallery", name: "Gallery" },
  { id: "kilim", name: "Kilim" },
] as const;
export type Place = "os" | (typeof PLACES)[number]["id"];

const TIME = { open: 1000, close: 900 };
const EASE = "cubic-bezier(0.62, 0.02, 0.12, 1)";
let moving = false;

/** Resolves once the page for `place` is on the screen */
const arrival = (place: Place) =>
  new Promise<void>((done) => {
    const here = () => {
      const page = document.querySelector(`[data-place="${place}"]`);
      // The turntable is set up before the animation starts, so the two never compete
      return page && (place !== "gallery" || document.querySelector("canvas[data-ready]"));
    };
    if (here()) return done();
    const finish = () => { watch.disconnect(); clearTimeout(limit); done(); };
    const watch = new MutationObserver(() => here() && finish());
    watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-ready"] });
    const limit = setTimeout(finish, 1500);
  });

/** The page as a picture the size of its icon. CSS crops it, so nothing is squashed. */
function asIcon(box: DOMRect | undefined): Keyframe {
  const { x, y, width, height } = box?.width ? box : new DOMRect(innerWidth / 2 - 24, innerHeight - 90, 48, 48);
  return { transform: `translate(${x}px, ${y}px)`, width: `${width}px`, height: `${height}px`, borderRadius: `${width * 0.25}px` };
}
const full = (): Keyframe => ({ transform: "translate(0px, 0px)", width: `${innerWidth}px`, height: `${innerHeight}px`, borderRadius: "0px" });

const iconOf = (place: Place) => document.querySelector(`[data-icon="${place}"] svg`)?.getBoundingClientRect();

/** Sets up the 3D table ahead of time, so Gallery opens at once */
export const warmGallery = () => { import("@/app/gallery/stage").then((m) => m.getStage()).catch(() => {}); };

export function useTravel() {
  const router = useRouter();
  return useCallback(async (to: Place) => {
    const from = (document.querySelector<HTMLElement>("[data-place]")?.dataset.place ?? "os") as Place;
    const href = to === "os" ? "/" : `/${to}`;
    if (moving || from === to) return;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(href);

    moving = true;
    const page = document.documentElement;
    const closing = to === "os";
    page.dataset.travel = closing ? "close" : "open";
    const start = iconOf(to);
    const played: Animation[] = [];
    const show = document.startViewTransition(async () => {
      router.push(href);
      await arrival(to);
    });
    try {
      await show.ready;
      const small = asIcon(closing ? iconOf(from) : start);
      const play = (which: "old" | "new", frames: Keyframe[], duration: number) =>
        played.push(page.animate(frames, { duration, easing: EASE, fill: "both", pseudoElement: `::view-transition-${which}(root)` }));
      if (closing) {
        play("old", [{ ...full(), opacity: 1 }, { opacity: 1, offset: 0.8 }, { ...small, opacity: 0 }], TIME.close);
        play("new", [{ transform: "scale(1.08)", filter: "brightness(0.72)" }, { transform: "scale(1)", filter: "brightness(1)" }], TIME.close);
      } else {
        play("new", [{ ...small, opacity: 0 }, { opacity: 1, offset: 0.2 }, { ...full(), opacity: 1 }], TIME.open);
        play("old", [{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(1.08)", filter: "brightness(0.72)" }], TIME.open);
      }
      await show.finished;
      if (closing) document.querySelector<HTMLElement>(`[data-icon="${from}"]`)?.focus({ preventScroll: true });
    } catch {
      // The browser skipped the animation, for example in a hidden tab. The page still changed.
    } finally {
      played.forEach((a) => a.cancel()); // or they would also hold the next trip
      moving = false;
      delete page.dataset.travel;
    }
  }, [router]);
}
