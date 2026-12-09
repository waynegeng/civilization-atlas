import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const verification = JSON.parse(
  await readFile(new URL("../data/verification.json", import.meta.url), "utf8"),
);
const script = execFileSync("git", ["show", verification.previous + ":seshat_history_data.js"], {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
});
const entities = vm.runInNewContext(script + "\nHISTORY_REGIONS");
const result = {
  boundaries: 0,
  nonOverlapping: 0,
  rings: 0,
  structurallyCollapsed: 0,
  nearZeroArea: 0,
};
for (const e of entities)
  for (const b of e.boundaries || []) {
    result.boundaries++;
    if (!e.slices.some((s) => s.start <= b.to && s.end >= b.from)) result.nonOverlapping++;
    const polygons = b.geom.type === "Polygon" ? [b.geom.coordinates] : b.geom.coordinates;
    for (const poly of polygons)
      for (const r of poly) {
        result.rings++;
        if (r.length < 4 || new Set(r.map((p) => p.join(","))).size < 3) result.structurallyCollapsed++;
        const twiceArea = r.reduce((a, p, i) => {
          const q = r[(i + 1) % r.length];
          return a + p[0] * q[1] - p[1] * q[0];
        }, 0);
        if (Math.abs(twiceArea) < 1e-8) result.nearZeroArea++;
      }
  }
assert.deepEqual(result, verification.previousBuild);
console.log(result);
