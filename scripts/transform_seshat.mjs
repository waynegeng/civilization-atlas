import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { DISPLAY_PHASES } from "./canonical.mjs";
import {
  notes,
  regionLabels,
  samplingAreas,
  familyNames,
  mapEditions,
  searchNames,
} from "./editions.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = async (name) =>
  JSON.parse(await readFile(path.join(root, "data", name + ".json"), "utf8"));
const save = (name, body) => writeFile(path.join(root, name), body, "utf8");
const manifest = await read("snapshot-sha256"),
  verification = await read("verification");
for (const [name, expected] of Object.entries(manifest)) {
  const content = await readFile(path.join(root, "data", name));
  if (createHash("sha256").update(content).digest("hex") !== expected)
    throw Error("Source snapshot differs from the verified edition: " + name);
}
const [records, regions, macros, pre, suc, index, names, boundaryNames, corrections, wd] =
  await Promise.all(
    [
      "polities",
      "regions",
      "macro_regions",
      "preceding_entities",
      "succeeding_entities",
      "boundary-index",
      "editorial-names",
      "boundary-names.zh",
      "boundary-corrections",
      "wikidata-labels",
    ].map(read),
  );
const groups = new Map(),
  source = new Map(),
  recordById = new Map(),
  byName = new Map();
const counts = {
  ...index.counts,
  records: records.length,
  regions: regions.length,
  noNGA: 0,
  translated: 0,
  linked: 0,
  partiallyLinked: 0,
  outside: 0,
  unknownId: 0,
  independent: 0,
  clippedKnown: 0,
  zeroYears: 0,
  unresolvedRelations: 0,
};
const audit = {
  boundaryExceptions: [],
  recordIssues: [],
  relationIssues: [],
  reviewed: notes,
  reviewedMapNames: mapEditions,
  correctedLocations: Object.keys(corrections).map(Number),
  repairedGeometryRows: index.repaired,
  rejectedGeometryRows: index.rejected,
};
const geoRegion = new Map(macros.map((m) => [m.id, m.name]));
function requireChinese(label, sourceName) {
  if (
    !label ||
    !/\p{Script=Han}/u.test(label) ||
    /[\p{L}\p{Nl}]/u.test(label.replace(/\p{Script=Han}/gu, ""))
  )
    throw Error("Missing Chinese title for " + sourceName);
  return label;
}
function boundaryTitle(name, wd) {
  const value = boundaryNames[name];
  return requireChinese(typeof value === "string" ? value : value?.[wd], name + " " + (wd || ""));
}
const group = (id, init) => {
  if (!groups.has(id)) groups.set(id, { id, ...init, slices: [], boundaries: [] });
  return groups.get(id);
};
const valid = (n) => typeof n === "number" && Number.isFinite(n);
const prevYear = (n) => (n === 1 ? -1 : n - 1),
  nextYear = (n) => (n === -1 ? 1 : n + 1);
