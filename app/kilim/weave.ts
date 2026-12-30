import { deflateSync } from "node:zlib";
import { bands, END, FRINGE, GAP, ROWS, WIDTHS, type Size } from "./bands";

/* Draws the textiles on the server, one stitch at a time, as small PNG files.
   A motif is a function from a stitch position to one of the dyes below. */

const dyes = {
  w: [226, 226, 217], // undyed wool
  k: [52, 40, 40], // walnut, dark
  b: [112, 80, 60], // walnut
  r: [150, 61, 53], // madder
  d: [108, 41, 51], // madder, dark
  p: [196, 146, 133], // madder, pale
  i: [38, 56, 91], // indigo
  s: [129, 156, 180], // indigo, pale
  g: [199, 159, 83], // pomegranate rind
  o: [98, 114, 84], // green
  e: [58, 78, 66], // green, dark
  u: [88, 66, 92], // madder over indigo
} as const;
type Dye = keyof typeof dyes;
const order = Object.keys(dyes) as Dye[];

const abs = Math.abs;
const mod = (n: number, m: number) => ((n % m) + m) % m;
/** Distance in steps two stitches wide, so a diagonal climbs like a stair */
const two = (n: number) => Math.floor((n + 1) / 2);

/** Splits x into the repeat it falls in and the distance to that repeat's middle */
const repeat = (x: number, p: number) => {
  const n = Math.round(x / p);
  return { n: abs(n), t: abs(x - n * p) };
};
/** Eight petals with ground showing between them; `turn` says which way a petal points */
const star = (x: number, y: number, wide: number, long: number) => {
  const low = Math.min(x, y);
  const reach = Math.max(x, y) - low;
  return low >= 1 && low <= wide && reach >= 1 && reach <= long ? (x > y ? 1 : 2) : 0;
};

/* ── Bands ── x counts from the middle, v from the middle row, a is |v|, f is half the field */
type Motif = (x: number, v: number, a: number, f: number) => Dye;
/** The repeat nearest to `want` that ends on a line of symmetry at both edges */
const fit = (f: number, want: number) => Math.round((2 * f + 1) / Math.max(1, Math.round((2 * f + 1) / want)));

const horns = ["######.", "####...", "##.....", "#..###.", "#....#.", "######."];

