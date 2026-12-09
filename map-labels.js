// Find label anchors on visible land or at an actual point marker. Coordinates
// follow GeoJSON [longitude, latitude] for rings and Leaflet [lat, lng] for points.
const AtlasLabels = (() => {
  const boxes = new WeakMap();
  const world = { west: -180, east: 180, south: -90, north: 90 };

  function bounds(polygon) {
    if (boxes.has(polygon)) return boxes.get(polygon);
    const box = { west: Infinity, east: -Infinity, south: Infinity, north: -Infinity };
    for (const [lng, lat] of polygon[0] || []) {
      box.west = Math.min(box.west, lng);
      box.east = Math.max(box.east, lng);
      box.south = Math.min(box.south, lat);
      box.north = Math.max(box.north, lat);
    }
    boxes.set(polygon, box);
    return box;
  }

  function spansAt(polygon, lat, west, east) {
    const crossings = [];
    for (const ring of polygon) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [x1, y1] = ring[j], [x2, y2] = ring[i];
        if ((y1 > lat) !== (y2 > lat)) {
          crossings.push(x1 + (lat - y1) * (x2 - x1) / (y2 - y1));
        }
      }
    }
    crossings.sort((a, b) => a - b);
    const spans = [];
    for (let i = 1; i < crossings.length; i += 2) {
      const left = Math.max(west, crossings[i - 1]);
      const right = Math.min(east, crossings[i]);
      if (right > left) spans.push([left, right]);
    }
    return spans;
  }

  function candidates(item, view = world) {
    const parts = [];
    for (const polygon of item.polygons) {
      const box = bounds(polygon);
      const west = Math.max(view.west, box.west), east = Math.min(view.east, box.east);
      const south = Math.max(view.south, box.south), north = Math.min(view.north, box.north);
      if (east > west && north > south) {
        parts.push({ polygon, west, east, south, north, area: (east - west) * (north - south) });
      }
    }
    parts.sort((a, b) => b.area - a.area);
    const options = [];
    for (const part of parts.slice(0, 8)) {
      const height = part.north - part.south;
      for (const fraction of [0.5, 0.32, 0.68, 0.15, 0.85]) {
        const lat = part.south + height * fraction;
        for (const [left, right] of spansAt(part.polygon, lat, part.west, part.east)) {
          const width = right - left;
          const score = width * Math.min(width, height) * (1 - Math.abs(0.5 - fraction));
          options.push({ lat, lng: (left + right) / 2, score });
        }
      }
    }
    options.sort((a, b) => b.score - a.score);
    for (const [lat, lng] of item.points) {
      if (lng >= view.west && lng <= view.east && lat >= view.south && lat <= view.north) {
        options.push({ lat, lng, score: 0 });
      }
    }
    return options;
  }

  function footprint(item) {
    let largest = 0;
    for (const polygon of item.polygons) {
      const box = bounds(polygon);
      largest = Math.max(largest, (box.east - box.west) * (box.north - box.south));
    }
    return largest;
  }

  return { candidates, footprint };
})();
