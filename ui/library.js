function createLibrary(onSelect) {
  const { byId, esc, year, span, link, place, color } = AtlasUI;
  const $ = (s) => document.querySelector(s);
  const query = $("#catalog-query"),
    scope = $("#catalog-scope"),
    source = $("#catalog-source");
  const all = [...byId.values()],
    index = new Map(
      all.map((e) => [
        e.id,
        [
          e.name,
          e.en,
          e.alias,
          e.id,
          e.sphere,
          e.region,
          place(e.region),
          place(e.sphere),
          ...e.slices.flatMap((s) => [s.label, s.name, s.slug, String(s.seshatId)]),
          ...new Set(e.boundaries.map((b) => b.name)),
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase(),
      ]),
    );
  let limit = 50,
    current = 1000,
    items = [];
  function search() {
    $("#catalog-note").hidden = true;
    const q = query.value.trim().toLocaleLowerCase(),
      numeric = /^#?\d+$/.test(q);
    items = all.filter(
      (e) =>
        (!source.value || source.value === e.source) &&
        (scope.value !== "year" || AtlasChronology.covered(e, current)) &&
        (!q ||
          (numeric
            ? e.slices.some((s) => String(s.seshatId) === q.replace("#", ""))
            : index.get(e.id).includes(q))),
    );
    const rank = (e) =>
      [e.name, e.en, e.alias, ...e.slices.map((s) => s.label)].some((n) => n?.toLocaleLowerCase() === q)
        ? 0
        : 1;
    if (q)
      items.sort(
        (a, b) =>
          rank(a) - rank(b) || (a.source === "clio") - (b.source === "clio") || a.start - b.start,
      );
    else items.sort((a, b) => a.start - b.start || a.name.localeCompare(b.name));
    render();
  }
  function matchSlice(e) {
    const q = query.value.trim().toLowerCase().replace(/^#/, "");
    return (
      q &&
      e.slices.find((s) =>
        [s.label, s.name, s.slug, String(s.seshatId)].some((v) => v?.toLowerCase() === q),
      )
    );
  }
  function render() {
    $("#catalog-caption").textContent =
      (scope.value === "year" ? year(current) + " 年 · " : "") +
      "共 " +
      items.length.toLocaleString() +
      " 条，已显示 " +
      Math.min(items.length, limit).toLocaleString() +
      " 条 · 年份为资料首末";
    $("#catalog-rows").innerHTML =
      items
        .slice(0, limit)
        .map((e) => {
          const s = matchSlice(e),
            a = s?.start ?? e.start,
            b = s?.end ?? e.end;
          const title = s?.label || e.name,
            sub = s?.name || e.en;
          return (
            '<button class="index-row" data-open="' +
            esc(e.id) +
            '"><i style="--swatch:' +
            color(e.id) +
            '"></i><span class="row-name"><strong>' +
            esc(title) +
            "</strong><small>" +
            esc(sub === title && e.alias ? e.alias : sub) +
            '</small></span><span class="row-origin">' +
            (e.source === "clio" ? "独立疆界记录" : esc(place(e.sphere))) +
            '</span><span class="row-date">' +
            span(a, b) +
            '</span><b class="arrow">↗</b></button>'
          );
        })
        .join("") || '<p class="empty">没有找到对应条目。可以尝试原始英文名称，或切换到所有年代。</p>';
    $("#catalog-more").hidden = limit >= items.length;
  }
  $("#catalog-rows").onclick = (e) => {
    const id = e.target.closest("[data-open]")?.dataset.open;
    if (!id) return;
    const item = byId.get(id),
      s = matchSlice(item);
    if (item.catalogOnly) {
      const p = item.slices[0],
        n = p.note,
        box = $("#catalog-note");
      box.hidden = false;
      box.innerHTML =
        "<h2>" +
        esc(item.name) +
        " · 年代待核</h2><p>" +
        esc(n.text) +
        "</p>" +
        link("https://seshat-db.com/core/polity/" + p.seshatId, "Seshat #" + p.seshatId) +
        link(n.url, n.credit) +
        ' <button class="text-btn" id="related-record">查看 #' +
        n.related +
        "</button>";
      $("#related-record").onclick = () => {
        query.value = n.related;
        search();
      };
      box.scrollIntoView({ block: "nearest" });
      return;
    }
    onSelect(id, s ? Math.max(s.start, Math.min(current, s.end)) : undefined);
  };
  for (const el of [query, scope, source])
    el.addEventListener(el === query ? "input" : "change", () => {
      limit = 50;
      search();
    });
  $("#catalog-more").onclick = () => {
    limit += 50;
    render();
  };
  const n = ATLAS_META.counts;
  const sourceCard = (name, by, body, links) =>
    '<article class="source-card"><h2>' +
    name +
    '</h2><div class="source-by">' +
    by +
    "</div><p>" +
    body +
    "</p>" +
    links +
    "</article>";
  $("#sources-content").innerHTML =
    '<div class="eyebrow" lang="en">Sources &amp; method</div><h1 id="sources-heading">资料与校勘</h1><p class="page-deck">本版核对日期为 ' +
    ATLAS_META.edition +
    '。每个条目都能追到具体记录，边界可按原表行号复核。</p><div class="source-grid">' +
    sourceCard(
      "Seshat",
      "政权与文化分期 · CC BY-SA 4.0",
      "逐页核对 " +
        n.records +
        " 条记录。中文展示保留原名、原始时段和采样区。" +
        n.noNGA +
        " 条没有采样区坐标。",
      link("https://seshat-db.com/api/core/polities/", "原始 API") +
        link("https://seshat-db.com/terms/current/", "数据许可"),
    ) +
    sourceCard(
      "Cliopatria",
      "参考疆界 · v0.2.2 · CC BY 4.0",
      "核对 " +
        n.validRows.toLocaleString() +
        " 行政权疆界。" +
        n.linked.toLocaleString() +
        " 行可按 Seshat ID 和时段关联。其余可用疆界以独立条目陈列。",
      link(
        "https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/v0.2.2",
        "固定版本",
      ) + link("https://doi.org/10.1038/s41597-025-04516-9", "数据论文"),
    ) +
    sourceCard(
      "Natural Earth",
      "现代地形参照 · v5.1.2 · 公有领域",
      "陆地、主要河流和湖泊取自 1∶1.1 亿底图。海岸线与水系提供现代地理参照，古河道、古海岸线可能不同。",
      link("https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson", "地图图层") +
        link("https://www.naturalearthdata.com/about/terms-of-use/", "使用条款"),
    ) +
    sourceCard(
      "Wikidata",
      "中文检索名 · CC0",
      "按上游 QID 核对 " +
        n.labels.toLocaleString() +
        " 个中文标签。原图名称与 Wikidata 英文标签相符时可采用中文标题。其他译名仅供检索。",
      link("https://www.wikidata.org/wiki/Wikidata:Licensing", "数据许可"),
    ) +
    "</div>" +
    '<section class="audit-links"><h2>校勘记录</h2><p>例如，古印度十六大国、哈斯蒙尼时期的犹太与柬埔寨青铜时代均已订正。上游时段和史料纪年有出入的条目，在档案中并列列出。</p><ul><li>只有稳定编号和重合时段同时成立，疆界才能挂到 Seshat 条目。</li><li>数据库中的采样区只表示调查位置。空白地区可能缺少资料。</li><li>疆界出自不等间隔的历史地图采样。覆盖同一段年份的图形可能完全相同。</li></ul><a href="docs/data-audit.md" target="_blank" rel="noopener">完整核查报告 ↗</a><a href="data/audit.json" download>下载逐项审计 JSON ↓</a><a href="data/snapshot-sha256.json" download>快照校验值 ↓</a></section>';
  const cases = document.createElement("section");
  cases.className = "case-links";
  cases.innerHTML = "<h2>打开校勘条目</h2>";
  for (const [id, y, title] of [
    [110, -100, "哈斯蒙尼时期的犹太"],
    [384, -450, "古印度十六大国"],
    [601, 1922, "苏联成立年份"],
    [235, 1300, "马六甲同名记录"],
  ]) {
    const entry = all.find((e) => e.slices.some((s) => s.seshatId === id));
    if (!entry) continue;
    const button = document.createElement("button");
    button.className = "plain";
    button.textContent = title + " ↗";
    button.onclick = () => {
      if (!entry.catalogOnly) {
        onSelect(entry.id, y);
        return;
      }
      document.querySelector('[data-view="catalog"]').click();
      query.value = String(id);
      scope.value = "all";
      source.value = "";
      search();
      $("#catalog-rows button")?.click();
    };
    cases.append(button);
  }
  $("#sources-content").append(cases);
  return {
    refresh: (y) => {
      current = y;
      search();
    },
    focus: () => query.focus(),
  };
}
