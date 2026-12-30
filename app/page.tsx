import { readFileSync, readdirSync } from "node:fs";
import { Geologica, Spline_Sans_Mono, Vazirmatn } from "next/font/google";
import { codeToHtml } from "shiki";
import { projects } from "@/lib/data";
import Desktop from "@/components/os/Desktop";
import Wallpaper from "@/components/os/Wallpaper";

const ui = Geologica({ subsets: ["latin"], variable: "--ui" });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--os-mono", preload: false });
const arabic = Vazirmatn({ subsets: ["arabic"], variable: "--os-arabic", preload: false });

export default async function Page() {
  const folder = `${process.cwd()}/data/code`;
  const files = readdirSync(folder);
  const apps = await Promise.all(
    projects.map(async (p) => {
      const file = files.find((f) => f.startsWith(`${p.slug}.`))!;
      const source = readFileSync(`${folder}/${file}`, "utf8").trimEnd();
      const lang = { swift: "swift", py: "python", ts: "ts", js: "js" }[file.split(".").pop()!]!;
      return { ...p, html: await codeToHtml(source, { lang, theme: "github-dark-high-contrast" }) };
    })
  );
  return (
    <Desktop
      apps={apps}
      wallpaper={<Wallpaper />}
      today={new Date().toISOString().slice(0, 7)}
      fonts={`${ui.variable} ${mono.variable} ${arabic.variable}`}
    />
  );
}
