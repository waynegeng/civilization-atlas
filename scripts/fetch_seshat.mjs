import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "data");
const BASE = "https://seshat-db.com/api";

async function fetchAll(resource, query = "") {
  let url = `${BASE}/${resource}/?format=json${query}`;
  const items = [];
  let page = 0;

  while (url) {
    page += 1;
    process.stderr.write(`  ${resource} page ${page}\n`);

    let payload;
    let attempt = 0;
    while (true) {
      try {
        const response = await fetch(url, {
          headers: {
            "User-Agent": "histoolry-data-pipeline/1.0",
            Accept: "application/json"
          },
          signal: AbortSignal.timeout(30000)
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} for ${url}`);
        }
        payload = await response.json();
        break;
      } catch (error) {
        attempt += 1;
        if (attempt >= 4) {
          throw error;
        }
        process.stderr.write(`    retry ${attempt} after error: ${error.message}\n`);
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
      }
    }

    if (payload.results) {
      items.push(...payload.results);
      url = payload.next || null;
    } else if (Array.isArray(payload)) {
      items.push(...payload);
      url = null;
    } else {
      url = null;
    }
  }

  return items;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const resources = [
    ["core/polities", "polities"],
    ["core/regions", "regions"],
    ["core/macro-regions", "macro_regions"],
    ["general/polity-preceding-entities", "preceding_entities"],
    ["general/polity-succeeding-entities", "succeeding_entities"]
  ];

  for (const [resource, filename] of resources) {
    process.stderr.write(`Fetching ${resource}\n`);
    const items = await fetchAll(resource);
    const outFile = path.join(OUT_DIR, `${filename}.json`);
    await writeFile(outFile, JSON.stringify(items, null, 2), "utf8");
    process.stderr.write(`  saved ${items.length} records -> ${outFile}\n`);
  }

  process.stderr.write("Done.\n");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
