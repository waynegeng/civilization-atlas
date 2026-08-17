import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadExistingData } from "./load_existing.mjs";
import {
  EXTRA_ALIASES,
  NEW_ENTITIES,
  NAME_OVERRIDES,
  SLUG_OVERRIDES,
  PATTERNS,
  REGION_FALLBACKS,
  REGION_ADDITIONS,
  SPHERE_ADDITIONS,
  SPHERE_REGION_OVERRIDES
} from "./canonical.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const STOP_WORDS = new Set([
  "kingdom", "empire", "republic", "sultanate", "emirate", "khanate",
  "dynasty", "period", "era", "state", "confederation", "polity",
  "settlements", "settlement", "culture", "civilization", "phase",
  "kingdoms", "khaganate", "caliphate", "commonwealth", "principality",
  "duchy", "electorate", "federation", "dominion", "imamate", "emirates",
  "principalities", "kingdoms", "emp", "of", "the", "and", "in", "on",
  "at", "for", "with", "dynasties", "imperial", "royal", "mongols", "turks",
  "age"
]);

const LEADING_WORDS = new Set([
  "early", "late", "middle", "classic", "classical", "post", "pre", "proto",
  "neo", "final", "incipient", "initial", "terminal", "archaic", "formative",
  "epiclassic", "monopalatial", "prepalatial", "old", "new", "high", "low",
  "western", "eastern", "northern", "southern", "great", "grand",
  "first", "second", "third", "antebellum", "interwar", "modern", "medieval",
  "renaissance", "neolithic", "bronze", "iron", "copper", "chalcolithic",
  "contemporary", "postclassic"
]);

const CLIO_BOUNDARY_FILE = "cliopatria_polities_only.geojson";
// Minimum Douglas-Peucker tolerance in degrees (keeps small polities detailed).
const CLIO_TOLERANCE_MIN = 0.02;
// Larger geometries are simplified proportionally to their bounding-box diagonal.
const CLIO_TOLERANCE_RATIO = 0.002;
// Decimal places for boundary coordinates (3 = ~111 m, 4 = ~11 m).
const CLIO_PRECISION = 2;
// Maximum number of years a missing interval may be forward-filled from the
// previous boundary before we leave it as a gap (handled by point fallback).
const CLIO_FILL_MAX_GAP = 300;
// Treat modern states that are still present at this year as continuing to now,
// so they do not vanish at the far end of the timeline.
const PRESENT_YEAR = 2025;

