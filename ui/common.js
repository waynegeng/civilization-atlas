const AtlasUI = (() => {
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const byId = new Map(HISTORY_REGIONS.map((e) => [e.id, e]));
  const year = (n) => (n < 0 ? "前 " + Math.abs(n) : String(n));
  const span = (start, end) =>
    start === end ? year(start) + " 年" : year(start) + " – " + year(end) + " 年";
  const link = (url, label) =>
    /^https?:\/\//i.test(url || "")
      ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + " ↗</a>"
      : "";
  const colors = [
    "#acb294",
    "#c1a57c",
    "#9ebbb1",
    "#bd9b82",
    "#a6a9c0",
    "#b9b977",
    "#b6a2ac",
    "#91ada0",
    "#a5b6bf",
  ];
  const special = {
    song: "#d9b668",
    liao: "#9fae8b",
    goryeo: "#ad9db7",
    dali: "#c19478",
    heian: "#a4b7ac",
    "western-xia": "#b99e85",
    "early-mongols": "#aeb0a2",
  };
  function color(id) {
    if (special[id]) return special[id];
    let h = 0;
    for (const c of id) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
    return colors[Math.abs(h) % colors.length];
  }
  const place = (s) => ATLAS_META.regions[s] || s || "";
  function nearest(e, year) {
    if (AtlasChronology.covered(e, year)) return year;
    const choices =
      e.source === "clio"
        ? e.boundaries.flatMap((b) => [b.from, b.to])
        : e.slices.flatMap((p) => [p.start, p.end]);
    return choices.reduce(
      (best, c) =>
        Math.abs(AtlasChronology.ordinal(c) - AtlasChronology.ordinal(year)) <
        Math.abs(AtlasChronology.ordinal(best) - AtlasChronology.ordinal(year))
          ? c
          : best,
      choices[0],
    );
  }
  return { esc, byId, year, span, link, color, place, nearest };
})();
