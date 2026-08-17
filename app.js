(function () {
  const MIN_YEAR = -3500;
  const MAX_YEAR = 2025;
  const SPHERE_MAX_ZOOM = 3;

  let map;
  let historyLayer;
  let labelLayer;
  let currentYear = 1000;
  let playing = false;
  let playTimer = null;
  let labelRefreshQueued = false;

  const elements = {
    scaleBadge: document.getElementById("scaleBadge"),
    countBadge: document.getElementById("countBadge"),
    currentYearLabel: document.getElementById("currentYearLabel"),
    playButton: document.getElementById("playButton"),
    timeline: document.getElementById("timeline"),
    timelineTrack: document.getElementById("timelineTrack"),
    timelineThumb: document.getElementById("timelineThumb"),
    eraBriefTitle: document.getElementById("eraBriefTitle"),
    eraBriefText: document.getElementById("eraBriefText"),
    eraBriefTags: document.getElementById("eraBriefTags")
  };

  function initMap() {
    map = L.map("map", {
      center: [20, 10],
      zoom: 2.0,
      minZoom: 1,
      maxZoom: 9,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      scrollWheelZoom: true,
      worldCopyJump: true,
      preferCanvas: true,
      attributionControl: false
    });

    if (typeof WORLD_LAND !== "undefined") {
      L.geoJSON(WORLD_LAND, {
        style: {
          color: "#c9d3d7",
          weight: 0.5,
          fillColor: "#f1eee6",
          fillOpacity: 1
        },
        interactive: false
      }).addTo(map);
    }

    historyLayer = L.layerGroup().addTo(map);
    labelLayer = L.layerGroup().addTo(map);

    map.on("zoomend", function () {
      renderCurrentMap();
    });

    map.on("move", function () {
      scheduleLabelRefresh();
    });

    map.on("moveend zoomend", function () {
      updateStatus();
    });

  }

  function ratioForYear(year) {
    return ((year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
  }

  function formatYear(year) {
    if (year < 0) {
      return "前 " + Math.abs(year) + " 年";
    }
    return year + " 年";
  }

  function formatRange(feature) {
    if (feature.start === feature.end) {
      return formatYear(feature.start);
    }
    return formatYear(feature.start) + " — " + formatYear(feature.end);
  }

  function scaleLabel(zoom) {
    if (zoom < SPHERE_MAX_ZOOM) {
      return "全球视野 · 文明圈聚合";
    }
    return "政权视野 · 具体文明";
  }

  function colorForYear(year) {
    const era = TIMELINE_ERAS.find(function (item) {
      return year >= item.start && year <= item.end;
    });
    return era ? era.color : "#71808b";
  }

  function colorForSphere(sphereId) {
    const meta = SPHERE_META[sphereId];
    return meta ? meta.color : "#6f7d9e";
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function activeEntities() {
    return HISTORY_REGIONS.filter(function (entity) {
      return entity.start <= currentYear && entity.end >= currentYear;
    });
  }

  function activeBoundaries(entity) {
    return (entity.boundaries || []).filter(function (boundary) {
      return boundary.from <= currentYear && boundary.to >= currentYear;
    });
  }

  function geometryToLatLngs(geometry) {
    function convertRing(ring) {
      return ring.map(function (point) {
        return [point[1], point[0]];
      });
    }
    if (geometry.type === "Polygon") {
      return geometry.coordinates.map(convertRing);
    }
    if (geometry.type === "MultiPolygon") {
      return geometry.coordinates.map(function (polygon) {
        return polygon.map(convertRing);
      });
    }
    return [];
  }

  function geometryToPolygonLatLngs(geometry) {
    function convertRing(ring) {
      return ring.map(function (point) {
        return [point[1], point[0]];
      });
    }
    if (geometry.type === "Polygon") {
      return [geometry.coordinates.map(convertRing)];
    }
    if (geometry.type === "MultiPolygon") {
      return geometry.coordinates.map(function (polygon) {
        return polygon.map(convertRing);
      });
    }
    return [];
  }

  function activeBoundaryLatLngs(entity) {
    const latlngs = [];
    activeBoundaries(entity).forEach(function (boundary) {
      const polygons =
        boundary.geom.type === "Polygon"
          ? [boundary.geom.coordinates]
          : boundary.geom.coordinates;
      polygons.forEach(function (polygon) {
        polygon.forEach(function (ring) {
          ring.forEach(function (point) {
            latlngs.push([point[1], point[0]]);
          });
        });
      });
    });
    return latlngs;
  }

  function geometryToClippingMulti(geometry) {
    if (geometry.type === "Polygon") {
      return [geometry.coordinates];
    }
    if (geometry.type === "MultiPolygon") {
      return geometry.coordinates;
    }
    return [];
  }

  function unionBoundaryLatLngs(geometries) {
    const multis = geometries
      .map(geometryToClippingMulti)
      .filter(function (multi) {
        return multi && multi.length;
      });

    if (!multis.length) {
      return [];
    }
    if (multis.length === 1) {
      return multis[0].map(function (polygon) {
        return polygon.map(function (ring) {
          return ring.map(function (point) {
            return [point[1], point[0]];
          });
        });
      });
    }

    let unioned;
    try {
      unioned = polygonClipping.union.apply(null, multis);
    } catch (error) {
      return [];
    }

    return unioned.map(function (polygon) {
      return polygon.map(function (ring) {
        return ring.map(function (point) {
          return [point[1], point[0]];
        });
      });
    });
  }

  function boundaryPointCount(geometries) {
    let count = 0;
    geometries.forEach(function (geometry) {
      const polygons =
        geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
      polygons.forEach(function (polygon) {
        polygon.forEach(function (ring) {
          count += ring.length;
        });
      });
    });
    return count;
  }

  function visibleLabelPoint(latlngs) {
    const polygonBounds = L.latLngBounds(latlngs);
    const mapBounds = map.getBounds();
    if (!mapBounds.intersects(polygonBounds)) {
      return null;
    }

    const north = Math.min(mapBounds.getNorth(), polygonBounds.getNorth());
    const south = Math.max(mapBounds.getSouth(), polygonBounds.getSouth());
    const west = Math.max(mapBounds.getWest(), polygonBounds.getWest());
    const east = Math.min(mapBounds.getEast(), polygonBounds.getEast());

    if (south > north || west > east) {
      return null;
    }

    return L.latLngBounds([south, west], [north, east]).getCenter();
  }

  function clampToMapPadding(latlng, padX, padY) {
    const size = map.getSize();
    const point = map.latLngToContainerPoint(latlng);
    const x = Math.max(padX, Math.min(size.x - padX, point.x));
    const y = Math.max(padY, Math.min(size.y - padY, point.y));
    return map.containerPointToLatLng(L.point(x, y));
  }

  function addMapLabel(latlng, text, className) {
    if (!latlng) {
      return;
    }

    const isGroup = className === "map-label-group";
    const safeLatLng = clampToMapPadding(
      latlng,
      isGroup ? 130 : 80,
      isGroup ? 30 : 22
    );

    const icon = L.divIcon({
      className: "map-label-wrapper",
      html: '<span class="' + className + '">' + escapeHtml(text) + "</span>",
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });

    L.marker(safeLatLng, {
      icon: icon,
      interactive: false,
      keyboard: false,
      zIndexOffset: 800
    }).addTo(labelLayer);
  }

  function groupPopup(meta, members, levelLabel) {
    const memberLinks = members
      .map(function (member) {
        return '<a href="' + escapeHtml(member.wiki) + '" target="_blank" rel="noreferrer">' + escapeHtml(member.name) + "</a>";
      })
      .join("、");

    return (
      '<div class="feature-popup">' +
      "<h3>" +
      '<a href="' + escapeHtml(meta.wiki) + '" target="_blank" rel="noreferrer">' + escapeHtml(meta.name) + "</a>" +
      "</h3>" +
      '<div class="date">' + escapeHtml(meta.en || "") + " · " + escapeHtml(levelLabel) + "</div>" +
      "<p>" + escapeHtml(meta.summary || "") + "</p>" +
      '<div class="member-list"><strong>当前包含：</strong>' + memberLinks + "</div>" +
      "</div>"
    );
  }

  function entityPopup(entity) {
    const subPeriods =
      entity.slices && entity.slices.length > 1
        ? '<div class="sub-periods">' +
          entity.slices
            .map(function (slice) {
              return escapeHtml(slice.name) + " " + escapeHtml(formatRange(slice));
            })
            .join(" · ") +
          "</div>"
        : "";

    const relations =
      (entity.preceding && entity.preceding.length ? '<div class="relation"><strong>前身：</strong>' + escapeHtml(entity.preceding.join("、")) + "</div>" : "") +
      (entity.succeeding && entity.succeeding.length ? '<div class="relation"><strong>后继：</strong>' + escapeHtml(entity.succeeding.join("、")) + "</div>" : "");

    return (
      '<div class="feature-popup">' +
      "<h3>" + escapeHtml(entity.name) + "</h3>" +
      '<div class="date">' + escapeHtml(entity.en || "") + " · " + escapeHtml(formatRange(entity)) + "</div>" +
      "<p>" + escapeHtml(entity.summary || "") + "</p>" +
      subPeriods +
      relations +
      '<a href="' + escapeHtml(entity.wiki) + '" target="_blank" rel="noreferrer">在维基百科中阅读 →</a>' +
      "</div>"
    );
  }

  function renderGroupedEntities(active, groupKey, metaMap, levelLabel) {
    const groups = {};
    active.forEach(function (entity) {
      const key = entity[groupKey];
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(entity);
    });

    Object.keys(groups).forEach(function (groupId) {
      const meta = metaMap[groupId];
      const members = groups[groupId];
      if (!meta || !members.length) {
        return;
      }

      const color = colorForSphere(members[0].sphere);
      const groupLayer = L.layerGroup();
      const boundaryGeometries = [];
      const pointPositions = [];

      members.forEach(function (entity) {
        const boundaries = activeBoundaries(entity);
        if (boundaries.length) {
          boundaries.forEach(function (boundary) {
            boundaryGeometries.push(boundary.geom);
          });
        } else {
          pointPositions.push([entity.lat, entity.lng]);
        }
      });

      if (boundaryGeometries.length) {
        let mergedLatLngs = [];
        if (typeof polygonClipping !== "undefined" && boundaryPointCount(boundaryGeometries) <= 50000) {
          mergedLatLngs = unionBoundaryLatLngs(boundaryGeometries);
        }
        if (!mergedLatLngs.length) {
          mergedLatLngs = boundaryGeometries.flatMap(function (geometry) {
            return geometryToPolygonLatLngs(geometry);
          });
        }

        const merged = L.polygon(mergedLatLngs, {
          color: color,
          weight: 0.8,
          opacity: 0.5,
          fillColor: color,
          fillOpacity: 0.42,
          fillRule: "nonzero",
          smoothFactor: 1.5
        });
        merged.on("mouseover", function () {
          merged.setStyle({ fillOpacity: 0.58 });
        });
        merged.on("mouseout", function () {
          merged.setStyle({ fillOpacity: 0.42 });
        });
        merged.addTo(groupLayer);
      }

      pointPositions.forEach(function (latlng) {
        L.circleMarker(latlng, {
          radius: 4,
          color: "#ffffff",
          weight: 1,
          fillColor: color,
          fillOpacity: 0.9
        }).addTo(groupLayer);
      });

      groupLayer.bindPopup(groupPopup(meta, members, levelLabel));
      groupLayer.addTo(historyLayer);
    });
  }

  function renderEntities(active) {
    active.forEach(function (entity) {
      const color = colorForSphere(entity.sphere);
      const boundaries = activeBoundaries(entity);

      if (boundaries.length) {
        boundaries.forEach(function (boundary) {
          const latlngs = geometryToLatLngs(boundary.geom);
          const polygon = L.polygon(latlngs, {
            color: color,
            weight: 1.1,
            opacity: 0.78,
            fillColor: color,
            fillOpacity: 0.34,
            smoothFactor: 1
          });
          polygon.bindPopup(entityPopup(entity));
          polygon.on("mouseover", function () {
            polygon.setStyle({ fillOpacity: 0.48, weight: 2 });
          });
          polygon.on("mouseout", function () {
            polygon.setStyle({ fillOpacity: 0.34, weight: 1.1 });
          });
          polygon.addTo(historyLayer);
        });
        return;
      }

      const marker = L.circleMarker([entity.lat, entity.lng], {
        radius: 5,
        color: "#ffffff",
        weight: 1,
        fillColor: color,
        fillOpacity: 0.92
      });
      marker.bindPopup(entityPopup(entity));
      marker.on("mouseover", function () {
        marker.setStyle({ radius: 7 });
      });
      marker.on("mouseout", function () {
        marker.setStyle({ radius: 5 });
      });
      marker.addTo(historyLayer);
    });
  }

  function getMapMode(zoom) {
    if (zoom < SPHERE_MAX_ZOOM) {
      return "sphere";
    }
    return "entity";
  }

  function renderGroupedLabels(active, groupKey, metaMap) {
    const groups = {};
    active.forEach(function (entity) {
      const key = entity[groupKey];
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(entity);
    });

    Object.keys(groups).forEach(function (groupId) {
      const meta = metaMap[groupId];
      const members = groups[groupId];
      if (!meta || !members.length) {
        return;
      }

      const labelLatlngs = members.flatMap(function (entity) {
        const boundaryLatlngs = activeBoundaryLatLngs(entity);
        return boundaryLatlngs.length ? boundaryLatlngs : [[entity.lat, entity.lng]];
      });
      addMapLabel(
        visibleLabelPoint(labelLatlngs),
        meta.name,
        groupKey === "sphere" ? "map-label-group" : "map-label-region"
      );
    });
  }

  function renderEntityLabels(active) {
    const zoom = map.getZoom();
    active.forEach(function (entity) {
      const showLabel = zoom >= 8 || (entity.rx + entity.ry) >= 20;
      if (!showLabel) {
        return;
      }

      const boundaryLatlngs = activeBoundaryLatLngs(entity);
      const points = boundaryLatlngs.length
        ? boundaryLatlngs
        : [[entity.lat, entity.lng]];
      addMapLabel(visibleLabelPoint(points), entity.name, "map-label-entity");
    });
  }

  function renderLabels(active, mode) {
    labelLayer.clearLayers();
    if (mode === "sphere") {
      renderGroupedLabels(active, "sphere", SPHERE_META);
    } else {
      renderEntityLabels(active);
    }
  }

  function renderCurrentMap() {
    if (!map) {
      return;
    }

    historyLayer.clearLayers();
    labelLayer.clearLayers();
    const active = activeEntities();
    const zoom = map.getZoom();
    const mode = getMapMode(zoom);
    let count = 0;
    let unit = "个政权";

    if (mode === "sphere") {
      renderGroupedEntities(active, "sphere", SPHERE_META, "文明圈");
      count = new Set(active.map(function (entity) { return entity.sphere; })).size;
      unit = "个文明圈";
    } else {
      renderEntities(active);
      count = active.length;
    }

    renderLabels(active, mode);
    elements.countBadge.textContent = count + " " + unit;
    updateStatus();
    updateEraBrief();
  }

  function refreshLabels() {
    if (!map) {
      return;
    }
    const active = activeEntities();
    renderLabels(active, getMapMode(map.getZoom()));
  }

  function scheduleLabelRefresh() {
    if (labelRefreshQueued) {
      return;
    }
    labelRefreshQueued = true;
    const frame = window.requestAnimationFrame || L.Util.requestAnimFrame;
    frame(function () {
      labelRefreshQueued = false;
      refreshLabels();
    });
  }

  function updateStatus() {
    if (!map) {
      return;
    }
    elements.scaleBadge.textContent = scaleLabel(map.getZoom());
  }

  function renderTimeline() {
    const eraHtml = TIMELINE_ERAS.map(function (era) {
      const top = ratioForYear(era.start);
      const height = ratioForYear(era.end) - top;
      return (
        '<div class="era-band" style="top:' + top + "%;height:" + height + "%;background:" + era.color + '" title="' + escapeHtml(era.label) + '"></div>'
      );
    }).join("");

    const eventHtml = TIMELINE_EVENTS.map(function (event) {
      const top = ratioForYear(event.year);
      const visualTop = Math.max(1.5, Math.min(98.5, top));
      return (
        '<button type="button" class="timeline-dot" data-year="' + event.year + '" title="' + escapeHtml(event.title) + " · " + escapeHtml(formatYear(event.year)) + '" style="top:' + visualTop + "%;background:" + colorForYear(event.year) + '"></button>'
      );
    }).join("");

    elements.timelineTrack.innerHTML = eraHtml + eventHtml;
  }

  function updateYearUI() {
    elements.currentYearLabel.textContent = formatYear(currentYear);
    elements.timelineThumb.style.top = ratioForYear(currentYear) + "%";
    updateEraBrief();
  }

  function updateEraBrief() {
    const note = ERA_NOTES.find(function (item) {
      return currentYear >= item.start && currentYear <= item.end;
    }) || ERA_NOTES[0];

    let scope = "全球文明圈视野";
    if (map) {
      const mode = getMapMode(map.getZoom());
      if (mode === "entity") {
        scope = "政权与帝国视野";
      }
    }

    elements.eraBriefTitle.textContent = note.title;
    elements.eraBriefText.textContent = scope + "。" + note.text;
    elements.eraBriefTags.innerHTML = note.tags
      .map(function (tag) {
        return "<span>" + escapeHtml(tag) + "</span>";
      })
      .join("");
  }

  function setYearFromPointer(event) {
    const rect = elements.timeline.getBoundingClientRect();
    const ratio = (event.clientY - rect.top) / rect.height;
    const clamped = Math.max(0, Math.min(1, ratio));
    currentYear = Math.round(MIN_YEAR + clamped * (MAX_YEAR - MIN_YEAR));
    updateYearUI();
    renderCurrentMap();
  }

  function bindTimeline() {
    let dragging = false;

    elements.timeline.addEventListener("pointerdown", function (event) {
      dragging = true;
      elements.timeline.setPointerCapture(event.pointerId);
      setYearFromPointer(event);
    });

    elements.timeline.addEventListener("pointermove", function (event) {
      if (dragging) {
        setYearFromPointer(event);
      }
    });

    elements.timeline.addEventListener("pointerup", function () {
      dragging = false;
    });

    elements.timeline.addEventListener("pointercancel", function () {
      dragging = false;
    });

    elements.timelineTrack.addEventListener("click", function (event) {
      const dot = event.target.closest(".timeline-dot");
      if (dot && dot.dataset.year) {
        currentYear = Number(dot.dataset.year);
        updateYearUI();
        renderCurrentMap();
      }
    });

    elements.timeline.addEventListener("keydown", function (event) {
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const direction = event.key === "ArrowUp" ? -1 : 1;
        currentYear = Math.max(MIN_YEAR, Math.min(MAX_YEAR, currentYear + direction * 100));
        updateYearUI();
        renderCurrentMap();
      }
    });
  }

  function bindPlayback() {
    elements.playButton.addEventListener("click", function () {
      playing = !playing;
      elements.playButton.textContent = playing ? "❚❚" : "▶";
      elements.playButton.setAttribute("aria-label", playing ? "暂停时间流动" : "播放时间流动");

      if (playing) {
        playTimer = window.setInterval(function () {
          currentYear = currentYear >= MAX_YEAR ? MIN_YEAR : currentYear + 25;
          updateYearUI();
          renderCurrentMap();
        }, 480);
      } else {
        window.clearInterval(playTimer);
        playTimer = null;
      }
    });
  }

  function init() {
    initMap();
    renderTimeline();
    updateYearUI();
    renderCurrentMap();
    bindTimeline();
    bindPlayback();
  }

  init();
})();
