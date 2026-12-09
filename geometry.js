const AtlasGeometry = (() => {
  const size = 128,
    blocks = new Map(),
    pending = new Map(),
    decoded = new Map();
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function ring(text, scale) {
    const points = [];
    let at = 0,
      x = 0,
      y = 0;
    function delta() {
      let value = 0,
        power = 1,
        digit;
      do {
        digit = chars.indexOf(text[at++]);
        if (digit < 0 || at > text.length) throw Error("Invalid encoded coordinate");
        value += (digit % 32) * power;
        power *= 32;
      } while (digit >= 32);
      return value % 2 ? -(value + 1) / 2 : value / 2;
    }
    while (at < text.length) {
      x += delta();
      y += delta();
      points.push([x / scale, y / scale]);
    }
    points.push(points[0]);
    return points;
  }
  function get(id) {
    if (decoded.has(id)) return decoded.get(id);
    const record = blocks.get(Math.floor(id / size))?.[id % size];
    if (!record) return null;
    const [digits, polygons] = record;
    const geometry = {
      type: "MultiPolygon",
      coordinates: digits ? polygons.map((p) => p.map((r) => ring(r, 10 ** digits))) : polygons,
    };
    decoded.set(id, geometry);
    return geometry;
  }
  function load(block) {
    if (blocks.has(block)) return Promise.resolve();
    if (pending.has(block)) return pending.get(block);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "geometry/block-" + block + ".js";
      script.onload = () =>
        blocks.has(block) ? resolve() : reject(Error("Invalid map block " + block));
      script.onerror = () => reject(Error("Missing map block " + block));
      document.head.append(script);
    }).finally(() => pending.delete(block));
    pending.set(block, promise);
    return promise;
  }
  return {
    get,
    register: (id, rows) => blocks.set(id, rows),
    ensure: (ids) => Promise.all([...new Set(ids.map((id) => Math.floor(id / size)))].map(load)),
  };
})();
