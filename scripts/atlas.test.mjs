import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const context = vm.createContext({});
for (const file of ["seshat_history_data.js", "chronology.js", "map-labels.js"]) {
  vm.runInContext(await readFile(new URL("../" + file, import.meta.url), "utf8"), context);
}
const { entities, chronology, labels } = vm.runInContext(
  "({entities:HISTORY_REGIONS, chronology:AtlasChronology, labels:AtlasLabels})",
  context,
);
const byId = new Map(entities.map((entity) => [entity.id, entity]));
const at = (id, year) => chronology.atYear(byId.get(id), year);

test("Mongol records change at 1206 and retain the direction of succession", () => {
  assert.equal(at("early-mongols", 1000).name, "早期蒙古诸部");
  assert.equal(at("mongol-empire", 1000), null);
  assert.equal(at("early-mongols", 1206), null);
  const empire = at("mongol-empire", 1206);
  assert.equal(empire.name, "蒙古帝国");
  assert.deepEqual([...empire.periods[0].preceding], ["早期蒙古诸部"]);
  assert.deepEqual([...empire.periods[0].succeeding], ["元朝"]);
  assert.equal(at("mongol-empire", 1271), null);
  assert.equal(at("yuan", 1271).name, "元朝");
  assert.equal(at("late-mongols", 1369).name, "元以后蒙古诸部");
});

test("phase titles, original dates, transition years and gaps are distinct", () => {
  assert.equal(at("qin", -222).name, "秦国");
  assert.equal(at("qin", -221).name, "秦朝");
  assert.equal(at("qin", -221).periods[0].sourceStart, -338);
  assert.equal(at("han", 15), null);
  assert.equal(at("han", 25).name, "东汉");
  assert.equal(at("tang", 700).name, "武周");
  assert.equal(at("tang", 705).name, "唐朝");
  assert.equal(at("liao", 911).name, "契丹部族联盟");
  assert.equal(at("western-xia", 1035).name, "党项政权");
  assert.equal(at("western-xia", 1038).name, "西夏");
  assert.equal(at("song", 1000).name, "北宋");
  assert.equal(at("song", 1127).name, "南宋");
  assert.deepEqual(
    Array.from(at("song", 1127).periods, (p) => p.label),
    ["南宋", "北宋"],
  );
  assert.equal(at("qi-state", 220), null);
  assert.equal(at("southern-qi", 490).name, "南齐");
  assert.equal(at("khwarazm", -700), null);
  assert.equal(at("ancient-khwarazm", -700).name, "古代花剌子模");
});

test("every gap between source intervals stays empty outside the two carry-forward years", () => {
  for (const entity of entities) {
    const spans =
      entity.source === "clio"
        ? entity.boundaries.map((b) => ({ start: b.from, end: b.to }))
        : entity.slices;
    const sorted = [...spans].sort((a, b) => a.start - b.start);
    let end = sorted[0].end;
    for (const slice of sorted.slice(1)) {
      if (slice.start > end + 1) {
        assert.equal(chronology.atYear(entity, Math.floor((end + slice.start) / 2)), null, entity.id);
      }
      end = Math.max(end, slice.end);
    }
    if (chronology.referenceYear(end + 1) === end + 1)
      assert.equal(chronology.atYear(entity, end + 1), null, entity.id);
  }
});

test("2025 and 2026 share the complete 2024 atlas with the original source years", () => {
  const snapshot = (y) =>
    entities
      .filter((e) => chronology.covered(e, y))
      .map((e) => {
        const frame = chronology.atYear(e, y);
        assert.equal(frame.selectedYear, y);
        assert.equal(frame.referenceYear, 2024);
        assert.deepEqual(frame.boundaries, chronology.boundariesAt(e, y));
        return [frame.id, frame.name, frame.periods, frame.boundaries, frame.points, frame.capital];
      });
  const baseline = snapshot(2024);
  assert.equal(baseline.length, 206);
  assert.equal(baseline.filter(([, , , boundaries]) => boundaries.length).length, 194);
  for (const y of [2025, 2026]) assert.deepEqual(snapshot(y), baseline);
  for (const y of [-1, 1, 1000, 2023, 2027]) assert.equal(chronology.referenceYear(y), y);
  const newerRecord = { source: "seshat", start: 2025, end: 2027 };
  assert.equal(chronology.covered(newerRecord, 2025), false);
  assert.equal(chronology.atYear(newerRecord, 2026), null);
  assert.equal(chronology.covered(newerRecord, 2027), true);
});

test("a missing boundary uses the current record's point and older unsliced data still works", () => {
  const sample = {
    id: "sample",
    name: "Sample",
    start: 1,
    end: 20,
    lat: 7,
    lng: 8,
    slices: [
      { start: 1, end: 10, lat: 3, lng: 4 },
      { start: 11, end: 20, lat: 5, lng: 6 },
    ],
    boundaries: [
      {
        from: 1,
        to: 1,
        geom: {
          type: "Polygon",
          coordinates: [
            [
              [0, 0],
              [10, 0],
              [5, 5],
              [0, 0],
            ],
          ],
        },
      },
    ],
  };
  assert.equal(chronology.atYear(sample, 1).polygons.length, 1);
  assert.deepEqual(Array.from(chronology.atYear(sample, 15).points[0]), [5, 6]);
  const legacy = { id: "older", name: "旧数据", start: -1, end: 1, lat: 0, lng: 0 };
  assert.equal(chronology.atYear(legacy, -1).name, "旧数据");
  assert.equal(chronology.atYear(legacy, 0), null);
  assert.equal(chronology.yearAt(chronology.ordinal(-1) + 1), 1);
  assert.equal(chronology.yearAt(chronology.ordinal(1) - 1), -1);
});

test("anchors stay on a visible component and outside interior holes", () => {
  const square = (w, s, e, n) => [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
    [w, s],
  ];
  const item = {
    polygons: [[square(0, 0, 10, 10), square(2, 2, 8, 8)], [square(100, 0, 104, 4)]],
    points: [[0, 130]],
  };
  const betweenIslands = { west: 20, east: 90, south: -5, north: 15 };
  assert.equal(labels.candidates(item, betweenIslands).length, 0);
  const visible = labels.candidates(item, { west: 1, east: 9, south: 1, north: 9 });
  assert.ok(visible.length);
  assert.ok(
    visible.every(
      (p) => p.lng >= 1 && p.lng <= 9 && !(p.lng > 2 && p.lng < 8 && p.lat > 2 && p.lat < 8),
    ),
  );
  assert.equal(labels.candidates(item, { west: 3, east: 7, south: 3, north: 7 }).length, 0);
  assert.equal(labels.candidates(item, { west: 129, east: 131, south: -1, north: 1 })[0].lng, 130);
});