function normalize(value) {
  let out = String(value).toLowerCase();
  out = out.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  out = out.replace(/\([^)]*\)/g, " ");
  out = out.replace(/[’'`]/g, "'");
  out = out.replace(/[^a-z0-9\u4e00-\u9fff' -]+/g, " ");
  out = out.replace(/\b(?:i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii|xiii|xiv|xv)\b$/i, " ");
  let words = out.split(/[\s-]+/).filter(Boolean);
  let i = 0;
  while (i < words.length && LEADING_WORDS.has(words[i])) {
    i += 1;
  }
  words = words.slice(i);
  let j = words.length;
  while (j > 0 && LEADING_WORDS.has(words[j - 1])) {
    j -= 1;
  }
  words = words.slice(0, j);
  words = words.filter((word) => !STOP_WORDS.has(word) && !/^\d+$/.test(word));
  return words.join(" ");
}

function slugBase(slug) {
  return String(slug).replace(/_\d+$/, "");
}

function roundCoord(value, precision) {
  const factor = Math.pow(10, precision);
  return Math.round(value * factor) / factor;
}

function perpendicularDistance(point, a, b) {
  const x = point[0];
  const y = point[1];
  const ax = a[0];
  const ay = a[1];
  const bx = b[0];
  const by = b[1];
  const dx = bx - ax;
  const dy = by - ay;
  if (dx === 0 && dy === 0) {
    return Math.hypot(x - ax, y - ay);
  }
  const t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy);
  const clamped = Math.max(0, Math.min(1, t));
  const cx = ax + clamped * dx;
  const cy = ay + clamped * dy;
  return Math.hypot(x - cx, y - cy);
}

function simplifyRing(ring, tolerance, precision) {
  if (!ring || ring.length <= 2) {
    return ring
      ? ring.map((p) => [roundCoord(p[0], precision), roundCoord(p[1], precision)])
      : ring;
  }

  const keep = new Array(ring.length).fill(false);
  keep[0] = true;
  keep[ring.length - 1] = true;
  const stack = [[0, ring.length - 1]];

  while (stack.length) {
    const [first, last] = stack.pop();
    if (last <= first + 1) {
      continue;
    }
    let maxDist = 0;
    let index = -1;
    for (let i = first + 1; i < last; i += 1) {
      const dist = perpendicularDistance(ring[i], ring[first], ring[last]);
      if (dist > maxDist) {
        maxDist = dist;
        index = i;
      }
    }
    if (maxDist > tolerance) {
      keep[index] = true;
      stack.push([first, index]);
      stack.push([index, last]);
    }
  }

  const out = [];
  let prev = null;
  for (let i = 0; i < ring.length; i += 1) {
    if (!keep[i]) {
      continue;
    }
    const point = [roundCoord(ring[i][0], precision), roundCoord(ring[i][1], precision)];
    if (!prev || prev[0] !== point[0] || prev[1] !== point[1]) {
      out.push(point);
      prev = point;
    }
  }

  if (out.length < 3) {
    return ring.map((p) => [roundCoord(p[0], precision), roundCoord(p[1], precision)]);
  }
  return out;
}

function simplifyGeometry(geometry) {
  if (!geometry) {
    return null;
  }
  const bbox = geometryBBox(geometry);
  const diagonal = Math.hypot(bbox[2] - bbox[0], bbox[3] - bbox[1]);
  const tolerance = Math.max(CLIO_TOLERANCE_MIN, diagonal * CLIO_TOLERANCE_RATIO);
  if (geometry.type === "Polygon") {
    return {
      type: "Polygon",
      coordinates: geometry.coordinates.map((ring) => simplifyRing(ring, tolerance, CLIO_PRECISION))
    };
  }
  if (geometry.type === "MultiPolygon") {
    return {
      type: "MultiPolygon",
      coordinates: geometry.coordinates.map((polygon) =>
        polygon.map((ring) => simplifyRing(ring, tolerance, CLIO_PRECISION))
      )
    };
  }
  return null;
}

function geometryBBox(geometry) {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  const polys = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polys) {
    for (const ring of polygon) {
      for (const point of ring) {
        if (point[0] < minLng) minLng = point[0];
        if (point[0] > maxLng) maxLng = point[0];
        if (point[1] < minLat) minLat = point[1];
        if (point[1] > maxLat) maxLat = point[1];
      }
    }
  }
  return [minLng, minLat, maxLng, maxLat];
}

function geometrySignature(area, geometry) {
  const bbox = geometryBBox(geometry).map((value) => value.toFixed(2)).join(",");
  const areaBucket = area ? Number(area).toPrecision(3) : 0;
  return bbox + "|" + areaBucket;
}

async function main() {
  const existing = await loadExistingData();
  const polities = JSON.parse(await readFile(path.join(ROOT, "data/polities.json"), "utf8"));
  const regions = JSON.parse(await readFile(path.join(ROOT, "data/regions.json"), "utf8"));
  const macroRegions = JSON.parse(await readFile(path.join(ROOT, "data/macro_regions.json"), "utf8"));
  const preceding = JSON.parse(await readFile(path.join(ROOT, "data/preceding_entities.json"), "utf8"));
  const succeeding = JSON.parse(await readFile(path.join(ROOT, "data/succeeding_entities.json"), "utf8"));

  const sphereMeta = { ...existing.SPHERE_META, ...SPHERE_ADDITIONS };
  const regionMeta = { ...existing.REGION_META, ...REGION_ADDITIONS };

  const canonical = [];
  const byId = new Map();

  function register(entity) {
    if (byId.has(entity.id)) {
      return byId.get(entity.id);
    }
    byId.set(entity.id, entity);
    canonical.push(entity);
    return entity;
  }

  // Seed the catalog with the existing curated entities (names/wiki/summaries).
  for (const e of existing.HISTORY_REGIONS) {
    const override = SPHERE_REGION_OVERRIDES[e.id] || {};
    register({
      id: e.id,
      name: e.name,
      en: e.en,
      sphere: override.sphere || e.sphere,
      region: override.region || e.region,
      wiki: e.wiki,
      summary: e.summary || ""
    });
  }

  for (const e of NEW_ENTITIES) {
    register(e);
  }

  // Alias index: normalized English aliases -> candidate canonical ids.
  const aliasIndex = new Map();
  for (const entity of canonical) {
    const keys = new Set([normalize(entity.en), normalize(entity.name)]);
    for (const extra of EXTRA_ALIASES[entity.id] || []) {
      keys.add(normalize(extra));
    }
    for (const key of keys) {
      if (!key) continue;
      if (!aliasIndex.has(key)) {
        aliasIndex.set(key, new Set());
      }
      aliasIndex.get(key).add(entity.id);
    }
  }

  const regionBySlug = new Map();
  for (const r of regions) {
    regionBySlug.set(r.name, r);
  }

  const macroName = new Map(macroRegions.map((m) => [m.id, m.name]));

  function worldRegionFor(polity) {
    if (polity.home_nga && polity.home_nga.world_region) {
      return polity.home_nga.world_region;
    }
    const region = polity.home_seshat_region;
    return macroName.get(region && region.mac_region) || "World";
  }

  function resolveCanonicalId(polity) {
    if (SLUG_OVERRIDES[polity.name]) {
      return SLUG_OVERRIDES[polity.name];
    }
    const base = slugBase(polity.name);
    if (SLUG_OVERRIDES[base]) {
      return SLUG_OVERRIDES[base];
    }
    if (NAME_OVERRIDES[polity.long_name]) {
      return NAME_OVERRIDES[polity.long_name];
    }

    for (const [cid, sources] of Object.entries(PATTERNS)) {
      for (const source of sources) {
        if (new RegExp(source, "i").test(polity.long_name)) {
          return cid;
        }
      }
    }

    const key = normalize(polity.long_name);
    const candidates = aliasIndex.get(key);
    if (candidates && candidates.size === 1) {
      return candidates.values().next().value;
    }

    const regionName = polity.home_seshat_region && polity.home_seshat_region.name;
    if (REGION_FALLBACKS[regionName]) {
      return REGION_FALLBACKS[regionName];
    }
    return "world-culture";
  }

  const groups = new Map();
  for (const polity of polities) {
    const cid = resolveCanonicalId(polity);
    if (!groups.has(cid)) {
      groups.set(cid, []);
    }
    groups.get(cid).push(polity);
  }

  const slicesByCanonical = new Map();
  for (const [cid, list] of groups) {
    slicesByCanonical.set(
      cid,
      list.map((p) => ({
        seshatId: p.id,
        name: p.long_name,
        start: p.start_year,
        end: p.end_year,
        lat: p.home_nga && p.home_nga.latitude ? Number(p.home_nga.latitude) : null,
        lng: p.home_nga && p.home_nga.longitude ? Number(p.home_nga.longitude) : null,
        region: p.home_seshat_region && p.home_seshat_region.name,
        worldRegion: worldRegionFor(p)
      }))
    );
  }

  const nameToCid = new Map();
  for (const polity of polities) {
    nameToCid.set(polity.long_name, resolveCanonicalId(polity));
  }

  const slugToCid = new Map();
  for (const polity of polities) {
    slugToCid.set(polity.name, resolveCanonicalId(polity));
  }

  const longNameNormToCid = new Map();
  for (const polity of polities) {
    const key = normalize(polity.long_name);
    if (!key) {
      continue;
    }
    const cid = resolveCanonicalId(polity);
    if (!longNameNormToCid.has(key)) {
      longNameNormToCid.set(key, cid);
    } else if (longNameNormToCid.get(key) !== cid) {
      longNameNormToCid.set(key, null);
    }
  }

  // Learned from Cliopatria records that already carry a resolvable SeshatID:
  // maps a Cliopatria "Wikipedia" phrase back to a canonical entity id.
  const wikipediaToCid = new Map();

  function cidForClio(feature) {
    const props = feature.properties || {};
    if (props.SeshatID && slugToCid.has(props.SeshatID)) {
      return slugToCid.get(props.SeshatID);
    }
    for (const candidate of [props.Name, props.Wikipedia]) {
      if (!candidate) {
        continue;
      }
      const ids = aliasIndex.get(normalize(candidate));
      if (ids && ids.size === 1) {
        return ids.values().next().value;
      }
    }
    const direct = longNameNormToCid.get(normalize(props.Name));
    if (direct) {
      return direct;
    }
    return wikipediaToCid.get(props.Wikipedia) || null;
  }

  const rawBoundaryFeatures = [];
  let clioMatched = 0;
  let clioUnmatched = 0;
  let clioWorldCulture = 0;
  const clioPath = path.join(ROOT, "data", CLIO_BOUNDARY_FILE);
  let clioExists = false;
  try {
    await readFile(clioPath, "utf8");
    clioExists = true;
  } catch {
    clioExists = false;
  }

  if (clioExists) {
    const clio = JSON.parse(await readFile(clioPath, "utf8"));

    const wikipediaCidSets = new Map();
    for (const feature of clio.features) {
      const sid = feature.properties.SeshatID;
      const wiki = feature.properties.Wikipedia;
      if (!sid || !wiki || !slugToCid.has(sid)) {
        continue;
      }
      const cid = slugToCid.get(sid);
      if (cid === "world-culture") {
        continue;
      }
      if (!wikipediaCidSets.has(wiki)) {
        wikipediaCidSets.set(wiki, new Set());
      }
      wikipediaCidSets.get(wiki).add(cid);
    }
    for (const [wiki, cids] of wikipediaCidSets) {
      if (cids.size === 1) {
        wikipediaToCid.set(wiki, cids.values().next().value);
      }
    }

    for (const feature of clio.features) {
      const cid = cidForClio(feature);
      if (!cid) {
        clioUnmatched += 1;
        continue;
      }
      if (cid === "world-culture") {
        clioWorldCulture += 1;
        continue;
      }
      if (!feature.geometry) {
        continue;
      }
      clioMatched += 1;
      rawBoundaryFeatures.push({
        cid,
        seshatId: feature.properties.SeshatID || "",
        from: Number(feature.properties.FromYear),
        to: Number(feature.properties.ToYear),
        area: Number(feature.properties.Area) || 0,
        components: (feature.properties.Components || "").trim(),
        rawGeom: feature.geometry
      });
    }
  }

  // Prefer aggregate features (those that list Components) over the component
  // polygons that share the same SeshatID and time range. This avoids drawing
  // both an empire and its individual member polities on top of each other.
  const boundaryFeatureByKey = new Map();
  for (const item of rawBoundaryFeatures) {
    const key = item.cid + "|" + item.seshatId + "|" + item.from + "|" + item.to;
    const existing = boundaryFeatureByKey.get(key);
    if (!existing) {
      boundaryFeatureByKey.set(key, item);
      continue;
    }
    const existingAggregate = existing.components !== "";
    const itemAggregate = item.components !== "";
    if (itemAggregate && !existingAggregate) {
      boundaryFeatureByKey.set(key, item);
    } else if (itemAggregate === existingAggregate && item.area > existing.area) {
      boundaryFeatureByKey.set(key, item);
    }
  }

  const boundaryFeaturesByCid = new Map();
  for (const item of boundaryFeatureByKey.values()) {
    if (!boundaryFeaturesByCid.has(item.cid)) {
      boundaryFeaturesByCid.set(item.cid, []);
    }
    boundaryFeaturesByCid.get(item.cid).push({
      from: item.from,
      to: item.to,
      area: item.area,
      rawGeom: item.rawGeom
    });
  }

  function buildBoundaries(list, startYear, endYear) {
    list.sort((a, b) => a.from - b.from || a.to - b.to);
    const merged = [];
    for (const item of list) {
      const key = geometrySignature(item.area, item.rawGeom);
      const last = merged[merged.length - 1];
      if (last && last.key === key && last.to + 1 === item.from) {
        last.to = item.to;
        last.rawGeom = item.rawGeom;
      } else {
        merged.push({ from: item.from, to: item.to, rawGeom: item.rawGeom, key });
      }
    }
    const boundaries = merged.map((item) => ({
      from: item.from,
      to: item.to,
      geom: simplifyGeometry(item.rawGeom)
    }));

    for (let i = 1; i < boundaries.length; i += 1) {
      const previous = boundaries[i - 1];
      const current = boundaries[i];
      const gap = current.from - previous.to - 1;
      if (gap > 0 && gap <= CLIO_FILL_MAX_GAP) {
        previous.to = current.from - 1;
      }
    }

    if (boundaries.length) {
      const last = boundaries[boundaries.length - 1];
      const trailingGap = endYear - last.to;
      if (trailingGap > 0 && trailingGap <= CLIO_FILL_MAX_GAP) {
        last.to = endYear;
      }
    }

    return boundaries;
  }

  function relationNames(records, field) {
    const map = new Map();
    for (const record of records) {
      const current = record.polity && record.polity.name;
      const cid = nameToCid.get(record.polity && record.polity.long_name) ||
        (current ? nameToCid.get(current) : null) ||
        (current ? resolveCanonicalId(record.polity) : null);
      const targetName = record[field];
      const targetCid = nameToCid.get(targetName);
      if (!cid || !targetCid || cid === targetCid) {
        continue;
      }
      if (!map.has(cid)) {
        map.set(cid, new Set());
      }
      const targetEntity = byId.get(targetCid);
      if (targetEntity) {
        map.get(cid).add(targetEntity.name);
      }
    }
    return map;
  }

  const precedingMap = relationNames(preceding, "preceding_entity");
  const succeedingMap = relationNames(succeeding, "succeeding_entity");

  function regionCenter(regionName) {
    const region = regionBySlug.get(regionName);
    if (!region) {
      return null;
    }
    // Approximate centers for the Seshat home regions that lack NGA points.
    const centers = REGION_CENTERS[regionName];
    return centers || null;
  }

  const historyRegions = [];
  for (const entity of canonical) {
    const slices = (slicesByCanonical.get(entity.id) || []).sort((a, b) => a.start - b.start);
    if (!slices.length) {
      continue;
    }

    const starts = slices.map((s) => s.start);
    const ends = slices.map((s) => s.end);
    const coordSlices = slices.filter((s) => s.lat !== null && s.lng !== null);

    let lat;
    let lng;
    if (coordSlices.length) {
      lat = coordSlices.reduce((sum, s) => sum + s.lat, 0) / coordSlices.length;
      lng = coordSlices.reduce((sum, s) => sum + s.lng, 0) / coordSlices.length;
    } else {
      const center = regionCenter(slices[0].region);
      lat = center ? center[0] : 0;
      lng = center ? center[1] : 0;
    }

    const startYear = Math.min(...starts);
    const endYear = Math.max(...ends);
    const effectiveEndYear = endYear >= 2000 ? PRESENT_YEAR : endYear;
    const boundaries = buildBoundaries(
      boundaryFeaturesByCid.get(entity.id) || [],
      startYear,
      effectiveEndYear
    );
    const entry = {
      id: entity.id,
      name: entity.name,
      en: entity.en,
      start: startYear,
      end: effectiveEndYear,
      lat: round(lat, 3),
      lng: round(lng, 3),
      rx: estimateRadius(slices, lat, "rx"),
      ry: estimateRadius(slices, lat, "ry"),
      rot: estimateRotation(slices, lng),
      sphere: entity.sphere,
      region: entity.region,
      wiki: entity.wiki,
      summary: entity.summary || "",
      slices,
      preceding: [...(precedingMap.get(entity.id) || [])].sort(),
      succeeding: [...(succeedingMap.get(entity.id) || [])].sort()
    };
    if (boundaries.length) {
      entry.boundaries = boundaries;
    }
    historyRegions.push(entry);
  }

  historyRegions.sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));

  const out = {
    TIMELINE_ERAS: existing.TIMELINE_ERAS,
    TIMELINE_EVENTS: existing.TIMELINE_EVENTS,
    ERA_NOTES: existing.ERA_NOTES,
    SPHERE_META: sphereMeta,
    REGION_META: regionMeta,
    HISTORY_REGIONS: historyRegions,
    _meta: {
      source: "Seshat Global History Databank (CC BY-NC-SA) · Cliopatria boundaries (CC BY 4.0)",
      polityCount: polities.length,
      entityCount: historyRegions.length,
      boundaryFeatureCount: clioMatched,
      boundaryUnmatchedCount: clioUnmatched,
      boundaryWorldCultureCount: clioWorldCulture,
      generatedAt: new Date().toISOString()
    }
  };

  await mkdir(path.join(ROOT, "data"), { recursive: true });
  await writeFile(
    path.join(ROOT, "data/seshat_history_data.json"),
    JSON.stringify(out),
    "utf8"
  );

  const js = buildJsModule(out);
  await writeFile(path.join(ROOT, "seshat_history_data.js"), js, "utf8");

  const fallbackCount = groups.get("world-culture")?.length || 0;
  console.log(`polities: ${polities.length}`);
  console.log(`canonical entities emitted: ${historyRegions.length}`);
  console.log(`world-culture fallback polities: ${fallbackCount}`);
  console.log(`cliopatria features matched: ${clioMatched}`);
  console.log(`cliopatria features unmatched: ${clioUnmatched}`);
  console.log(`cliopatria features world-culture: ${clioWorldCulture}`);
  const entitiesWithBoundaries = historyRegions.filter((e) => e.boundaries).length;
  console.log(`entities with real boundaries: ${entitiesWithBoundaries}`);
}