const motifs: Record<string, Motif> = {
  // Hooked medallions with a star inside
  "every-kurdish-voice": (x, v, a, f) => {
    const p = fit(f, 41);
    const { t, n } = repeat(x, p);
    const ring = two(t) + two(a);
    const petal = star(t, a, 2, 4);
    if (petal) return petal === 1 ? "w" : "g";
    if (ring <= 4) return ring === 0 ? "w" : "d";
    if (ring === 5) return "g";
    if (ring === 6) return n % 2 ? "e" : "i";
    if (ring === 7) return "w";
    for (const at of [2, 6, 10, 14]) {
      const edge = 14 - at;
      if ((a === at && t > edge && t <= edge + 4) || (t === edge + 4 && a > at && a <= at + 2) || (t === edge + 3 && a === at + 2)) return "w";
    }
    const corner = two(Math.round(p / 2 - 0.5) - t) + two(18 - a);
    if (corner <= 4) return (["w", "r", "i", "i", "g"] as const)[corner];
    if (abs(p / 2 - t) + a <= 2.6) return "g";
    return "r";
  },
  // A stepped river
  maindol: (x, v) => {
    const wave = abs(mod(x, 12) - 6) - 3 - v;
    if (wave === 0 || wave === 1) return "w";
    if (wave === 2) return "k";
    if (wave === 4 || wave === -3) return "g";
    return wave > 0 ? "o" : "e";
  },
  // Large eight-pointed stars
  clinicos: (x, v, a, f) => {
    const p = fit(f, 31);
    const { t } = repeat(x, p);
    const petal = star(t, a, 5, 6);
    if (petal) return petal === 1 ? "w" : "s";
    const side = p / 2 - t;
    const gem = side + a;
    if (gem < 1.6) return "w";
    if (gem < 3.6) return "r";
    if (gem < 4.6) return "g";
    const peak = side + (14 - a);
    if (peak < 2.6) return "w";
    if (peak < 5.6) return "r";
    if (peak < 6.6) return "g";
    if (t + (14 - a) <= 1) return "s";
    return "i";
  },
  // Paired horns
  roza: (x, v, a, f) => {
    const p = fit(f, 15);
    const { t, n } = repeat(x, p);
    if (t + a <= 1) return "g";
    if (horns[a]?.[t] === "#") return n % 2 ? "w" : "d";
    if (a <= 1 && t === Math.floor(p / 2)) return "w";
    return "p";
  },
  // Combs facing each other
  cashieros: (x, v, a, f) => {
    const p = fit(f, 21);
    const { t } = repeat(x, p);
    if (a >= 8 && t <= 8) return "k";
    if (t % 2 === 0 && t <= 8 && a >= 3 + t / 2) return "k";
    if (t + a <= 1) return "r";
    const gem = Math.floor(p / 2) - t + a;
    if (gem <= 6) return (["w", "w", "r", "r", "r", "w", "k"] as const)[gem];
    return "g";
  },
  // Diamond inside diamond
  nightframe: (x, v, a, f) => {
    const p = fit(f, 24);
    const { t, n } = repeat(x, p);
    const ring = two(t) + two(a);
    if (ring <= 5) return (n % 2 ? ["w", "k", "s", "s", "k", "w"] as const : ["w", "r", "g", "g", "k", "w"] as const)[ring];
    const corner = two(Math.floor(p / 2) - t) + two(10 - a);
    if (corner <= 2) return (["w", "g", "k"] as const)[corner];
    return "b";
  },
  // Stepped peaks that lock together
  gymos: (x, v, a, f) => {
    const p = fit(f, 24);
    const { t } = repeat(x, p);
    const top = 3 * Math.floor(t / 2) - 7;
    const up = t + abs(v - 4);
    const down = Math.floor(p / 2) - t + abs(v + 4);
    if (up <= 3) return (["w", "r", "r", "w"] as const)[up];
    if (down <= 3) return (["w", "g", "g", "k"] as const)[down];
    if (v >= top) return v === top || (t % 2 === 1 && v < top + 3) ? "k" : "o";
    return "w";
  },
  // Arrowheads running out from the middle
  "harem-darsim": (x, v, a) => {
    const c = mod(abs(x) + a - 5, 13);
    return c <= 1 ? "w" : c <= 4 ? "r" : c === 5 ? "w" : c === 9 ? "g" : "i";
  },
  // Snow on Piramagrun mountain
  piramagroon: (x, v, a, f) => {
    const top = repeat(x, fit(f, 16)).t - 4;
    return v < top ? "p" : v === top ? "k" : v <= top + 2 ? "w" : "b";
  },
  // Small stars between posts
  elern: (x, v, a, f) => {
    const p = fit(f, 14);
    const { t, n } = repeat(x, p);
    if (star(t, a, 2, 3)) return n % 2 ? "w" : "i";
    if (t === 0 && a === 0) return "r";
    if (t >= Math.floor(p / 2)) return a % 4 === 1 ? "w" : "i";
    return "s";
  },
  // A lattice
  basketinsight: (x, v, a, f) => {
    const { t } = repeat(x, fit(f, 8));
    const c = t + a;
    return c === 4 ? "g" : c <= 1 ? "w" : c >= 7 ? "p" : "u";
  },
};

/** The border that runs down both sides */
const side = (c: number, y: number, wide: number): Dye => {
  if (c === 0 || c === wide - 1) return "k";
  if (wide > 5 && (c === 1 || c === wide - 2)) return "r";
  const inner = wide > 5 ? c - 2 : c - 1;
  const deep = wide > 5 ? 5 : 3;
  const saw = abs(mod(y, 2 * deep) - deep);
  return inner < saw ? "i" : "w";
};

