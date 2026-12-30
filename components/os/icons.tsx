import type { ReactNode } from "react";

/** One drawing per app, on a 48 unit tile. [tile colour, drawing] */
const art: Record<string, [string, ReactNode]> = {
  // Shoot over ploughed rows
  maindol: ["#d5e3c6", <>
    <path d="M0 33c14-5 34-5 48 0v3a12 12 0 0 1-12 12H12A12 12 0 0 1 0 36z" fill="#6b4a30" />
    <path d="M24 30.500V48M17 31 9 47.500M31 31l8 16.500M10.500 32.500 1.500 42M37.500 32.500l9 9.500" stroke="#8f6a48" strokeWidth="1.800" />
    <path d="M24 33V19" stroke="#2c6440" strokeWidth="2.600" strokeLinecap="round" />
    <path d="M24 23c-9 1-13-4-13-11 8 0 13 3 13 11z" fill="#2c6440" />
    <path d="M24 19c0-7 4-11 12-11 0 8-4 12-12 11z" fill="#4b8a54" />
  </>],
  // Patient records, added on top of each other
  clinicos: ["#2b5580", <>
    <rect x="16" y="8" width="22" height="28" rx="3" fill="#7fa6cb" />
    <rect x="13" y="10.500" width="22" height="28" rx="3" fill="#b9d2e8" />
    <rect x="10" y="13" width="22" height="28" rx="3" fill="#fff" />
    <path d="M18.700 18h4.600v4.700H28v4.600h-4.700V32h-4.600v-4.700H14v-4.600h4.700z" fill="#2b5580" />
    <path d="M14 36.500h9" stroke="#7fa6cb" strokeWidth="2" strokeLinecap="round" />
  </>],
  // Sealed invitation
  roza: ["#6f2434", <>
    <rect x="7" y="13" width="34" height="23" rx="2.500" fill="#e9bdb7" />
    <path d="m8 35 12.500-11h7L40 35z" fill="#dda59f" />
    <path d="M7.500 14.300 24 28l16.500-13.700A2.500 2.500 0 0 0 38.500 13h-29a2.500 2.500 0 0 0-2 1.300z" fill="#f6dcd6" />
    <circle cx="24" cy="26" r="5.600" fill="#c79a4b" />
    <path d="M24 29v-4.500M24 25.500c-2.400 0-2.800-1.400-2.700-2.700 1.600 0 2.700.8 2.700 2.700zM24 25.500c2.400 0 2.800-1.400 2.700-2.700-1.600 0-2.700.8-2.700 2.700z" stroke="#6f2434" strokeWidth="1" fill="none" strokeLinejoin="round" />
  </>],
  // Receipt coming out of the till
  cashieros: ["#e27a37", <>
    <rect x="7" y="9" width="34" height="8" rx="4" fill="#21304a" />
    <path d="M13 13h22v24l-3.670-3-3.670 3L24 34l-3.670 3-3.670-3L13 37z" fill="#fffaf2" />
    <path d="M17.500 19h7M17.500 23.500h5M29 19h1.500M28 23.500h2.500" stroke="#b9ab97" strokeWidth="2" strokeLinecap="round" />
    <path d="M17.500 28.500h13" stroke="#21304a" strokeWidth="2.800" strokeLinecap="round" />
  </>],
  // Dumbbell inside a scan frame
  gymos: ["#16261f", <>
    <path d="M9 16v-4a3 3 0 0 1 3-3h4M32 9h4a3 3 0 0 1 3 3v4M39 32v4a3 3 0 0 1-3 3h-4M16 39h-4a3 3 0 0 1-3-3v-4" stroke="#6f9a83" strokeWidth="2.400" fill="none" strokeLinecap="round" />
    <path d="M18 24h12" stroke="#bfe545" strokeWidth="3.200" />
    <path d="M17 17.500v13M31 17.500v13" stroke="#bfe545" strokeWidth="4.200" strokeLinecap="round" />
    <path d="M12.300 21v6M35.700 21v6" stroke="#bfe545" strokeWidth="3.200" strokeLinecap="round" />
  </>],
  // Freighter with containers
  "harem-darsim": ["#dcb055", <>
    <path d="M14 18h6.500v6H14zM21.500 18H28v6h-6.500z" fill="#a8492f" /><path d="M21.500 11H28v6h-6.500zM29 18h4v6h-4z" fill="#f8eed8" />
    <path d="M34.500 12h4v12h-4z" fill="#2b2c30" />
    <path d="M6 25.500h36l-4.500 10h-26z" fill="#2b2c30" />
    <path d="M5 38c3.200-2.600 6.300-2.600 9.500 0s6.300 2.600 9.500 0 6.300-2.600 9.500 0 6.300 2.600 9.500 0" stroke="#fff6df" strokeWidth="2.600" fill="none" strokeLinecap="round" />
  </>],
  // Open book that plays
  elern: ["#3f6ea6", <>
    <path d="M24 15c-4-3.300-9.500-4-17-4v23c7.500 0 13 .8 17 4z" fill="#fff" /><path d="M24 15c4-3.300 9.500-4 17-4v23c-7.500 0-13 .8-17 4z" fill="#cfe0f2" />
    <path d="M20 18.300v11.400a1 1 0 0 0 1.500.9l9.500-5.700a1 1 0 0 0 0-1.800l-9.500-5.700a1 1 0 0 0-1.500.9z" fill="#ef9b45" />
  </>],
  // Basket of linked points
  basketinsight: ["#5d4a7d", <>
    <path d="M15 20 21 10l8 5 5-4.500" stroke="#cdbfe6" strokeWidth="1.800" fill="none" />
    <circle cx="21" cy="10" r="3.200" fill="#f0c46c" /><circle cx="29" cy="15" r="3.200" fill="#7cc7b4" /><circle cx="14.500" cy="18.500" r="3.200" fill="#ef9d8a" /><circle cx="35" cy="10.500" r="2.500" fill="#fff" />
    <path d="M7 22h34l-3.600 15.500a3 3 0 0 1-3 2.500H13.600a3 3 0 0 1-3-2.500z" fill="#f3edfb" />
    <path d="M17 27l1 8M24 27v8M31 27l-1 8" stroke="#5d4a7d" strokeWidth="2.200" strokeLinecap="round" />
  </>],
  about: ["#f0d2ab", <>
    <circle cx="31" cy="16" r="5.500" fill="#fffaf0" />
    <path d="m0 36 14-17 8 9 6-6 20 17a12 12 0 0 1-12 9H12A12 12 0 0 1 0 36z" fill="#b57b5c" />
    <path d="M0 40c10-7 20-6 28-2 7 3 13 2 19.500 1A12 12 0 0 1 36 48H12A12 12 0 0 1 0 40z" fill="#2e5147" />
  </>],
  commits: ["#e8ebe2", <>
    {["#cfd6cb", "#4aa294", "#cfd6cb", "#e0935a", "#4aa294", "#4aa294", "#cfd6cb", "#6c97bf", "#6c97bf"].map((c, i) => (
      <rect key={i} x={9 + (i % 3) * 11} y={9 + Math.floor(i / 3) * 11} width="8.500" height="8.500" rx="2" fill={c} />
    ))}
  </>],
  // Snow on the mountain the factory is named after, and a drop of milk
  piramagroon: ["#e9dfb8", <>
    <path d="M0 38 15 17l7 8 7-10 19 23a12 12 0 0 1-12 10H12A12 12 0 0 1 0 38z" fill="#2c5a48" />
    <path d="m15 17 7 8-3.500 3-3.500-3-4 3.500-3-1.500zM29 15l9.500 11.500-4.500 1.500-4-4-4 3-3-3.500z" fill="#fff" />
    <path d="M24 31c3.500 4.500 5 6.500 5 9a5 5 0 0 1-10 0c0-2.500 1.500-4.500 5-9z" fill="#fff" />
  </>],
  terminal: ["#1d2b27", <>
    <path d="m11 15 9 8.500-9 8.500" fill="none" stroke="#f0c68a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="M24 34h13" stroke="#e9f0ec" strokeWidth="4" strokeLinecap="round" />
  </>],
  // A yellow page with a corner turned
  notes: ["#f3d98b", <>
    <path d="M12 9h17l8 8v22H12z" fill="#fffaf0" /><path d="M29 9l8 8h-8z" fill="#d9b85c" />
    <path d="M17 22h15M17 27.500h15M17 33h9" stroke="#8a7440" strokeWidth="2.400" strokeLinecap="round" />
  </>],
  // Phone and laptop on a turntable
  gallery: ["#c6dbe6", <>
    <ellipse cx="24" cy="36" rx="19" ry="6" fill="#7f9fb0" /><ellipse cx="24" cy="34.500" rx="19" ry="6" fill="#f3f8fa" />
    <rect x="10" y="14" width="20" height="14" rx="2" fill="#164a62" /><path d="M7 30.500h26l-2-2.500H9z" fill="#4f7388" />
    <rect x="30" y="17" width="9.500" height="17" rx="2.500" fill="#e58a4e" />
  </>],
  // One stepped diamond on a woven ground
  kilim: ["#9c3a32", <>
    <path d="M22 8h4v4h4v4h4v4h4v8h-4v4h-4v4h-4v4h-4v-4h-4v-4h-4v-4h-4v-8h4v-4h4v-4h4z" fill="#eceee6" />
    <path d="M22 14h4v4h4v4h4v4h-4v4h-4v4h-4v-4h-4v-4h-4v-4h4v-4h4z" fill="#22335c" /><path d="M22 20h4v2h2v4h-2v2h-4v-2h-2v-4h2z" fill="#d6a748" />
    <path d="M0 14l5 5v10l-5 5zM48 14l-5 5v10l5 5z" fill="#d6a748" />
  </>],
  experience: ["#cbd9d2", <>
    <path d="M10 37h9M10 29h15M19 21h13M27 13h11" stroke="#2e5147" strokeWidth="4.600" strokeLinecap="round" />
  </>],
  contact: ["#b9d3da", <>
    <path d="M8 23.500 40 9 31.500 39l-9-9.500z" fill="#fff" /><path d="M40 9 22.500 29.500 21 38l5.500-4.300" fill="#7ba6b2" /><path d="M8 23.500 40 9 19 27.500z" fill="#f3fafb" />
  </>],
};

const REAL = new Set(["every-kurdish-voice", "nightframe"]);

export function AppIcon({ id }: { id: string }) {
  // Apps that are on an iPhone keep their real icon
  if (REAL.has(id)) return <svg viewBox="0 0 48 48" aria-hidden="true"><image href={`/work/icon-${id}.webp`} width="48" height="48" /></svg>;
  const [tile, drawing] = art[id];
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill={tile} />
      {drawing}
    </svg>
  );
}

const lines = {
  close: "M4 4l8 8M12 4l-8 8",
  min: "M8 2.500v7M5 7l3 3 3-3M3 13.500h10",
  max: "M9.500 3H13v3.500M6.500 13H3V9.500M13 3 9 7M3 13l4-4",
  restore: "M13 6.500H9.500V3M3 9.500h3.500V13M9.500 6.500l4-4M6.500 9.500l-4 4",
  prev: "M13 8H3M7 4 3 8l4 4",
  next: "M3 8h10M9 4l4 4-4 4",
  back: "M10 3 5 8l5 5",
};
export const Line = ({ name }: { name: keyof typeof lines }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round">
    <path d={lines[name]} />
  </svg>
);
