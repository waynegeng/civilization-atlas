"""Fetch CC0 Wikidata labels for the exact QIDs in the pinned Cliopatria edition."""
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import json
import re
import time

DATA = Path(__file__).resolve().parents[1]/"data"
rows = json.loads((DATA/"boundary-index.json").read_text(encoding="utf8"))["rows"]
ids = sorted({r["wd"] for r in rows if re.fullmatch(r"Q[1-9][0-9]*", r["wd"])})
labels = {}
for i in range(0, len(ids), 50):
    args = urlencode({"action":"wbgetentities","ids":"|".join(ids[i:i+50]),"props":"labels",
                      "languages":"zh-hans|zh|en","format":"json","formatversion":2,"maxlag":5})
    req = Request("https://www.wikidata.org/w/api.php?"+args,
                  headers={"User-Agent":"CivilizationAtlas/1.0 (https://github.com/waynegeng/civilization-atlas)"})
    for attempt in range(5):
        try:
            with urlopen(req, timeout=30) as res:
                entities = json.load(res)["entities"]
            break
        except (OSError, KeyError):
            if attempt == 4:
                raise
            time.sleep(2**attempt)
    for qid, entity in entities.items():
        translations = entity.get("labels", {})
        zh = translations.get("zh-hans", translations.get("zh", {})).get("value")
        if zh:
            labels[qid] = {"zh": zh, "en": translations.get("en", {}).get("value","")}
    time.sleep(0.15)
(DATA/"wikidata-labels.json").write_text(json.dumps(labels, ensure_ascii=False, indent=2)+"\n", encoding="utf8", newline="\n")
print(len(labels), "Chinese labels for", len(ids), "Wikidata identifiers")
