import s from "./os.module.css";

// Ridges are drawn once on the server from a few chosen peaks, roughened with a fixed seed.
type Pt = [number, number];
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rough = (a: Pt, b: Pt, amount: number, depth: number, r: () => number): Pt[] => {
  if (!depth) return [a];
  const m: Pt = [(a[0] + b[0]) / 2 + (r() - 0.5) * amount * 0.5, (a[1] + b[1]) / 2 + (r() - 0.5) * amount];
  return [...rough(a, m, amount * 0.52, depth - 1, r), ...rough(m, b, amount * 0.52, depth - 1, r)];
};
const path = (points: Pt[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** `marks` alternate valley, peak, valley… Each peak gets a shaded face on its far side from the sun. */
function ridge(marks: Pt[], seed: number, amount: number, depth: number) {
  const r = random(seed);
  const sides = marks.slice(0, -1).map((m, i) => rough(m, marks[i + 1], amount, depth, r));
  const line = [...sides.flat(), marks[marks.length - 1]];
  const shade = marks.flatMap((peak, i) => {
    if (i % 2 === 0 || !marks[i + 1]) return [];
    const valley = marks[i + 1];
    const drop = valley[1] - peak[1];
    const foot: Pt = [peak[0] + (valley[0] - peak[0]) * 0.3, valley[1] + drop * 0.75];
    const spine = [...rough(peak, foot, drop * 0.34, 4, r), foot];
    const low: Pt = [valley[0] + 10, valley[1] + drop * 0.35];
    return [path([...sides[i], valley, low, ...spine.reverse()]) + "Z"];
  });
  return { fill: `${path(line)}L1700 1000L-100 1000Z`, shade: shade.join("") };
}

const far = ridge([[-100, 520], [40, 425], [150, 486], [330, 352], [455, 452], [540, 408], [660, 474], [850, 372], [960, 446], [1120, 330], [1290, 468], [1400, 398], [1500, 456], [1590, 410], [1700, 480]], 11, 46, 5);
const mid = ridge([[-100, 560], [90, 500], [240, 596], [430, 482], [610, 600], [760, 530], [900, 606], [1060, 520], [1230, 618], [1430, 486], [1700, 610]], 27, 44, 5);
const near = ridge([[-100, 640], [120, 646], [330, 700], [560, 610], [820, 708], [1010, 640], [1180, 700], [1370, 616], [1700, 720]], 41, 30, 5);
const hill = ridge([[-100, 742], [210, 706], [520, 772], [900, 722], [1240, 780], [1480, 730], [1700, 760]], 63, 14, 4);

export default function Wallpaper() {
  return (
    <svg className={s.wallpaper} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="os-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="oklch(0.885 0.022 195)" />
          <stop offset="0.28" stopColor="oklch(0.92 0.02 165)" />
          <stop offset="0.46" stopColor="oklch(0.935 0.045 85)" />
          <stop offset="0.6" stopColor="oklch(0.89 0.07 62)" />
        </linearGradient>
        <radialGradient id="os-glow">
          <stop offset="0" stopColor="oklch(0.97 0.05 88)" />
          <stop offset="1" stopColor="oklch(0.95 0.055 82)" stopOpacity="0" />
        </radialGradient>
        {/* Morning mist lying in each valley */}
        {["os-m1", "os-m2", "os-m3"].map((id, i) => (
          <linearGradient key={id} id={id} x1="0" y1={[380, 500, 620][i]} x2="0" y2={[600, 720, 800][i]} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={["oklch(0.755 0.052 45)", "oklch(0.64 0.045 75)", "oklch(0.52 0.042 145)"][i]} />
            <stop offset="1" stopColor={["oklch(0.87 0.045 62)", "oklch(0.79 0.04 85)", "oklch(0.66 0.04 130)"][i]} />
          </linearGradient>
        ))}
        {/* Shaded faces fade into the mist below them */}
        {[[340, 520], [490, 660], [610, 760], [700, 860]].map(([top, end], i) => (
          <linearGradient key={i} id={`os-s${i}`} x1="0" y1={top} x2="0" y2={end} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="oklch(0.28 0.05 170)" />
            <stop offset="1" stopColor="oklch(0.28 0.05 170)" stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      <rect width="1600" height="900" fill="url(#os-sky)" />
      <circle cx="690" cy="372" r="420" fill="url(#os-glow)" />
      <circle cx="690" cy="372" r="34" fill="oklch(0.985 0.03 92)" />
      {([[far, "url(#os-m1)", 0.17], [mid, "url(#os-m2)", 0.22], [near, "url(#os-m3)", 0.24], [hill, "oklch(0.425 0.042 160)", 0.22]] as const).map(([r, fill, shade], i) => (
        <g key={i}>
          <path d={r.fill} fill={fill} />
          <path d={r.shade} fill={`url(#os-s${i})`} opacity={shade} />
        </g>
      ))}
    </svg>
  );
}

/** The nearest hillside, with the oaks of the Zagros. The dock is its ground. */
const oaks = (() => {
  const r = random(5);
  return [90, 128, 150, 402, 431, 700, 716, 760, 1010, 1300, 1336, 1352, 1590, 1806, 1830, 2060, 2091, 2110, 2400, 2455, 2470, 2790, 2822, 3080].map((x) => ({ x, size: 7 + r() * 6 }));
})();
const slope = (x: number) => 40 - 9 * Math.sin(x / 260 + 0.6) - 5 * Math.sin(x / 97);
const ground = `M0 60${Array.from({ length: 161 }, (_, i) => `L${i * 20} ${slope(i * 20).toFixed(1)}`).join("")}L3200 60Z`;

export function Hillside() {
  return (
    <svg className={s.hillside} viewBox="0 0 3200 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={ground} />
      {oaks.map(({ x, size }) => {
        const y = slope(x);
        const n = (v: number) => v.toFixed(1);
        return (
          <g key={x}>
            <path d={`M${x - 1} ${n(y + 3)}v${n(-size - 3)}h2v${n(size + 3)}z`} />
            <ellipse cx={x} cy={n(y - size * 1.05)} rx={n(size)} ry={n(size * 0.72)} />
            <ellipse cx={n(x + size * 0.45)} cy={n(y - size * 1.45)} rx={n(size * 0.6)} ry={n(size * 0.5)} />
          </g>
        );
      })}
    </svg>
  );
}
