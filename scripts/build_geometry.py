"""Compile the versioned Cliopatria archive into offline geometry and its row index."""
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile

import shapely
from shapely.geometry import MultiPolygon, mapping, shape

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = "20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003"


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def polygons(geometry):
    if geometry.geom_type == "Polygon":
        return [geometry] if not geometry.is_empty else []
    return [p for part in getattr(geometry, "geoms", []) for p in polygons(part)]


def compile_geometry(original):
    # Keep islands and holes, including those smaller than the drawing tolerance.
    geom = original
    if not geom.is_valid:
        parts = polygons(shapely.make_valid(geom, method="structure", keep_collapsed=False))
        geom = shapely.union_all(parts) if parts else MultiPolygon([])
    if geom.is_empty or not geom.is_valid or geom.geom_type not in ("Polygon", "MultiPolygon"):
        return None
    simplified = geom.simplify(0.065, preserve_topology=True)
    src_parts, dst_parts = polygons(geom), polygons(simplified)
    if (not simplified.is_valid or len(src_parts) != len(dst_parts) or
            sum(len(p.interiors) for p in src_parts) != sum(len(p.interiors) for p in dst_parts)):
        simplified = geom
    for digits in (4, 6, 12):
        # GEOS' GeoJSON writer keeps full precision. Round only if the rounded
        # geometry is still valid, with all original rings and components intact.
        rounded = shapely.from_wkt(shapely.to_wkt(simplified, rounding_precision=digits))
        if rounded.is_valid and not rounded.is_empty and rounded.area > 0:
            return pack(rounded, digits)
    # Sub-millimetre gaps in a few source shapes require the original floats.
    return [0, [mapping(p)["coordinates"] for p in polygons(simplified)]]


ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
BLOCK = 128


def encode_ring(ring, scale):
    out, before_x, before_y = [], 0, 0
    for x, y in list(ring.coords)[:-1]:
        nx, ny = round(x * scale), round(y * scale)
        for delta in (nx - before_x, ny - before_y):
            n = delta * 2 if delta >= 0 else -delta * 2 - 1
            while n >= 32:
                out.append(ALPHABET[(n % 32) + 32])
                n //= 32
            out.append(ALPHABET[n])
        before_x, before_y = nx, ny
    return "".join(out)


def pack(geom, digits):
    return [digits, [[encode_ring(ring, 10**digits) for ring in [p.exterior, *p.interiors]]
                     for p in polygons(geom)]]


def main(archive):
    if sha256(archive.read_bytes()).hexdigest() != EXPECTED:
        raise ValueError("Cliopatria archive does not match the pinned v0.2.2 SHA-256")
    with ZipFile(archive) as z, z.open("cliopatria.geojson") as source:
        features = json.load(source)["features"]
    index, ids, geometries = [], {}, []
    audit = Counter()
    rejected, repaired = [], []
    for number, feature in enumerate(features, 1):
        p = feature["properties"]
        audit["features"] += 1
        if p["Type"] == "RELATION":
            audit["relations"] += 1
            continue
        reason = None
        if p["Type"] != "POLITY" or not feature["geometry"]:
            reason = "missing-polygon"
        elif not isinstance(p["FromYear"], int) or not isinstance(p["ToYear"], int) or p["FromYear"] > p["ToYear"]:
            reason = "invalid-years"
        if reason is None:
            original = shape(feature["geometry"])
            fingerprint = sha256(original.wkb).digest()
            if fingerprint not in ids:
                result = compile_geometry(original)
                ids[fingerprint] = None if result is None else len(geometries)
                if result is not None:
                    geometries.append(result)
            gid = ids[fingerprint]
            if gid is None:
                reason = "no-valid-area"
            elif not original.is_valid:
                repaired.append(number)
        if reason:
            rejected.append({"row": number, "name": p["Name"], "reason": reason})
            continue
        index.append({"row": number, "name": p["Name"], "from": p["FromYear"], "to": p["ToYear"],
                      "sid": p["SeshatID"], "wd": p["Wikidata"], "g": gid,
                      **({"memberOf": p["MemberOf"]} if p["MemberOf"] else {})})
    destination = ROOT/"geometry"
    destination.mkdir(exist_ok=True)
    for start in range(0, len(geometries), BLOCK):
        block = start // BLOCK
        (destination/f"block-{block}.js").write_text(
            "// Cliopatria v0.2.2, CC BY 4.0. Simplified for display.\n"
            +f"AtlasGeometry.register({block},"+compact(geometries[start:start+BLOCK])+");\n", encoding="utf-8", newline="\n")
    audit.update({"validRows": len(index), "geometries": len(geometries), "repairedRows": len(repaired)})
    (ROOT/"data"/"boundary-index.json").write_text(compact({"counts": audit, "rows": index,
        "repaired": repaired, "rejected": rejected})+"\n", encoding="utf-8", newline="\n")
    print(dict(audit), "rejected", len(rejected), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    main(parser.parse_args().archive)