function round(value, digits) {
  const factor = Math.pow(10, digits);
  return Math.round(value * factor) / factor;
}

function estimateRadius(slices, lat, axis) {
  const coords = slices.filter((s) => s.lat !== null && s.lng !== null);
  if (coords.length <= 1) {
    return 4;
  }
  const values = coords.map((s) => (axis === "rx" ? s.lng : s.lat));
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const spread = Math.sqrt(
    values.reduce((sum, v) => sum + (v - mean) * (v - mean), 0) / values.length
  );
  return Math.max(3, Math.min(18, round(spread * 1.6, 1)));
}

function estimateRotation(slices, meanLng) {
  const coords = slices.filter((s) => s.lat !== null && s.lng !== null);
  if (coords.length <= 1) {
    return 0;
  }
  const latMean = coords.reduce((s, c) => s + c.lat, 0) / coords.length;
  let sx = 0;
  let sy = 0;
  for (const c of coords) {
    const dx = c.lng - meanLng;
    const dy = c.lat - latMean;
    sx += dx * dx;
    sy += dy * dy;
  }
  if (sx <= 0 || sy <= 0) {
    return 0;
  }
  const angle = Math.atan2(sy, sx) * (180 / Math.PI);
  return round(angle, 0);
}

function buildJsModule(data) {
  const body = `// AUTO-GENERATED from Seshat Global History Databank (CC BY-NC-SA)
// and Cliopatria boundaries (CC BY 4.0).
// Do not edit by hand. Regenerate with: node scripts/transform_seshat.mjs
const TIMELINE_ERAS = ${JSON.stringify(data.TIMELINE_ERAS)};
const TIMELINE_EVENTS = ${JSON.stringify(data.TIMELINE_EVENTS)};
const ERA_NOTES = ${JSON.stringify(data.ERA_NOTES)};
const SPHERE_META = ${JSON.stringify(data.SPHERE_META)};
const REGION_META = ${JSON.stringify(data.REGION_META)};
const HISTORY_REGIONS = ${JSON.stringify(data.HISTORY_REGIONS)};
`;
  return body;
}

