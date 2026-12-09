const AtlasChronology = (() => {
  function atYear(entity, year) {
    if (!year || year < entity.start || year > entity.end) return null;
    // The smaller offline fallback predates Seshat slices and stores one interval.
    const records = entity.slices || [entity];
    const periods = records.filter(p => p.start <= year && year <= p.end)
      .sort((a, b) => b.start - a.start);
    if (!periods.length) return null;
    const period = periods[0];
    const boundaries = (entity.boundaries || []).filter(b => b.from <= year && year <= b.to);
    const polygons = boundaries.flatMap(({ geom }) =>
      geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates);
    const points = [];
    if (!polygons.length) {
      for (const location of periods) {
        if (!Number.isFinite(location.lat) || !Number.isFinite(location.lng)) continue;
        if (!points.some(([lat, lng]) => lat === location.lat && lng === location.lng)) {
          points.push([location.lat, location.lng]);
        }
      }
      if (!points.length && Number.isFinite(entity.lat) && Number.isFinite(entity.lng)) {
        points.push([entity.lat, entity.lng]);
      }
    }
    return {
      id: entity.id, name: period.label || entity.name, sphere: entity.sphere,
      entity, periods, boundaries, polygons, points,
      wiki: period.wiki || entity.wiki, summary: period.summary || entity.summary
    };
  }

  // Ordinals make 1 BCE and 1 CE consecutive positions on the time control.
  const ordinal = year => year > 0 ? year - 1 : year;
  const yearAt = index => index >= 0 ? index + 1 : index;
  return { atYear, ordinal, yearAt };
})();
