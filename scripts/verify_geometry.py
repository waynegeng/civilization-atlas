"""Check the distributed delta-coded rings, including all islands and holes."""
from pathlib import Path
import json
import math
from shapely.geometry import MultiPolygon, Point, Polygon, shape as from_geojson

ROOT = Path(__file__).resolve().parents[1]
ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"


def ring(encoded, scale):
    deltas = []
    result, shift = 0, 0
    for char in encoded:
        digit = ALPHABET.index(char)
        result += (digit % 32) << shift
        if digit < 32:
            deltas.append(-(result//2)-1 if result % 2 else result//2)
            result, shift = 0, 0
        else:
            shift += 5
    assert shift == 0 and len(deltas) % 2 == 0
    x, y, points = 0, 0, []
    for dx, dy in zip(deltas[::2], deltas[1::2]):
        x, y = x+dx, y+dy
        points.append((x/scale, y/scale))
    return points + points[:1]


def main():
    counts = json.loads((ROOT/"data/boundary-index.json").read_text(encoding="utf8"))["counts"]
    geometries, rings = 0, 0
    for block in range(math.ceil(counts["geometries"]/128)):
        script = (ROOT/"geometry"/f"block-{block}.js").read_text(encoding="utf8")
        rows = json.loads(script.split(f"AtlasGeometry.register({block},",1)[1].strip()[:-2])
        for digits, parts in rows:
            polygons = []
            for part in parts:
                coords = [ring(s, 10**digits) for s in part] if digits else part
                for r in coords:
                    assert len(r)>=4 and r[0]==r[-1] and len(set(map(tuple,r)))>=3, geometries
                    assert all(-180.00001<=x<=180.00001 and -90<=y<=90 for x,y in r), geometries
                polygons.append(Polygon(coords[0], coords[1:]))
                rings += len(coords)
            shape = MultiPolygon(polygons)
            assert shape.is_valid and shape.area>0, geometries
            geometries += 1
    assert geometries==counts["geometries"]
    print(f"{geometries} valid geometries, {rings} closed positive-area polygon rings checked")
    corrections = json.loads((ROOT/"data/boundary-corrections.json").read_text(encoding="utf8"))
    for row, item in corrections.items():
        geometry = from_geojson(item["geometry"])
        assert geometry.is_valid and geometry.area > 0, row
    saint_kitts = from_geojson(corrections["12906"]["geometry"])
    assert saint_kitts.contains(Point(-62.75, 17.33))
    assert not saint_kitts.intersects(Point(-64.75, 17.75))
    print(f"{len(corrections)} display correction checked against the island locator")


if __name__=="__main__":
    main()
