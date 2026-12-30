import { projects } from "@/lib/data";

export type Kind = "board" | "duo" | "laptop" | "monitor" | "till";
export type Tone = "mist" | "sage" | "stone" | "clay";
export type Look = { kind: Kind; tone: Tone; wide: number; em: number; small?: { lines: [string, string]; em: number }; icon?: true };

/** All the projects stand round one circle */
export const COUNT = projects.length;
export const STEP = (Math.PI * 2) / COUNT;

/** Hue and chroma of each room. The same values are in gallery.module.css. */
export const tones: Record<Tone, [number, number]> = { mist: [232, 0.026], sage: [158, 0.03], stone: [215, 0.009], clay: [24, 0.02] };

/** The upright part of each device: size, height off the floor, thickness and lean. Its back carries the code. */
const lid = { sw: 1, sh: 0.634, yb: 0.012, t: 0.013, lean: 7 };
export const plates: Record<Kind, { sw: number; sh: number; yb: number; t: number; lean: number }> = {
  board: { sw: 1.06, sh: 0.6, yb: 0, t: 0.034, lean: 0 },
  laptop: lid,
  duo: lid,
  monitor: { sw: 0.92, sh: 0.584, yb: 0.08, t: 0.02, lean: 0 },
  till: { sw: 0.89, sh: 0.565, yb: 0.085, t: 0.026, lean: 9 },
};

// `wide` is the font width in percent and `em` the length of the name at that width,
// so that every name fills about the same wall
export const looks: Record<string, Look> = {
  "every-kurdish-voice": { kind: "board", tone: "mist", wide: 62, em: 5.84, small: { lines: ["Every Kurdish", "Voice"], em: 4.06 }, icon: true },
  maindol: { kind: "duo", tone: "sage", wide: 125, em: 4.49 },
  clinicos: { kind: "monitor", tone: "stone", wide: 125, em: 4.93 },
  roza: { kind: "laptop", tone: "clay", wide: 125, em: 2.9 },
  cashieros: { kind: "till", tone: "mist", wide: 125, em: 6.02 },
  nightframe: { kind: "duo", tone: "stone", wide: 125, em: 6.46, icon: true },
  gymos: { kind: "monitor", tone: "sage", wide: 125, em: 4.28 },
  "harem-darsim": { kind: "laptop", tone: "clay", wide: 62, em: 8, small: { lines: ["Harem Darsim", "Logistics"], em: 4.29 } },
  piramagroon: { kind: "laptop", tone: "sage", wide: 110, em: 6.6 },
  elern: { kind: "laptop", tone: "mist", wide: 125, em: 3.78 },
  basketinsight: { kind: "monitor", tone: "stone", wide: 100, em: 6.21 },
};
