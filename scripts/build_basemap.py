"""Build modern geographic reference layers from SHA-verified Natural Earth v5.1.2."""
from hashlib import sha256
from pathlib import Path
from urllib.request import urlopen
import argparse
import json

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/"
SOURCES = {
    "ne_110m_land": "9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9",
    "ne_110m_rivers_lake_centerlines": "55aa4497405afc07cdc931b7fbe062c4d6693ba2a550c0d24899953f5d507c8d",
    "ne_110m_lakes": "eb02ecc86c82004fccbf979058bfabbbd6c2d07968c7844d38eb1c9152d2ffc9",
}

def main(local):
    layers = []
    for layer, digest in SOURCES.items():
        name = layer+".geojson"
        if local:
            content = (local/name).read_bytes()
        else:
            with urlopen(BASE+name, timeout=45) as response:
                content = response.read()
        if sha256(content).hexdigest()!=digest:
            raise ValueError("Unexpected source hash: "+name)
        layers.append([f["geometry"] for f in json.loads(content)["features"]])
    for name, var, geometries in [("world_land","WORLD_LAND",layers[0]),("world-water","WORLD_WATER",layers[1]+layers[2])]:
        body = json.dumps({"type":"GeometryCollection","geometries":geometries},separators=(",",":"))
        (ROOT/(name+".js")).write_text("// Natural Earth v5.1.2, public domain.\nconst "+var+" = "+body+";\n",
                                       encoding="utf8",newline="\n")

if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, help="directory containing the three upstream GeoJSON files")
    main(parser.parse_args().sources)