for (const p of records) {
  if (source.has(p.name) || recordById.has(p.id)) throw Error("Duplicate upstream ID " + p.name);
  const local = names[p.name] || {},
    note = notes[p.name],
    label = requireChinese(local.zh, p.name);
  const macro = geoRegion.get(p.home_seshat_region?.mac_region) || p.home_nga?.world_region || "World";
  const where = p.home_seshat_region?.name || "Somewhere",
    id = local.group || "s-" + p.id;
  requireChinese(regionLabels[macro], macro);
  requireChinese(regionLabels[where], where);
  const e = group(id, {
    name: familyNames[id] || label,
    en: p.long_name,
    source: "seshat",
    sphere: macro,
    region: where,
    ...(note?.catalogOnly ? { catalogOnly: true } : {}),
    ...(local.wiki ? { wiki: local.wiki } : {}),
    ...(local.summary ? { summary: local.summary } : {}),
  });
  if (note?.catalogOnly) audit.recordIssues.push({ id: p.id, reason: "disputed-dates-catalog-only" });
  const from = note?.start ?? (p.start_year === 0 ? 1 : p.start_year);
  const to = note?.end ?? (p.end_year === 0 ? -1 : p.end_year);
  const nga = p.home_nga;
  const lat = nga?.latitude == null ? null : Number(nga.latitude),
    lng = nga?.longitude == null ? null : Number(nga.longitude);
  const hasPoint = valid(lat) && valid(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  if (!hasPoint) counts.noNGA++;
  if (local.zh) counts.translated++;
  if (!p.start_year || !p.end_year) {
    counts.zeroYears++;
    audit.recordIssues.push({ id: p.id, reason: "upstream-year-zero" });
  }
  if (/XXXXX/.test(p.long_name)) audit.recordIssues.push({ id: p.id, reason: "placeholder-name" });
  const phases = DISPLAY_PHASES[p.long_name] || [{}];
  for (const phase of phases) {
    const start = Math.max(from, phase.start ?? from),
      end = Math.min(to, phase.end ?? to);
    if (start > end) continue;
    e.slices.push({
      seshatId: p.id,
      slug: p.name,
      name: p.long_name,
      label: requireChinese(phase.label || label, p.name),
      start,
      end,
      sourceStart: p.start_year,
      sourceEnd: p.end_year,
      lat: hasPoint ? lat : null,
      lng: hasPoint ? lng : null,
      nga: hasPoint ? nga.name : null,
      ...(hasPoint ? { ngaZh: requireChinese(samplingAreas[nga.name], nga.name) } : {}),
      region: where,
      ...(phase.wiki ? { wiki: phase.wiki } : {}),
      ...(phase.summary ? { summary: phase.summary } : {}),
      ...(note ? { note } : {}),
      preceding: [],
      succeeding: [],
    });
  }
  const info = { p, e, label, periods: e.slices.filter((s) => s.seshatId === p.id) };
  source.set(p.name, info);
  recordById.set(p.id, info);
  if (!byName.has(p.long_name)) byName.set(p.long_name, []);
  byName.get(p.long_name).push(info);
}
for (const [name, list] of byName)
  if (list.length > 1)
    audit.recordIssues.push({ reason: "shared-source-name", name, ids: list.map((i) => i.p.id) });
for (const [kind, rows, key] of [
  ["preceding", pre, "preceding_entity"],
  ["succeeding", suc, "succeeding_entity"],
]) {
  for (const row of rows) {
    const owner = recordById.get(row.polity?.id);
    const matches = byName.get(row[key]) || [];
    const target = row.other_polity
      ? recordById.get(row.other_polity.id)
      : source.get(row[key]) || (matches.length === 1 ? matches[0] : null);
    if (!owner || !target || row.is_disputed || row.is_uncertain) {
      counts.unresolvedRelations++;
      audit.relationIssues.push({
        kind,
        row: row.id,
        owner: row.polity?.id ?? null,
        target: row[key],
        reason: !owner
          ? "no-owner"
          : row.is_disputed || row.is_uncertain
            ? "qualified"
            : "unresolved-target",
      });
      continue;
    }
    for (const s of owner.periods) if (!s[kind].includes(target.label)) s[kind].push(target.label);
  }
}

const boundaries = new Map();
function independentPart(row, from, to, edit) {
  const key = JSON.stringify([row.name, row.wd, edit?.label ?? ""]);
  if (!boundaries.has(key)) {
    const name = requireChinese(edit?.label || row.label, row.name);
    const alias = searchNames[row.name];
    boundaries.set(
      key,
      group(
        "c-" +
          row.row +
          (edit && !(edit.keepWholeRowId && from === row.from && to === row.to) ? "-" + from : ""),
        {
          source: "clio",
          name,
          en: row.name,
          sphere: "",
          region: "",
          ...(edit ? { note: edit } : {}),
          ...(alias && alias !== name ? { alias } : {}),
          ...(row.wd ? { wd: row.wd } : {}),
        },
      ),
    );
  }
  boundaries.get(key).boundaries.push({ ...row, from, to, sourceFrom: row.from, sourceTo: row.to });
}
function independent(row, from, to) {
  if (from > to) return;
  let cursor = from;
  for (const edit of mapEditions[row.name] || []) {
    const start = Math.max(cursor, edit.start ?? from),
      end = Math.min(to, edit.end ?? to);
    if (start > end) continue;
    if (cursor < start) independentPart(row, cursor, prevYear(start));
    independentPart(row, start, end, edit);
    cursor = nextYear(end);
  }
  if (cursor <= to) independentPart(row, cursor, to);
}
for (const raw of index.rows) {
  const row = { ...raw, label: boundaryTitle(raw.name, raw.wd) };
  if (raw.memberOf)
    row.memberLabel = raw.memberOf
      .split(";")
      .map((name) => boundaryTitle(name))
      .join("、");
  const correction = corrections[row.row];
  if (correction) {
    if (correction.original !== row.name)
      throw Error("Location correction no longer matches row " + row.row);
    row.geom = correction.geometry;
    row.correction = { text: correction.text, url: correction.url };
  }
  const owner = source.get(row.sid);
  const intervals = [];
  if (owner && !owner.e.catalogOnly) {
    // Intersect three independent constraints: map row, original ID's coverage,
    // and the reviewed display phase. A nearby name never creates a join.
    for (const s of owner.periods) {
      const from = Math.max(row.from, s.sourceStart || 1, s.start);
      const to = Math.min(row.to, s.sourceEnd || -1, s.end);
      if (from <= to) intervals.push([from, to]);
    }
  }
  const merged = [];
  for (const span of intervals.sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1);
    if (last && span[0] <= nextYear(last[1])) last[1] = Math.max(last[1], span[1]);
    else merged.push(span);
  }
  if (merged.length) {
    counts.linked++;
    if (merged[0][0] !== row.from || merged.at(-1)[1] !== row.to || merged.length > 1)
      counts.partiallyLinked++;
  } else if (!row.sid) counts.independent++;
  else if (!owner) counts.unknownId++;
  else counts.outside++;
  const unmatched = (from, to) => {
    if (from > to) return;
    // With a documented correction, retain contrary source dates in the ledger
    // without reintroducing the rejected historical name as an independent item.
    const excluded =
      owner &&
      ((notes[row.sid]?.end != null && from > notes[row.sid].end) ||
        (notes[row.sid]?.start != null && to < notes[row.sid].start));
    const reason = excluded
      ? "reviewed-date"
      : !row.sid
        ? "no-seshat-id"
        : !owner
          ? "unknown-id"
          : "outside-record";
    if (excluded) counts.clippedKnown++;
    audit.boundaryExceptions.push({ row: row.row, name: row.name, sid: row.sid, from, to, reason });
    if (!excluded) independent(row, from, to);
  };
  let cursor = row.from;
  for (const [from, to] of merged) {
    unmatched(cursor, prevYear(from));
    owner.e.boundaries.push({
      ...row,
      from,
      to,
      sourceFrom: row.from,
      sourceTo: row.to,
      record: owner.p.id,
    });
    cursor = nextYear(to);
  }
  unmatched(cursor, row.to);
}
for (const e of groups.values()) {
  const intervals = e.source === "clio" ? e.boundaries : e.slices;
  e.start = Math.min(...intervals.map((i) => i.start ?? i.from));
  e.end = Math.max(...intervals.map((i) => i.end ?? i.to));
  e.slices.sort((a, b) => a.start - b.start);
  e.boundaries.sort((a, b) => a.from - b.from || a.row - b.row);
}
counts.catalog = groups.size;
counts.seshatEntries = groups.size - boundaries.size;
counts.clioEntries = boundaries.size;
counts.withLinkedShapes = new Set(
  [...groups.values()].flatMap((e) => e.boundaries.map((b) => b.record).filter(Boolean)),
).size;
counts.labels = Object.keys(wd).length;
counts.boundaryTitles = Object.keys(boundaryNames).length;
const limits = [
  Math.min(...[...groups.values()].map((e) => e.start)),
  Math.max(...[...groups.values()].map((e) => e.end)),
];
await mkdir(path.join(root, "docs"), { recursive: true });
await save(
  "data/audit.json",
  JSON.stringify({ edition: verification.checked, counts, ...audit }) + "\n",
);
await save(
  "seshat_history_data.js",
  "// Seshat public data, CC BY-SA 4.0. Cliopatria v0.2.2, CC BY 4.0. Wikidata labels, CC0.\n" +
    "const ATLAS_META = " +
    JSON.stringify({ edition: verification.checked, counts, limits, regions: regionLabels }) +
    ";\n" +
    "const HISTORY_REGIONS = " +
    JSON.stringify([...groups.values()]) +
    ";\n",
);
console.log(JSON.stringify({ counts, limits }, null, 2));
