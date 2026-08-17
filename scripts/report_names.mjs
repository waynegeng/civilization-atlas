import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const p = JSON.parse(await readFile(path.join(ROOT, "data/polities.json"), "utf8"));
const r = JSON.parse(await readFile(path.join(ROOT, "data/regions.json"), "utf8"));
const m = JSON.parse(await readFile(path.join(ROOT, "data/macro_regions.json"), "utf8"));

const macMap = Object.fromEntries(m.map((x) => [x.id, x.name]));
const groups = {};

for (const x of p) {
  const sr = (x.home_seshat_region && x.home_seshat_region.name) || "(none)";
  const mac = macMap[x.home_seshat_region && x.home_seshat_region.mac_region] || "";
  const hasCoord = x.home_nga && x.home_nga.latitude ? "@" : ".";
  (groups[sr] = groups[sr] || []).push({
    n: x.long_name,
    y: `${x.start_year}-${x.end_year}`,
    c: hasCoord,
    mac
  });
}

let out = "";
for (const [sr, list] of Object.entries(groups).sort()) {
  out += `\n## ${sr} (${list.length})\n`;
  out += list
    .map((v) => `${v.c} ${v.n}  [${v.y}]  ${v.mac}`)
    .join("\n");
  out += "\n";
}

await writeFile(path.join(ROOT, "data/name_report.txt"), out, "utf8");
console.log("written", out.length, "chars");