function kilim(size: Size) {
  const width = WIDTHS[size];
  const border = size === "s" ? 5 : 9;
  const mid = (width - 1) / 2;
  const field = mid - border;
  const centre = (ROWS - 1) / 2;
  return stitch(width, ROWS + FRINGE, (cx, y) => {
    if (y >= ROWS) return null;
    const fromEnd = Math.min(y, ROWS - 1 - y);
    if (fromEnd < END) return (["k", "i", "i", "w", "r"] as const)[fromEnd];
    const c = Math.min(cx, width - 1 - cx);
    if (c < border) return side(c, Math.round(y - centre), border);
    const x = cx - mid;
    const band = bands.find((b) => y < b.top + b.rows);
    if (band && y >= band.top) {
      const v = y - band.top - band.half;
      return motifs[band.slug](x, v, abs(v), field);
    }
    // Three rows between bands: dark, beads, dark
    const row = mod(y - (band ? band.top : ROWS - END), GAP);
    return row === 1 ? (mod(abs(x) + 1, 6) < 3 ? "w" : "g") : "k";
  });
}

/* ── Panel borders ── eleven stitches deep, cut into nine pieces by CSS border-image */
const DEPTH = 11;
type Edge = { every: number; lines: [Dye, Dye]; draw: (u: number, v: number, a: number) => Dye };
const from = (u: number, every: number) => Math.min(mod(u, every), every - mod(u, every));
const wave = ["##...##...", "#.....#...", "#..#..#...", "####..####", "...#..#..#", "...#.....#", "...##...##"];

const edges: Record<string, Edge> = {
  "every-kurdish-voice": { every: 11, lines: ["i", "g"], draw: (u, v, a) => { const c = from(u, 11) + a; return c === 0 ? "g" : c <= 2 ? "i" : c === 3 ? "w" : c >= 7 ? "g" : "r"; } },
  maindol: { every: 13, lines: ["e", "g"], draw: (u, v) => { const c = from(u, 13) - v; return c === 0 || c === 1 ? "w" : c === 2 ? "k" : c > 0 ? "o" : "e"; } },
  clinicos: { every: 11, lines: ["i", "s"], draw: (u, v, a) => { const t = from(u, 11); if (t + a <= 1) return "r"; if (Math.max(t, a) <= 2 || t + a <= 3) return "w"; return 5 - t + a <= 1 ? "s" : "i"; } },
  roza: { every: 10, lines: ["d", "w"], draw: (u, v) => (wave[v][mod(u, 10)] === "#" ? "d" : "p") },
  cashieros: { every: 13, lines: ["k", "r"], draw: (u, v, a) => { const t = from(u, 13); return t % 2 === 0 && t <= 4 && v >= t / 2 ? "k" : v === 6 && t <= 4 ? "k" : 6 - t + a <= 1 ? "r" : "g"; } },
  nightframe: { every: 17, lines: ["k", "g"], draw: (u, v, a) => { const near = from(u, 17) <= 4; const c = (near ? from(u, 17) : 8 - from(u, 17)) + a; return c === 3 ? "w" : c === 0 ? "w" : c < 3 ? (near ? "g" : "s") : "b"; } },
  gymos: { every: 9, lines: ["e", "r"], draw: (u, v) => { const top = 2 * Math.floor(from(u, 9)) - 1; return v >= top ? "o" : "w"; } },
  "harem-darsim": { every: 10, lines: ["i", "g"], draw: (u, v, a) => { const c = mod(u + a, 10); return c <= 1 ? "w" : c <= 4 ? "r" : c === 5 ? "w" : "i"; } },
  piramagroon: { every: 13, lines: ["b", "g"], draw: (u, v) => { const top = from(u, 13); return v < top ? "p" : v === top ? "k" : v <= top + 2 ? "w" : "b"; } },
  elern: { every: 11, lines: ["i", "w"], draw: (u, v, a) => { const t = from(u, 11); return star(t, a, 1, 2) ? "i" : t + a === 0 ? "r" : t === 5 ? "w" : "s"; } },
  basketinsight: { every: 6, lines: ["u", "g"], draw: (u, v, a) => { const c = from(u, 6) + a; return c === 3 ? "g" : c === 0 ? "w" : c === 6 ? "p" : "u"; } },
};

