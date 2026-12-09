import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile, readdir } from "node:fs/promises";
const file = (name) => readFile(new URL("../" + name, import.meta.url), "utf8");
const json = async (name) => JSON.parse(await file("data/" + name + ".json"));
const [raw, index, audit] = await Promise.all(["polities", "boundary-index", "audit"].map(json));
const context = vm.createContext({});
for (const f of ["seshat_history_data.js", "geometry.js", "chronology.js"])
  vm.runInContext(await file(f), context);
const { entries, geo, time } = vm.runInContext(
  "({entries:HISTORY_REGIONS,geo:AtlasGeometry,time:AtlasChronology})",
  context,
);
const source = new Map(raw.map((p) => [p.id, p])),
  owners = new Map(entries.flatMap((e) => e.slices.map((s) => [s.seshatId, e])));
const at = (id, y) => time.atYear(owners.get(id), y);
test("all catalog titles, map titles, periods, places and relationships have Chinese names", async () => {
  const labels = await json("boundary-names.zh");
  const check = (s) => {
    assert.match(s, /\p{Script=Han}/u);
    assert.doesNotMatch(s.replace(/\p{Script=Han}/gu, ""), /[\p{L}\p{Nl}]/u, s);
  };
  for (const r of index.rows) {
    const name = labels[r.name];
    check(typeof name === "string" ? name : name[r.wd]);
  }
  assert.equal(audit.counts.translated, raw.length);
  assert.equal(Object.keys(labels).length, new Set(index.rows.map((r) => r.name)).size);
  for (const e of entries) {
    check(e.name);
    for (const s of e.slices) {
      check(s.label);
      if (s.nga) check(s.ngaZh);
      [...s.preceding, ...s.succeeding].forEach(check);
    }
    for (const b of e.boundaries) {
      check(b.label);
      if (b.memberOf) check(b.memberLabel);
    }
  }
  assert.equal(owners.get(52).name, "莫纳格里略文化");
  assert.equal(owners.get(671).name, "达荷美王国");
  assert.equal(labels["Qi Kingdom"].Q11180205, "齐国（秦末）");
  assert.equal(labels["Qi Kingdom"].Q1319681, "岐国（五代）");
  assert.equal(labels["Cuban Nationalists"], "古巴独立派");
});
test("modern name changes follow the display year and the island correction uses the right location", () => {
  const titles = (sourceName, y) =>
    Array.from(entries)
      .filter((e) => e.en === sourceName)
      .map((e) => time.atYear(e, y)?.name)
      .filter(Boolean);
  assert.deepEqual(titles("Former Yugoslav Republic of Macedonia", 2018), ["前南斯拉夫马其顿共和国"]);
  assert.deepEqual(titles("Former Yugoslav Republic of Macedonia", 2019), ["北马其顿共和国"]);
  assert.deepEqual(titles("People's Republic of Angola", 1991), ["安哥拉人民共和国"]);
  for (const y of [1992, 1996, 2024, 2026])
    assert.deepEqual(titles("People's Republic of Angola", y), ["安哥拉共和国"]);
  const island = time.atYear(
    entries.find((e) => e.en === "Saint Kitts"),
    2026,
  );
  assert.equal(island.boundaries[0].row, 12906);
  assert.equal(island.polygons.length, 1);
  const ring = island.polygons[0][0];
  const xs = ring.map(([x]) => x),
    ys = ring.map(([, y]) => y);
  assert.ok(Math.min(...xs) < -62.75 && -62.75 < Math.max(...xs));
  assert.ok(Math.min(...ys) < 17.33 && 17.33 < Math.max(...ys));
  assert.ok(xs.every((x) => x > -63));
});
test("every upstream polity is traceable, including homonyms, missing coordinates and held records", () => {
  assert.equal(owners.size, source.size);
  assert.deepEqual(new Set(owners.keys()), new Set(source.keys()));
  for (const e of entries)
    for (const s of e.slices) {
      const p = source.get(s.seshatId);
      assert.equal(p.name, s.slug);
      assert.equal(p.long_name, s.name);
      assert.equal(s.sourceStart, p.start_year);
      assert.equal(s.sourceEnd, p.end_year);
      if (!p.home_nga || p.home_nga.latitude == null) assert.equal(s.lat, null);
    }
  assert.notEqual(owners.get(235), owners.get(383));
  assert.equal(at(235, 1300), null);
  assert.equal(owners.get(235).catalogOnly, true);
  assert.ok(at(383, 1450));
  assert.equal(at(615, -1).periods[0].sourceEnd, 0);
  assert.equal(at(615, 1), null);
});
test("each mapped segment has the same source ID and fits that source's years", () => {
  const rows = new Map(index.rows.map((r) => [r.row, r]));
  for (const e of entries)
    for (const b of e.boundaries) {
      const raw = rows.get(b.row);
      assert.ok(raw);
      assert.equal(raw.g, b.g);
      assert.equal(raw.name, b.name);
      assert.equal(raw.from, b.sourceFrom);
      assert.equal(raw.to, b.sourceTo);
      assert.ok(b.from >= raw.from && b.to <= raw.to);
      if (e.source === "clio") {
        assert.equal(b.record, undefined);
        continue;
      }
      const p = source.get(b.record);
      assert.ok(p);
      assert.equal(p.name, raw.sid);
      assert.ok(b.from >= p.start_year && b.to <= p.end_year);
      assert.ok(e.slices.some((s) => s.seshatId === b.record && s.start <= b.from && b.from <= s.end));
      assert.ok(e.slices.some((s) => s.seshatId === b.record && s.start <= b.to && b.to <= s.end));
    }
});
test("source-only and linked ranges reconcile every original political map row exactly once", () => {
  const spans = new Map(index.rows.map((r) => [r.row, []]));
  for (const e of entries) for (const b of e.boundaries) spans.get(b.row).push([b.from, b.to]);
  for (const r of audit.boundaryExceptions)
    if (r.reason === "reviewed-date") spans.get(r.row).push([r.from, r.to]);
  for (const r of index.rows) {
    const list = spans.get(r.row).sort((a, b) => a[0] - b[0]);
    assert.ok(list.length, "row " + r.row);
    assert.equal(list[0][0], r.from);
    assert.equal(list.at(-1)[1], r.to);
    for (let i = 1; i < list.length; i++) {
      assert.equal(time.ordinal(list[i][0]), time.ordinal(list[i - 1][1]) + 1, "row " + r.row);
    }
  }
  const c = audit.counts;
  assert.equal(c.features, c.relations + c.validRows + index.rejected.length);
  assert.equal(c.validRows, c.linked + c.outside + c.unknownId + c.independent);
});
test("historical dates and attested upstream coverage stay distinct", () => {
  assert.equal(at(395, 1000), null);
  assert.ok(at(395, 855));
  assert.ok(at(398, 855));
  assert.equal(at(601, 1918), null);
  assert.ok(at(601, 1922));
  assert.ok(at(737, 1949));
  assert.equal(at(737, 1949).periods[0].sourceStart, 1950);
  assert.equal(at(737, 1949).points.length, 0);
  assert.ok(at(784, 1912));
  assert.ok(at(931, 1979));
  assert.equal(at(802, 1701).name, "普鲁士王国");
  assert.equal(at(35, -1000).name, "柬埔寨青铜时代");
  assert.equal(at(110, -100).name, "哈斯蒙尼时期的犹太");
  assert.equal(at(384, -450).name, "古印度十六大国时期");
  const names = (y) => entries.map((e) => time.atYear(e, y)?.name);
  assert.ok(names(1000).includes("大瞿越"));
  assert.ok(!names(1000).includes("西夏"));
  assert.ok(names(1038).includes("西夏"));
  assert.ok(names(1054).includes("大越"));
  assert.equal(at(425, 1000).capital.name, "汴京");
  assert.equal(at(426, 1137).capital, null);
  assert.equal(at(426, 1138).capital.name, "临安");
});
test("all local geometry blocks decode with closed, non-degenerate polygon rings", async () => {
  for (const name of await readdir(new URL("../geometry/", import.meta.url)))
    vm.runInContext(await file("geometry/" + name), context);
  for (let i = 0; i < index.counts.geometries; i++) {
    const g = geo.get(i);
    assert.ok(g?.coordinates.length, "geometry " + i);
    for (const p of g.coordinates)
      for (const r of p) {
        assert.ok(r.length >= 4);
        assert.equal(r[0][0], r.at(-1)[0]);
        assert.equal(r[0][1], r.at(-1)[1]);
        assert.ok(r.some((pt) => pt[0] !== r[0][0]) && r.some((pt) => pt[1] !== r[0][1]));
      }
  }
});
