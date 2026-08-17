import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadExistingData } from "./load_existing.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const STOP = new Set([
  "kingdom", "empire", "republic", "sultanate", "emirate", "khanate",
  "dynasty", "period", "era", "state", "confederation", "polity",
  "settlements", "settlement", "culture", "civilization", "phase",
  "kingdoms", "khaganate", "caliphate", "commonwealth", "emp"
]);
const LEADING = new Set([
  "early", "late", "middle", "classic", "classical", "post", "pre", "proto",
  "neo", "final", "incipient", "initial", "terminal", "archaic", "formative",
  "epiclassic", "monopalatial", "prepalatial", "old", "new", "high", "low",
  "western", "eastern", "northern", "southern", "great", "grand",
  "first", "second", "third", "first", "second", "third"
]);

function romanToEmpty(s) {
  return s.replace(/\b(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii|xiii|xiv|xv)\b$/i, "");
}

function norm(s) {
  let out = String(s).toLowerCase();
  out = out.replace(/[’'`]/g, "'");
  out = out.replace(/[^a-z0-9\u4e00-\u9fff' -]+/g, " ");
  out = romanToEmpty(out);
  const words = out.split(/[\s-]+/).filter(Boolean);
  let i = 0;
  while (i < words.length && LEADING.has(words[i])) {
    i += 1;
  }
  words.splice(0, i);
  const cleaned = words.filter((w) => !STOP.has(w));
  return cleaned.join(" ");
}

async function main() {
  const existing = await loadExistingData();
  const polities = JSON.parse(await readFile(path.join(ROOT, "data/polities.json"), "utf8"));

  const aliasToIds = {};
  for (const e of existing.HISTORY_REGIONS) {
    const keys = new Set([norm(e.en), norm(e.name)]);
    for (const k of keys) {
      if (!k) continue;
      (aliasToIds[k] = aliasToIds[k] || new Set()).add(e.id);
    }
  }

  const unmatched = [];
  for (const p of polities) {
    const key = norm(p.long_name);
    const ids = aliasToIds[key];
    if (!ids || ids.size === 0) {
      unmatched.push({ name: p.name, long: p.long_name, key, region: p.home_seshat_region?.name });
    }
  }

  const byRegion = {};
  for (const u of unmatched) {
    (byRegion[u.region] = byRegion[u.region] || []).push(`${u.long}   -> ${u.key}`);
  }

  let out = "";
  for (const [region, list] of Object.entries(byRegion).sort()) {
    out += `\n## ${region} (${list.length})\n${list.join("\n")}\n`;
  }
  await writeFileInWorkspace("data/unmatched.txt", out);
  console.log("matched", polities.length - unmatched.length, "of", polities.length);
  console.log("unmatched", unmatched.length);
}

async function writeFileInWorkspace(rel, content) {
  const { writeFile } = await import("node:fs/promises");
  await writeFile(path.join(ROOT, rel), content, "utf8");
}

main();
