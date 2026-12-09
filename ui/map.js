function createAtlasMap(onPick, onRegion) {
  const map = L.map("map", {
    attributionControl: false,
    zoomControl: false,
    minZoom: 1.25,
    maxZoom: 9,
    zoomSnap: 0.25,
    zoomDelta: 0.75,
    preferCanvas: true,
    worldCopyJump: false,
    maxBounds: [
      [-84, -200],
      [84, 200],
    ],
    maxBoundsViscosity: 0.8,
  });
  const mobile = () => map.getSize().x < 600;
  const extents = {
    east: [34, 114, 4.25, 3.5],
    world: [18, 9, 2, 1.25],
    europe: [47, 15, 4.1, 3.3],
    west: [32, 44, 4.1, 3.3],
    south: [22, 79, 4.2, 3.5],
    africa: [1, 21, 3, 2.3],
    americas: [12, -86, 2.5, 1.75],
    oceania: [-17, 147, 3.2, 2.5],
  };
  const extent = document.querySelector("#extent");
  function setExtent(name) {
    const [lat, lng, desktop, small] = extents[name];
    map.setView([lat, lng], mobile() ? small : desktop, { animate: false });
    extent.value = name;
  }
  setExtent("east");
  const pane = (name, z) => {
    map.createPane(name).style.zIndex = z;
    return name;
  };
  const base = pane("physical", 220),
    graticule = pane("graticule", 230),
    water = pane("water", 320),
    texts = pane("geonames", 330);
  for (const name of [base, graticule, water, texts]) map.getPane(name).style.pointerEvents = "none";
  L.geoJSON(WORLD_LAND, {
    pane: base,
    interactive: false,
    smoothFactor: 0.7,
    style: { weight: 1, color: "#9ba99a", fillColor: "#e8e7d4", fillOpacity: 1 },
  }).addTo(map);
  const grid = L.layerGroup().addTo(map);
  for (let x = -180; x <= 180; x += 10)
    L.polyline(
      [
        [-80, x],
        [80, x],
      ],
      {
        pane: graticule,
        interactive: false,
        weight: 0.7,
        color: "#7d9b92",
        opacity: 0.36,
        dashArray: "2 5",
      },
    ).addTo(grid);
  for (let y = -70; y <= 80; y += 10)
    L.polyline(
      [
        [y, -180],
        [y, 180],
      ],
      {
        pane: graticule,
        interactive: false,
        weight: 0.7,
        color: "#7d9b92",
        opacity: 0.36,
        dashArray: "2 5",
      },
    ).addTo(grid);
  for (const g of WORLD_WATER.geometries) {
    const area = /Polygon/.test(g.type);
    L.geoJSON(g, {
      pane: water,
      interactive: false,
      smoothFactor: 0.6,
      style: {
        color: area ? "#90aba2" : "#84a9a3",
        weight: area ? 0.65 : 1.2,
        opacity: 0.85,
        fillColor: "#c3d9d5",
        fillOpacity: 0.93,
      },
    }).addTo(map);
  }
  const seas = [
    [27.5, 125.8, "东 海"],
    [39.5, 136, "日 本 海"],
    [16, 114, "南 海"],
    [1, -32, "大 西 洋"],
    [12, 152, "太 平 洋"],
    [-21, 80, "印 度 洋"],
    [35.5, 18, "地 中 海"],
  ];
  const seaGroup = L.layerGroup().addTo(map);
  const ChineseScale = L.Control.Scale.extend({
    _updateScale(node, label, ratio) {
      L.Control.Scale.prototype._updateScale.call(
        this,
        node,
        label.replace(/ km$/, " 公里").replace(/ m$/, " 米"),
        ratio,
      );
    },
  });
  new ChineseScale({ imperial: false, position: "bottomleft", maxWidth: 85 }).addTo(map);
  const shapes = L.layerGroup().addTo(map),
    labels = L.layerGroup().addTo(map);
  const boxes = new WeakMap();
  let active = [],
    drawn = [],
    chosen = "",
    showLabels = true;
  const bounds = () => {
    const b = map.getBounds();
    return {
      west: Math.max(b.getWest(), -180),
      east: Math.min(b.getEast(), 180),
      south: b.getSouth(),
      north: b.getNorth(),
    };
  };
  function box(poly) {
    if (!boxes.has(poly)) {
      const bounds = [180, 90, -180, -90];
      for (const [x, y] of poly[0]) {
        bounds[0] = Math.min(x, bounds[0]);
        bounds[1] = Math.min(y, bounds[1]);
        bounds[2] = Math.max(x, bounds[2]);
        bounds[3] = Math.max(y, bounds[3]);
      }
      boxes.set(poly, bounds);
    }
    return boxes.get(poly);
  }
  function inside(point, poly) {
    const x = point.lng,
      y = point.lat,
      b = box(poly);
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false;
    let hit = false;
    for (const ring of poly)
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const a = ring[i],
          c = ring[j];
        if (a[1] > y !== c[1] > y && x < ((c[0] - a[0]) * (y - a[1])) / (c[1] - a[1]) + a[0])
          hit = !hit;
      }
    return hit;
  }
  function zoomChanged() {
    labels.clearLayers();
    seaGroup.clearLayers();
    document.querySelector(".legend").classList.remove("with-capital");
    if (!showLabels) return;
    const viewport = bounds(),
      size = map.getSize(),
      host = map.getContainer().getBoundingClientRect();
    const fixed = [
      ...document.querySelectorAll(
        ".map-top,.mobile-folio,.zoom,.north,.map-bottom .legend,.map-credit,.reference-year,.leaflet-control-scale",
      ),
    ].map((el) => {
      const b = el.getBoundingClientRect();
      return [
        b.left - host.left - 3,
        b.top - host.top - 2,
        b.right - host.left + 3,
        b.bottom - host.top + 2,
      ];
    });
    const occupied = fixed.slice(),
      measure = document.createElement("canvas").getContext("2d");
    const list = [...drawn].sort(
      (a, b) =>
        (b.id === chosen) - (a.id === chosen) || b.area - a.area || a.name.localeCompare(b.name),
    );
    const overlaps = (b, c) => b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3];
    function placeMarker(point, width, height) {
      const at = map.latLngToContainerPoint(point),
        b = [at.x - width / 2, at.y - height / 2, at.x + width / 2, at.y + height / 2];
      if (
        b[0] < 1 ||
        b[1] < 1 ||
        b[2] > size.x - 1 ||
        b[3] > size.y - 1 ||
        occupied.some((c) => overlaps(b, c))
      )
        return false;
      occupied.push(b);
      return true;
    }
    if (map.getZoom() <= 2.5) {
      const regions = new Map();
      for (const item of active) {
        if (item.entity.source !== "seshat") continue;
        const members = regions.get(item.sphere) || [];
        members.push(item);
        regions.set(item.sphere, members);
      }
      for (const [region, members] of [...regions].sort((a, b) => b[1].length - a[1].length)) {
        const title = AtlasUI.place(region),
          width = title.length * 13 + 39;
        const anchors = members
          .flatMap((i) => AtlasLabels.candidates(i, viewport).slice(0, 2))
          .sort((a, b) => b.score - a.score);
        const anchor = anchors.find((p) => placeMarker([p.lat, p.lng], width, 27));
        if (!anchor) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "region-key";
        button.textContent = title + " · " + members.length;
        button.setAttribute("aria-label", "查看" + title + "的同年条目");
        L.DomEvent.on(button, "click", (event) => {
          L.DomEvent.stop(event);
          onRegion(region);
        });
        L.marker([anchor.lat, anchor.lng], {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            html: button,
            className: "area-label",
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          }),
        }).addTo(labels);
      }
      return;
    }
    const selectedItem = list.find((i) => i.id === chosen),
      capital = selectedItem?.capital;
    if (capital && map.getZoom() >= 3.25 && map.getBounds().contains(capital.point)) {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", "查看都城" + capital.name);
      const mark = document.createElement("i");
      button.append(mark, document.createTextNode(capital.name));
      L.DomEvent.on(button, "click", (event) => {
        L.DomEvent.stop(event);
        onPick([chosen], true);
      });
      L.marker(capital.point, {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ html: button, className: "capital-label", iconSize: [0, 0] }),
      }).addTo(labels);
      const at = map.latLngToContainerPoint(capital.point);
      occupied.push([at.x - 6, at.y - 12, at.x + 39, at.y + 12]);
      document.querySelector(".legend").classList.add("with-capital");
    }
    for (const i of list) {
      const selected = i.id === chosen;
      const font = selected ? (mobile() ? 16 : 19) : mobile() ? 12 : 14;
      const title = i.name;
      measure.font = "600 " + font + "px Georgia, SimSun, serif";
      const width = measure.measureText(title).width + Math.max(10, title.length * 0.6),
        height = font + 10;
      for (const p of AtlasLabels.candidates(i, viewport).slice(0, 20)) {
        if (!placeMarker([p.lat, p.lng], width, height)) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = title;
        button.setAttribute("aria-label", "查看" + title);
        L.DomEvent.on(button, "click", (e) => {
          L.DomEvent.stop(e);
          onPick([i.id]);
        });
        L.marker([p.lat, p.lng], {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            html: button,
            className: "cart-label" + (selected ? " chosen" : ""),
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          }),
        }).addTo(labels);
        break;
      }
    }
    for (const [lat, lng, title] of seas) {
      if (!placeMarker([lat, lng], 78, 20)) continue;
      L.marker([lat, lng], {
        pane: texts,
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          html: "<span>" + title + "</span>",
          className: "sea-label",
          iconSize: [0, 0],
        }),
      }).addTo(seaGroup);
    }
  }
  function render(items, selected) {
    active = items;
    chosen = selected;
    shapes.clearLayers();
    drawn = items
      .filter((i) => i.polygons.length || i.points.length)
      .map((i) => ({ ...i, area: AtlasLabels.footprint(i) }))
      .sort((a, b) => b.area - a.area);
    for (const i of drawn) {
      if (i.polygons.length) {
        L.geoJSON(
          { type: "MultiPolygon", coordinates: i.polygons },
          {
            interactive: false,
            smoothFactor: 0.55,
            style: {
              color: "#6c7764",
              weight: 0.85,
              opacity: 0.88,
              fillColor: AtlasUI.color(i.id),
              fillOpacity: 0.78,
            },
          },
        ).addTo(shapes);
      }
    }
    const sel = drawn.find((i) => i.id === selected);
    if (sel?.polygons.length)
      L.geoJSON(
        { type: "MultiPolygon", coordinates: sel.polygons },
        {
          interactive: false,
          smoothFactor: 0.5,
          style: { color: "#65572e", weight: 2.3, opacity: 1, fillColor: "#cfab59", fillOpacity: 0.64 },
        },
      ).addTo(shapes);
    for (const i of drawn)
      for (const pt of i.points)
        L.circleMarker(pt, {
          interactive: false,
          radius: i.id === selected ? 6 : 3.8,
          weight: i.id === selected ? 2.5 : 1.35,
          color: i.id === selected ? "#574621" : "#596953",
          fillColor: i.id === selected ? "#e7c473" : "#f9f5e3",
          fillOpacity: 1,
        }).addTo(shapes);
    zoomChanged();
  }
  function hitsAt(event) {
    const p = event.latlng,
      at = event.containerPoint;
    return drawn
      .filter(
        (i) =>
          i.points.some((q) => map.latLngToContainerPoint(q).distanceTo(at) <= 10) ||
          i.polygons.some((poly) => inside(p, poly)),
      )
      .sort((a, b) => a.area - b.area || a.name.localeCompare(b.name));
  }
  let hoverFrame = 0;
  map.on("mousemove", (event) => {
    cancelAnimationFrame(hoverFrame);
    hoverFrame = requestAnimationFrame(() =>
      map.getContainer().classList.toggle("atlas-hit", hitsAt(event).length > 0),
    );
  });
  map.on("click", (event) => {
    const hits = hitsAt(event);
    if (hits.length) onPick(hits.map((i) => i.id));
  });
  let frame = 0;
  map.on("zoomend moveend resize", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(zoomChanged);
  });
  map.on("dragstart", () => {
    extent.value = "custom";
  });
  extent.addEventListener("change", () => {
    if (extents[extent.value]) setExtent(extent.value);
  });
  document.querySelector("#zoom-in").onclick = () => map.zoomIn();
  document.querySelector("#zoom-out").onclick = () => map.zoomOut();
  document.querySelector("#toggle-labels").onclick = (e) => {
    showLabels = !showLabels;
    e.currentTarget.setAttribute("aria-pressed", showLabels);
    zoomChanged();
  };
  function focus(id) {
    const item = active.find((i) => i.id === id);
    if (!item) return;
    const best = AtlasLabels.candidates(item)[0];
    if (!best) return;
    const polys = [...item.polygons].sort((a, b) => {
      const area = (p) => {
        const z = box(p);
        return (z[2] - z[0]) * (z[3] - z[1]);
      };
      return area(b) - area(a);
    });
    if (polys.length) {
      const b = box(polys[0]);
      map.fitBounds(
        [
          [b[1], b[0]],
          [b[3], b[2]],
        ],
        { padding: [42, 42], maxZoom: 6, animate: false },
      );
    } else map.setView([best.lat, best.lng], 4.75, { animate: false });
    extent.value = "custom";
  }
  function visible() {
    const b = bounds(),
      center = map.getCenter(),
      scale = Math.cos((center.lat * Math.PI) / 180);
    return drawn
      .map((i) => {
        const a = AtlasLabels.candidates(i, b)[0];
        return a ? { i, d: (a.lat - center.lat) ** 2 + ((a.lng - center.lng) * scale) ** 2 } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.d - b.d)
      .map((a) => a.i);
  }
  return {
    render,
    focus,
    visible,
    refresh: () => map.invalidateSize(),
    onMove: (fn) => map.on("moveend", fn),
  };
}