const REGION_CENTERS = {
  "Afghanistan": [34.0, 66.0],
  "Amazonia": [-4.0, -62.0],
  "Anatolia-Caucasus": [39.0, 38.0],
  "Andes": [-12.0, -72.0],
  "Arabia": [22.0, 45.0],
  "Australia": [-25.0, 134.0],
  "Caribbean": [14.0, -70.0],
  "Central Africa": [-4.0, 22.0],
  "Central Europe": [49.0, 13.0],
  "East Africa": [2.0, 36.0],
  "East Coast": [38.0, -78.0],
  "Eastern Europe": [51.0, 28.0],
  "Eastern South Asia": [23.0, 89.0],
  "Iran": [33.0, 54.0],
  "Levant": [32.0, 36.0],
  "Maghreb": [33.0, 7.0],
  "Mainland Southeast Asia": [16.0, 104.0],
  "Maritime Southeast Asia": [1.0, 110.0],
  "Mesopotamia": [33.0, 44.0],
  "Mexico": [22.0, -101.0],
  "Mississippi Basin": [38.0, -91.0],
  "Mongolia": [47.0, 103.0],
  "New Guinea": [-5.0, 142.0],
  "North China": [35.0, 111.0],
  "North India": [27.0, 79.0],
  "Northeast Africa": [26.0, 31.0],
  "Northeast Asia": [37.0, 132.0],
  "Northern Europe": [60.0, 14.0],
  "Pakistan": [29.0, 68.0],
  "Polynesia": [-17.0, -150.0],
  "Pontic-Caspian": [47.0, 48.0],
  "Sahel": [15.0, 0.0],
  "Siberia": [62.0, 105.0],
  "South China": [27.0, 112.0],
  "Southeast Europe": [43.0, 24.0],
  "Southeastern Europe": [43.0, 24.0],
  "Southern Africa": [-22.0, 26.0],
  "Southern Europe": [42.0, 12.0],
  "Southern India": [15.0, 78.0],
  "Southern South America": [-38.0, -64.0],
  "Southwestern Asia": [32.0, 47.0],
  "Sri Lanka": [7.5, 80.5],
  "Tibet": [31.0, 89.0],
  "Turkestan": [41.0, 66.0],
  "West Africa": [12.0, -3.0],
  "Western Europe": [48.0, 2.0],
  "Western North America": [40.0, -115.0]
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