function frame(slug: string) {
  const { every, lines, draw } = edges[slug];
  const size = 2 * DEPTH + every;
  const line = (d: number): Dye | null => (d === 0 || d === DEPTH - 1 ? lines[0] : d === 1 || d === DEPTH - 2 ? lines[1] : null);
  return stitch(size, size, (x, y) => {
    const dx = Math.min(x, size - 1 - x);
    const dy = Math.min(y, size - 1 - y);
    if (dx >= DEPTH && dy >= DEPTH) return null;
    if (dx < DEPTH && dy < DEPTH) {
      // Corners turn the lines and hold one stepped diamond
      const edge = line(Math.min(dx, dy)) ?? line(Math.max(dx, dy));
      if (edge) return edge;
      const c = abs(dx - 5) + abs(dy - 5);
      return c === 3 ? lines[1] : c <= 1 ? "w" : lines[0];
    }
    const depth = dy < DEPTH ? dy : dx;
    // Counted from the middle of the repeat, so the border meets both corners the same way
    const along = (dy < DEPTH ? x : y) - DEPTH - Math.floor(every / 2);
    return line(depth) ?? draw(along, depth - 2, abs(depth - 5));
  });
}

/* ── Thread and PNG ── */
const PX = 4; // pixels across one stitch
const TONES = 5;
const SHADES = [1.07, 1.02, 0.97, 0.88, 0.7];
const LOOSE = order.length * TONES + 1; // two colours for the fringe

/** Weaves a picture: every stitch gets ribs, and a slit where two colours meet side by side */
function stitch(width: number, height: number, at: (x: number, y: number) => Dye | null) {
  const w = width * PX;
  const cells = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => at(x, y)));
  const raw = Buffer.alloc((w + 1) * height * PX);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dye = cells[y][x];
      const slit = dye && x + 1 < width && cells[y][x + 1] && cells[y][x + 1] !== dye;
      // The dye is never quite even: whole rows drift, and some stitches differ
      const drift = Math.sin(y * 0.9) + Math.sin(y * 0.37 + 2);
      const speck = mod(Math.sin(x * 127.1 + y * 311.7) * 43758.5, 1);
      const base = (drift > 0.7 ? 1 : drift < -0.9 ? -1 : 0) + (speck > 0.86 ? 1 : speck < 0.12 ? -1 : 0);
      for (let py = 0; py < PX; py++) {
        for (let px = 0; px < PX; px++) {
          let value = 0;
          if (dye) {
            let tone = 1 + Math.max(-1, Math.min(1, base));
            if (py === PX - 1) tone = Math.min(3, tone + 1);
            if (px === PX - 1) tone = slit ? 4 : Math.min(3, tone + 1);
            value = 1 + order.indexOf(dye) * TONES + tone;
          } else if (y >= ROWS && height === ROWS + FRINGE) {
            value = thread(x * PX + px, (y - ROWS) * PX + py);
          }
          raw[(y * PX + py) * (w + 1) + 1 + x * PX + px] = value;
        }
      }
    }
  }
  return png(w, height * PX, raw);
}

/** Warp ends knotted in small bunches */
function thread(x: number, y: number) {
  const bunch = mod(x, 12);
  const off = abs(bunch - 5.5);
  const end = FRINGE * PX - 2 - mod(Math.floor(x / 12) * 7, 5);
  if (y > end) return 0;
  if (y < 6) return off < 5.5 - y * 0.6 ? LOOSE + (bunch % 2) : 0;
  if (y < 10) return off < 2.6 ? LOOSE + 1 : 0;
  return off < 2 + (y - 10) * 0.16 && bunch % 2 === 0 ? LOOSE : 0;
}

const table = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function chunk(name: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(name), data]);
  let crc = 0xffffffff;
  for (const byte of body) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}
function png(width: number, height: number, raw: Buffer) {
  const colours = [[0, 0, 0], ...order.flatMap((d) => SHADES.map((s) => dyes[d].map((c) => Math.min(255, Math.round(c * s))))), [150, 143, 130], [118, 109, 98]];
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 3, 0, 0, 0], 8); // 8 bits, indexed colour
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head),
    chunk("PLTE", Buffer.from(colours.flat())),
    chunk("tRNS", Buffer.from([0])),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Every file the page can ask for */
export const parts: Record<string, () => Buffer> = {
  ...Object.fromEntries((Object.keys(WIDTHS) as Size[]).map((s) => [`kilim-${s}.png`, () => kilim(s)])),
  ...Object.fromEntries(Object.keys(edges).map((slug) => [`${slug}.png`, () => frame(slug)])),
};
