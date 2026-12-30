import { projects } from "@/lib/data";
import commits from "@/data/commits.json";

/** Rows between two bands, and the plain stripes at each end */
export const GAP = 3;
export const END = 5;

/** Total commits for each project */
const count = (slug: string) =>
  Object.values(commits as Record<string, Record<string, number>>).reduce((sum, day) => sum + (day[slug] ?? 0), 0);

let next = END + GAP;
/** One band per project, in carousel order. Rows grow with the square root of the commits, up to a cap. */
export const bands = projects.map((p) => {
  const total = count(p.slug);
  const half = Math.min(18, Math.round(1.2 * Math.sqrt(total) + 1.6));
  const rows = 2 * half + 1;
  const top = next;
  next += rows + GAP;
  return { slug: p.slug, name: p.name, commits: total, half, rows, top };
});
export const ROWS = next + END;
/** Rows of loose thread below the last stripe */
export const FRINGE = 7;

/** Kilim widths in stitches: phone, tablet, desktop */
export const WIDTHS = { s: 49, m: 101, l: 141 } as const;
export type Size = keyof typeof WIDTHS;
