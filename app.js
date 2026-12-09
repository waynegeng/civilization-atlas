(function () {
  const MIN_YEAR = -3500;
  const MAX_YEAR = 2025;
  const SPHERE_MAX_ZOOM = 3;
  const { ordinal, yearAt, atYear } = AtlasChronology;
  const el = id => document.getElementById(id);

  const map = L.map("map", {
    center: [20, 10], zoom: 2, minZoom: 1, maxZoom: 9,
    zoomSnap: 0.25, zoomDelta: 0.5, worldCopyJump: true,
    renderer: L.canvas({tolerance: L.Browser.touch ? 5 : 1}), attributionControl: false
  });
  if (typeof WORLD_LAND !== "undefined") {
    L.geoJSON(WORLD_LAND, {
      style: { color: "#c9d3d7", weight: 0.5, fillColor: "#f1eee6", fillOpacity: 1 },
      interactive: false
    }).addTo(map);
  }
  const historyLayer = L.layerGroup().addTo(map);
  const labelLayer = L.layerGroup().addTo(map);
  const detailPopup = L.popup({ autoPanPadding: [16, 24] });
  const sizes = new Map();
  const sizer = document.createElement("span");
  sizer.className = "atlas-map-label";
  sizer.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
  map.getContainer().append(sizer);

  let currentYear = 1000;
  let renderedYear;
  let mode;
  let items = [];
  let labelFrame = 0;
  let playTimer = null;

  function formatYear(year) {
    return (year < 0 ? "前 " + Math.abs(year) : year) + " 年";
  }

  function formatRange(record) {
    return record.start === record.end ? formatYear(record.start)
      : formatYear(record.start) + " — " + formatYear(record.end);
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function groupBySphere(active) {
    const groups = new Map();
    for (const member of active) {
      const meta = SPHERE_META[member.sphere];
      if (!meta) continue;
      if (!groups.has(member.sphere)) {
        groups.set(member.sphere, {
          id: member.sphere, sphere: member.sphere, name: meta.name, wiki: meta.wiki,
          summary: meta.summary, members: [], polygons: [], points: []
        });
      }
      const group = groups.get(member.sphere);
      group.members.push(member);
      group.polygons.push(...member.polygons);
      group.points.push(...member.points);
    }
    return [...groups.values()];
  }

  function entityDetails(item) {
    const { entity, periods } = item;
    const ranges = [...new Set(periods.filter(p => (p.label || entity.name) === item.name).map(formatRange))];
    const otherNames = [...new Set(periods.map(p => p.label || entity.name).filter(name => name !== item.name))];
    const records = entity.slices ? periods.map(p => escapeHtml(p.name) + " · " +
      escapeHtml(formatRange({start: p.sourceStart ?? p.start, end: p.sourceEnd ?? p.end}))) : [];
    const relations = ["preceding", "succeeding"].map((key, i) => {
      const names = [...new Set(periods.flatMap(p => p[key] ?? entity[key] ?? []))];
      return names.length ? '<div class="relation"><strong>' + ["前身", "后继"][i] + '</strong> ' +
        escapeHtml(names.join("、")) + "</div>" : "";
    }).join("");
    return "<h3>" + escapeHtml(item.name) + '</h3><div class="date">资料时段 · ' +
      escapeHtml(ranges.join(" / ")) + "</div><p>" + escapeHtml(item.summary) + "</p>" +
      '<div class="map-record">' + formatYear(currentYear) + " · " +
      (item.polygons.length ? "本年有疆界记录" : "位置示意，本年缺少疆界记录") + "</div>" +
      (otherNames.length ? '<div class="relation">同年另见 ' + escapeHtml(otherNames.join("、")) + "</div>" : "") +
      relations + (records.length ? "<details><summary>查看当年数据记录</summary><div>" +
      records.join("<br>") + "</div></details>" : "") +
      '<a href="' + escapeHtml(item.wiki) + '" target="_blank" rel="noreferrer">在维基百科中阅读 ↗</a>';
  }

  function focusMember(member) {
    const anchor = AtlasLabels.candidates(member)[0];
    map.closePopup(detailPopup);
    if (anchor) {
      map.setView(anchor, Math.max(map.getZoom(), 4.5), { animate: false });
    } else {
      map.setZoom(Math.max(map.getZoom(), SPHERE_MAX_ZOOM), { animate: false });
    }
    openItem(member, anchor || map.getCenter());
  }

  function popupContent(item) {
    const node = document.createElement("div");
    node.className = "feature-popup";
    if (!item.members) {
      node.innerHTML = entityDetails(item);
      return node;
    }
    node.innerHTML = "<h3>" + escapeHtml(item.name) + "</h3><p>" + escapeHtml(item.summary) +
      '</p><div class="date">' + formatYear(currentYear) + " · 收录 " + item.members.length +
      ' 个条目</div><div class="member-list"></div><a href="' + escapeHtml(item.wiki) +
      '" target="_blank" rel="noreferrer">在维基百科中阅读 ↗</a>';
    const list = node.querySelector(".member-list");
    for (const member of [...item.members].sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = member.name;
      button.addEventListener("click", event => {
        event.stopPropagation();
        focusMember(member);
      });
      list.append(button);
    }
    return node;
  }

  function openItem(item, where) {
    // This popup belongs to the map, so replacing labels after a pan keeps it open.
    L.setOptions(detailPopup, {
      maxWidth: Math.min(310, map.getSize().x - 48),
      maxHeight: Math.max(120, Math.min(380, map.getSize().y - 88))
    });
    detailPopup.setLatLng(where).setContent(popupContent(item)).openOn(map);
  }

  function bindShape(layer, item) {
    layer.on("click", event => {
      layer.closeTooltip();
      openItem(item, event.latlng);
    });
    if (window.matchMedia("(hover: hover)").matches) {
      layer.bindTooltip(escapeHtml(item.name), { sticky: true, direction: "top" });
    }
    layer.addTo(historyLayer);
  }

  function groupPolygons(polygons) {
    if (polygons.length < 2 || typeof polygonClipping === "undefined") return polygons;
    let vertices = 0;
    for (const polygon of polygons) {
      for (const ring of polygon) vertices += ring.length;
      if (vertices > 50000) return polygons;
    }
    try {
      return polygonClipping.union(...polygons);
    } catch {
      return polygons;
    }
  }

  function drawShapes() {
    const ordered = [...items].sort((a, b) => AtlasLabels.footprint(b) - AtlasLabels.footprint(a));
    for (const item of ordered) {
      const polygons = item.members ? groupPolygons(item.polygons) : item.polygons;
      if (!polygons.length) continue;
      const color = SPHERE_META[item.sphere]?.color || "#6f7d9e";
      const style = {color, weight: item.members ? 0.9 : 1.2, opacity: 0.8,
        fillColor: color, fillOpacity: item.members ? 0.42 : 0.34, fillRule: "nonzero"};
      const layer = L.polygon(L.GeoJSON.coordsToLatLngs(polygons, 2), style);
      layer.on("mouseover", () => layer.setStyle({ fillOpacity: 0.54, weight: 2 }));
      layer.on("mouseout", () => layer.setStyle(style));
      bindShape(layer, item);
    }
    for (const item of ordered) {
      const color = SPHERE_META[item.sphere]?.color || "#6f7d9e";
      for (const point of item.points) {
        bindShape(L.circleMarker(point, {radius: 5, color: "#fff", weight: 1.2,
          fillColor: color, fillOpacity: 0.94}), item);
      }
    }
  }

  function labelSize(name, className) {
    const key = className + name;
    if (!sizes.has(key)) {
      sizer.className = className;
      sizer.textContent = name;
      const rect = sizer.getBoundingClientRect();
      sizes.set(key, {w: Math.ceil(rect.width), h: Math.ceil(rect.height)});
    }
    return sizes.get(key);
  }

  function addLabel(entry, anchor) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = entry.className;
    button.textContent = entry.name;
    button.setAttribute("aria-label", "查看" + entry.item.name);
    L.DomEvent.disableClickPropagation(button);
    button.addEventListener("click", event => {
      event.stopPropagation();
      openItem(entry.item, anchor);
      if (event.detail === 0) {
        detailPopup.getElement().querySelector("button, .leaflet-popup-close-button")?.focus({preventScroll:true});
      }
    });
    const marker = L.marker(anchor, {
      icon: L.divIcon({className: "map-label-wrapper", html: button,
        iconSize: [entry.w, entry.h], iconAnchor: [entry.w / 2, entry.h / 2]}),
      interactive: false, keyboard: false, zIndexOffset: 800
    });
    marker.addTo(labelLayer);
  }

  function refreshLabels() {
    labelFrame = 0;
    labelLayer.clearLayers();
    const size = map.getSize();
    const entries = [];
    for (const item of items) {
      const name = item.members ? item.name.split(" · ")[0] : item.name;
      const className = "atlas-map-label " + (item.members ? "map-label-group" : "map-label-entity");
      const {w, h} = labelSize(name, className);
      if (w + 8 >= size.x || h + 8 >= size.y) continue;
      const marginX = w / 2 + 3, marginY = h / 2 + 3;
      const nw = map.containerPointToLatLng([marginX, marginY]);
      const se = map.containerPointToLatLng([size.x - marginX, size.y - marginY]);
      const anchors = AtlasLabels.candidates(item, {west:nw.lng, east:se.lng, north:nw.lat, south:se.lat});
      if (anchors.length) entries.push({item, name, className, w, h, anchors});
    }
    entries.sort((a, b) => Number(a.item.id.startsWith("fb-")) - Number(b.item.id.startsWith("fb-")) ||
      b.anchors[0].score - a.anchors[0].score || a.item.id.localeCompare(b.item.id));
    const mapRect = map.getContainer().getBoundingClientRect();
    const occupied = Array.from(document.querySelectorAll("#map .leaflet-control, .map-legend"), node => {
      const r = node.getBoundingClientRect();
      return {left:r.left - mapRect.left, right:r.right - mapRect.left, top:r.top - mapRect.top, bottom:r.bottom - mapRect.top};
    });
    for (const entry of entries) {
      for (const anchor of entry.anchors) {
        const p = map.latLngToContainerPoint(anchor);
        const halfW = entry.w / 2 + 3, halfH = entry.h / 2 + 2;
        const rect = {left:p.x-halfW, right:p.x+halfW, top:p.y-halfH, bottom:p.y+halfH};
        if (occupied.some(r => rect.left < r.right && rect.right > r.left &&
            rect.top < r.bottom && rect.bottom > r.top)) continue;
        occupied.push(rect);
        addLabel(entry, anchor);
        break;
      }
    }
  }

  function queueLabels() {
    if (!labelFrame) labelFrame = requestAnimationFrame(refreshLabels);
  }

  function renderMap() {
    const nextMode = map.getZoom() < SPHERE_MAX_ZOOM ? "sphere" : "entity";
    if (renderedYear !== currentYear || mode !== nextMode) {
      if (renderedYear !== currentYear) map.closePopup();
      mode = nextMode;
      renderedYear = currentYear;
      const active = HISTORY_REGIONS.map(e => atYear(e, currentYear)).filter(Boolean);
      items = mode === "sphere" ? groupBySphere(active) : active;
      historyLayer.clearLayers();
      drawShapes();
      el("countBadge").textContent = mode === "sphere" ? items.length + " 个文明圈" : "当年收录 " + items.length + " 个条目";
      el("scaleBadge").textContent = mode === "sphere" ? "全球视野 · 文明圈" : "政权与文化";
    }
    queueLabels();
  }

  const first = ordinal(MIN_YEAR), last = ordinal(MAX_YEAR);
  const ratioForYear = year => (ordinal(year) - first) / (last - first);
  const timeline = el("timeline"), track = el("timelineTrack"), slider = el("timeSlider");

  function updateYear() {
    const text = formatYear(currentYear);
    el("currentYearLabel").textContent = text;
    el("yearInput").value = currentYear;
    slider.setAttribute("aria-valuenow", currentYear);
    slider.setAttribute("aria-valuetext", text);
    el("timelineThumb").style.top = ratioForYear(currentYear) * 100 + "%";
    el("eventSelect").value = TIMELINE_EVENTS.some(e => e.year === currentYear) ? String(currentYear) : "";
    const note = ERA_NOTES.find(n => n.start <= currentYear && currentYear <= n.end) || ERA_NOTES[0];
    el("eraBriefTitle").textContent = note.title;
    el("eraBriefText").textContent = note.text;
    el("eraBriefTags").innerHTML = note.tags.map(t => "<span>" + escapeHtml(t) + "</span>").join("");
    renderMap();
  }

  function setYear(year) {
    year = Math.max(MIN_YEAR, Math.min(MAX_YEAR, year));
    if (!Number.isInteger(year) || year === 0 || currentYear === year) return;
    currentYear = year;
    updateYear();
  }

  function markEvents() {
    const height = timeline.clientHeight;
    const dots = Array.from(track.querySelectorAll(".timeline-dot"));
    // Reserve space for the beginning, the last event and two useful intermediate landmarks.
    const priority = new Set([MIN_YEAR, -221, 1206, 1945]);
    dots.sort((a, b) => Number(priority.has(+b.dataset.year)) - Number(priority.has(+a.dataset.year)));
    const occupied = [];
    for (const dot of dots) {
      const y = ratioForYear(+dot.dataset.year) * height;
      const caption = dot.querySelector(".event-caption");
      caption.hidden = occupied.some(other => Math.abs(other - y) < 32);
      if (!caption.hidden) occupied.push(y);
    }
  }

  function buildTimeline() {
    for (const era of TIMELINE_ERAS) {
      const band = document.createElement("div");
      band.className = "era-band";
      band.style.top = ratioForYear(era.start) * 100 + "%";
      band.style.height = (ratioForYear(era.end) - ratioForYear(era.start)) * 100 + "%";
      band.style.background = era.color;
      track.append(band);
    }
    for (const event of TIMELINE_EVENTS) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "timeline-dot";
      dot.dataset.year = event.year;
      dot.title = formatYear(event.year) + " · " + event.title;
      dot.setAttribute("aria-label", dot.title);
      dot.style.top = ratioForYear(event.year) * 100 + "%";
      const era = TIMELINE_ERAS.find(e => e.start <= event.year && event.year <= e.end);
      dot.style.backgroundColor = era?.color || "#71808b";
      dot.innerHTML = '<span class="event-caption"><b>' + formatYear(event.year) + "</b>" + escapeHtml(event.title) + "</span>";
      dot.addEventListener("click", () => setYear(event.year));
      track.append(dot);
      el("eventSelect").add(new Option(dot.title, String(event.year)));
    }
    el("eventSelect").addEventListener("change", event => setYear(Number(event.target.value)));
    markEvents();
    new ResizeObserver(markEvents).observe(timeline);
  }

  function yearFromPointer(event) {
    const rect = timeline.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    setYear(yearAt(Math.round(first + ratio * (last - first))));
  }

  function bindTimeline() {
    timeline.addEventListener("pointerdown", event => {
      if (event.button !== 0 || event.target.closest("button")) return;
      slider.focus({preventScroll:true});
      timeline.setPointerCapture(event.pointerId);
      yearFromPointer(event);
    });
    timeline.addEventListener("pointermove", event => {
      if (timeline.hasPointerCapture(event.pointerId)) yearFromPointer(event);
    });
    slider.addEventListener("keydown", event => {
      const steps = {ArrowUp:-1, ArrowDown:1, PageUp:-100, PageDown:100};
      if (event.key === "Home") setYear(MIN_YEAR);
      else if (event.key === "End") setYear(MAX_YEAR);
      else if (Object.hasOwn(steps, event.key)) setYear(yearAt(ordinal(currentYear) + steps[event.key]));
      else return;
      event.preventDefault();
    });
    const form = el("yearForm"), input = el("yearInput"), yearButton = el("currentYearLabel");
    function toggleForm(open) {
      form.hidden = !open;
      yearButton.setAttribute("aria-expanded", String(open));
      input.value = currentYear;
      input.setCustomValidity("");
      if (open) {
        if (playTimer !== null) el("playButton").click();
        input.focus();
        input.select();
      }
      else yearButton.focus({preventScroll:true});
    }
    yearButton.addEventListener("click", () => toggleForm(form.hidden));
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (input.valueAsNumber === 0) {
        input.setCustomValidity("公元前 1 年之后是公元 1 年。");
        input.reportValidity();
        return;
      }
      setYear(input.valueAsNumber);
      toggleForm(false);
    });
    input.addEventListener("input", () => input.setCustomValidity(""));
    form.addEventListener("keydown", e => { if (e.key === "Escape") toggleForm(false); });
  }

  el("playButton").addEventListener("click", () => {
    if (playTimer === null) {
      playTimer = setInterval(() => {
        setYear(currentYear >= MAX_YEAR ? MIN_YEAR : yearAt(Math.min(last, ordinal(currentYear) + 25)));
      }, 480);
    } else {
      clearInterval(playTimer);
      playTimer = null;
    }
    const playing = playTimer !== null;
    el("playButton").textContent = playing ? "❚❚" : "▶";
    el("playButton").setAttribute("aria-label", playing ? "暂停时间流动" : "播放时间流动");
    el("playButton").title = el("playButton").getAttribute("aria-label");
  });

  map.on("zoomend", renderMap);
  map.on("moveend", queueLabels);
  map.on("resize", () => { sizes.clear(); queueLabels(); });
  document.fonts?.ready.then(() => { sizes.clear(); queueLabels(); });
  buildTimeline();
  bindTimeline();
  updateYear();
})();
