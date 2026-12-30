// Counts commits per day and project from the repos next to this one, into data/commits.json.
// Run by hand: node scripts/commits.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const repos = {
  "every-kurdish-voice": ["vi"],
  clinicos: ["OS-com/clinicOS"],
  maindol: ["maindol"],
  nightframe: ["OneShotOneNight"],
  gymos: ["OS-com/gymOS"],
  cashieros: ["OS-com/casherOS", "OS-com/casherOS-v2"],
  roza: ["RozaParty"],
  "harem-darsim": ["haremDarasim"],
  piramagroon: ["piramagroon/coming-soon"],
  elern: ["E-Lern"],
  basketinsight: ["BasketInsight"],
};
const root = new URL("../../", import.meta.url).pathname;
const days = {};
for (const [slug, folders] of Object.entries(repos)) {
  const seen = new Set();
  for (const folder of folders) {
    const log = execFileSync("git", ["-C", root + folder, "log", "--branches", "--no-merges", "--author=Barz", "--since=2026-01-01", "--format=%H %ad", "--date=short"], { encoding: "utf8" });
    for (const line of log.trim().split("\n").filter(Boolean)) {
      const [hash, day] = line.split(" ");
      if (seen.has(hash)) continue;
      seen.add(hash);
      ((days[day] ??= {})[slug] ??= 0, days[day][slug]++);
    }
  }
  console.log(slug, seen.size);
}
const sorted = Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(new URL("../data/commits.json", import.meta.url), JSON.stringify(sorted, null, 1) + "\n");
console.log(Object.keys(sorted).length, "days");
