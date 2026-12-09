const AtlasChronology = (() => {
  const ordinal = (year) => (year > 0 ? year - 1 : year);
  const yearAt = (index) => (index >= 0 ? index + 1 : index);
  const includes = (from, to, year) => from <= year && year <= to;
  // Only these two display years repeat the last available atlas snapshot.
  const referenceYear = (year) => (year === 2025 || year === 2026 ? 2024 : year);
  const boundariesAt = (entity, selectedYear) => {
    const year = referenceYear(selectedYear);
    return (entity.boundaries || []).filter((b) => includes(b.from, b.to, year));
  };
  function atYear(entity, selectedYear) {
    const year = referenceYear(selectedYear);
    if (!year || !entity || entity.catalogOnly || !includes(entity.start, entity.end, year))
      return null;
    const boundaryOnly = entity.source === "clio";
    const boundaries = boundariesAt(entity, selectedYear);
    const periods = (entity.slices || [entity])
      .filter((p) => includes(p.start, p.end, year))
      .sort((a, b) => b.start - a.start);
    if (boundaryOnly ? !boundaries.length : !periods.length) return null;
    const period = periods[0] || {};
    const polygons = [];
    for (const boundary of boundaries) {
      const g =
        boundary.geom || (typeof AtlasGeometry !== "undefined" && AtlasGeometry.get(boundary.g));
      if (g) polygons.push(...(g.type === "Polygon" ? [g.coordinates] : g.coordinates));
    }
    const points = [];
    if (!boundaries.length)
      for (const p of periods) {
        if (p.sourceStart != null && !includes(p.sourceStart, p.sourceEnd, year)) continue;
        if (
          Number.isFinite(p.lat) &&
          Number.isFinite(p.lng) &&
          !points.some(([lat, lng]) => p.lat === lat && p.lng === lng)
        )
          points.push([p.lat, p.lng]);
      }
    const capital = period.note?.capital;
    return {
      id: entity.id,
      selectedYear,
      referenceYear: year,
      name: period.label || entity.name,
      sphere: entity.sphere,
      entity,
      periods,
      boundaries,
      polygons,
      points,
      capital: capital && year >= (capital.start ?? period.start) ? capital : null,
      wiki: period.wiki || entity.wiki,
      summary: period.summary || entity.summary,
    };
  }
  function covered(entity, selectedYear) {
    const year = referenceYear(selectedYear);
    if (!year || entity.catalogOnly || !includes(entity.start, entity.end, year)) return false;
    return entity.source === "clio"
      ? entity.boundaries.some((b) => includes(b.from, b.to, year))
      : (entity.slices || [entity]).some((p) => includes(p.start, p.end, year));
  }
  return { atYear, covered, boundariesAt, referenceYear, ordinal, yearAt };
})();
