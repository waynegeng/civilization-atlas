(() => {
  const { byId, esc, span, year, link, place, color, nearest } = AtlasUI;
  const $ = (s) => document.querySelector(s),
    hash = new URLSearchParams(location.hash.slice(1));
  const rawYear = Number(hash.get("year")),
    [min, max] = ATLAS_META.limits;
  let current =
    Number.isInteger(rawYear) && rawYear && rawYear >= min && rawYear <= max ? rawYear : 1000;
  let selected = hash.has("entry") && byId.has(hash.get("entry")) ? hash.get("entry") : "song";
  let view = "atlas",
    active = [],
    overlaps = [],
    selectedRegion = "",
    revision = 0,
    ready = false;
  const clio = "https://github.com/Seshat-Global-History-Databank/cliopatria/tree/v0.2.2";
  const map = createAtlasMap(
    (ids, openEvidence) => {
      overlaps = ids.length > 1 ? ids : [];
      select(ids[0], false, true);
      if (openEvidence) {
        const details = $("#dossier .evidence-box details");
        if (details) {
          details.open = true;
          details.scrollIntoView({ block: "nearest" });
        }
      }
    },
    (region) => {
      selectedRegion = region;
      overlaps = [];
      renderDossier();
    },
  );
  const time = createTimeDeck(
    (y) => changeYear(y),
    () => current,
  );
  const library = createLibrary((id, y) => openEntry(id, y));
  function syncHash() {
    const state = new URLSearchParams({ year: String(current), view });
    if (selected) state.set("entry", selected);
    history.replaceState(null, "", "#" + state.toString());
  }
  function changeView(next, focus = false) {
    if (!["atlas", "catalog", "sources"].includes(next)) next = "atlas";
    if (next !== "atlas") time.stop();
    view = next;
    for (const v of ["atlas", "catalog", "sources"]) $("#" + v + "-view").hidden = v !== view;
    for (const b of document.querySelectorAll(".topnav button")) {
      if (b.dataset.view === view) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    }
    syncHash();
    if (view === "atlas") {
      map.refresh();
      requestAnimationFrame(() => {
        map.refresh();
        if (ready) map.render(active, selected);
      });
    }
    if (view === "catalog") {
      library.refresh(current);
      if (focus) library.focus();
    }
    window.scrollTo(0, 0);
  }
  function select(id, focus, keepHits = false) {
    selectedRegion = "";
    if (!active.some((i) => i.id === id)) return;
    selected = id;
    if (!keepHits) overlaps = [];
    map.render(active, selected);
    if (focus) map.focus(id);
    renderDossier();
    syncHash();
  }
  async function openEntry(id, y) {
    const entity = byId.get(id);
    if (!entity) return;
    const desired = y ?? nearest(entity, current);
    changeView("atlas");
    selected = id;
    overlaps = [];
    if (await changeYear(desired, id)) {
      map.focus(id);
      renderDossier();
    }
  }
  async function changeYear(y, preferred = selected) {
    selectedRegion = "";
    if (!Number.isInteger(y) || !y || y < min || y > max) return false;
    const version = ++revision;
    current = y;
    ready = false;
    overlaps = [];
    time.render(y);
    const entities = HISTORY_REGIONS.filter((e) => AtlasChronology.covered(e, y));
    const ids = entities.flatMap((e) =>
      AtlasChronology.boundariesAt(e, y)
        .filter((b) => !b.geom)
        .map((b) => b.g),
    );
    const status = $("#map-status");
    status.hidden = true;
    const timeout = setTimeout(() => {
      if (version === revision) {
        status.hidden = false;
        status.textContent = "正在读取本地疆界…";
      }
    }, 200);
    try {
      await AtlasGeometry.ensure(ids);
      if (version !== revision) return false;
      active = entities.map((e) => AtlasChronology.atYear(e, y));
      selected = active.some((i) => i.id === preferred) ? preferred : "";
      const previous = byId.get(preferred);
      if (!selected && previous?.source === "clio" && previous.wd) {
        selected =
          active.find((i) => i.entity.en === previous.en && i.entity.wd === previous.wd)?.id || "";
      }
      map.render(active, selected);
      if (!selected) {
        selected =
          map.visible()[0]?.id ||
          active.find((i) => i.entity.source === "seshat")?.id ||
          active[0]?.id ||
          "";
        map.render(active, selected);
      }
      ready = true;
      status.hidden = true;
      renderDossier();
      syncHash();
      if (view === "catalog") library.refresh(y);
      return true;
    } catch (error) {
      if (version !== revision) return false;
      // Show the year, dates and catalog even when the offline folder is incomplete.
      active = entities.map((e) => AtlasChronology.atYear(e, y));
      selected = active.find((i) => i.id === preferred)?.id || active[0]?.id || "";
      map.render(active, selected);
      renderDossier();
      syncHash();
      status.hidden = false;
      status.innerHTML = '本地疆界文件读取失败。 <button id="retry-map">重新读取</button>';
      $("#retry-map").onclick = () => changeYear(current);
      console.error(error);
      return false;
    } finally {
      clearTimeout(timeout);
    }
  }
  function evidence(i) {
    const records = i.periods,
      bounds = i.boundaries;
    const recs = records
      .map((p) => {
        const url = "https://seshat-db.com/core/polity/" + p.seshatId;
        const orig =
          p.sourceStart === 0 || p.sourceEnd === 0
            ? String(p.sourceStart) + " 至 " + String(p.sourceEnd) + "（上游原值）"
            : span(p.sourceStart, p.sourceEnd);
        const extra = p.ngaZh ? "采样区 " + esc(p.ngaZh) : "未提供采样区坐标";
        return (
          '<div class="e-row"><strong>' +
          link(url, "政权资料第 " + p.seshatId + " 号") +
          "</strong> · " +
          esc(p.label) +
          "<br>原始时段 " +
          esc(orig) +
          "<br>" +
          extra +
          rawSource("p-" + p.seshatId, [p.name, p.slug, p.nga]) +
          "</div>"
        );
      })
      .join("");
    const rows = bounds
      .map(
        (b) =>
          '<div class="e-row"><strong>' +
          esc(b.label) +
          "</strong> · 原表第 " +
          b.row +
          " 行<br>原图适用 " +
          span(b.sourceFrom, b.sourceTo) +
          (b.record ? "<br>对应政权资料第 " + esc(b.record) + " 号" : "<br>独立疆界记录") +
          (b.memberLabel ? "<br>原图所列隶属 " + esc(b.memberLabel) : "") +
          (b.wd
            ? " · " + link("https://www.wikidata.org/wiki/" + encodeURIComponent(b.wd), "维基数据")
            : "") +
          (b.correction
            ? "<p>" + esc(b.correction.text) + " " + link(b.correction.url, "校订底图") + "</p>"
            : "") +
          rawSource("b-" + b.row, [b.name, b.sid, b.wd, b.memberOf]) +
          "</div>",
      )
      .join("");
    const evidenceTitle = bounds.length
      ? "有疆界记录"
      : i.points.length
        ? "仅有采样区位置"
        : "仅有文字与年代";
    const brief = bounds.length
      ? (bounds[0].correction ? "岛屿轮廓已校订 · " : "疆界原图 · ") +
        span(bounds[0].sourceFrom, bounds[0].sourceTo)
      : i.points.length
        ? "图上圆点标出全球历史数据库的采样位置。"
        : "这一年没有可定位的地图资料。";
    return (
      '<section class="rail-section"><h2>地图依据</h2><div class="evidence-box"><strong>' +
      evidenceTitle +
      "</strong><p>" +
      esc(brief) +
      "</p>" +
      (i.selectedYear !== i.referenceYear
        ? '<p class="reference-note">' +
          i.selectedYear +
          " 年沿用 " +
          i.referenceYear +
          " 年的条目与地图。</p>"
        : "") +
      "<details><summary>展开来源（" +
      (records.length + bounds.length) +
      " 条原始记录）</summary>" +
      recs +
      rows +
      (bounds.length ? link(clio, "历史疆界数据库原表（0.2.2 版）") : "") +
      (i.capital
        ? '<div class="e-row">都城 ' +
          esc(i.capital.name) +
          " · 以今" +
          esc(i.capital.modern) +
          "城区近似定位。" +
          link(i.capital.url, "现代地名") +
          "</div>"
        : "") +
      "</details></div></section>"
    );
  }
  function rawSource(key, values) {
    return (
      '<details class="original-source" data-record="' +
      esc(key) +
      '"><summary>原文与编号</summary><p>' +
      values
        .filter(Boolean)
        .map((v) => "<bdi>" + esc(v) + "</bdi>")
        .join(" · ") +
      "</p></details>"
    );
  }
  function renderDossier() {
    if (selectedRegion) {
      const name = place(selectedRegion),
        area = $("#dossier"),
        button = $("#mobile-folio");
      const members = active
        .filter((i) => i.entity.source === "seshat" && i.sphere === selectedRegion)
        .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
      button.hidden = false;
      button.textContent = "地区 · " + name + " ↓";
      area.dataset.id = "";
      area.innerHTML =
        '<div class="rail-overline">地区图录</div><h1>' +
        esc(name) +
        '</h1><div class="period-line"><strong>' +
        year(current) +
        " 年</strong><span>" +
        members.length +
        ' 个同年条目</span></div><div class="peer-list">' +
        members
          .map(
            (i) =>
              '<button class="peer" data-region-member="' +
              esc(i.id) +
              '"><i style="--swatch:' +
              color(i.id) +
              '"></i><span>' +
              esc(i.name) +
              "</span><small>" +
              (i.boundaries.length ? "疆界" : i.points.length ? "采样区" : "年代") +
              '</small><b class="arrow">↗</b></button>',
          )
          .join("") +
        "</div>";
      return;
    }
    const area = $("#dossier"),
      i = active.find((x) => x.id === selected);
    const mobileFolio = $("#mobile-folio");
    mobileFolio.hidden = !i;
    if (i) mobileFolio.textContent = "档案 · " + i.name + " ↓";
    const wasOpen =
      area.dataset.id === selected && !!area.querySelector(".evidence-box > details[open]");
    const openedRecords = wasOpen
      ? new Set(
          Array.from(area.querySelectorAll(".original-source[open]"), (node) => node.dataset.record),
        )
      : null;
    area.dataset.id = selected;
    if (!i) {
      area.innerHTML =
        '<div class="rail-overline">条目档案</div><h1>暂无记录</h1><p>当前年份没有可展示的条目。</p>';
      return;
    }
    const p = i.periods[0],
      b = i.boundaries[0],
      e = i.entity,
      note = p?.note || e.note;
    const start = p?.start ?? b?.from,
      end = p?.end ?? b?.to;
    const chooser =
      overlaps.length > 1
        ? '<section class="map-chooser"><h2>此处叠有 ' +
          overlaps.length +
          " 条记录</h2>" +
          overlaps
            .map(
              (id) =>
                '<button data-pick="' +
                esc(id) +
                '">' +
                esc(active.find((v) => v.id === id)?.name) +
                "</button>",
            )
            .join("") +
          "</section>"
        : "";
    let peers = map.visible().filter((a) => a.id !== i.id);
    if (i.id === "song") {
      const ids = ["liao", "dali", "goryeo", "heian"];
      peers = [...peers].sort(
        (a, b) =>
          (ids.includes(a.id) ? ids.indexOf(a.id) : 100) -
          (ids.includes(b.id) ? ids.indexOf(b.id) : 100),
      );
    }
    const nearby = peers
      .slice(0, 4)
      .map(
        (a) =>
          '<button class="peer" data-peer="' +
          esc(a.id) +
          '"><i style="--swatch:' +
          color(a.id) +
          '"></i><span>' +
          esc(a.name) +
          "</span><small>" +
          (a.boundaries.length ? "疆界" : a.points.length ? "采样区" : "年代") +
          '</small><b class="arrow">↗</b></button>',
      )
      .join("");
    const summary = note?.text || i.summary || "";
    const notesLink = note ? link(note.url, note.credit) : "";
    const where = [place(i.sphere), place(p?.region)].filter(Boolean).join(" / ");
    const relations = [
      ["前身", p?.preceding],
      ["后继", p?.succeeding],
    ]
      .filter(([, l]) => l?.length)
      .map(([k, l]) => "<p>" + k + " · " + esc(l.join("、")) + "</p>")
      .join("");
    area.innerHTML =
      chooser +
      '<div class="rail-overline">条目档案</div>' +
      '<div class="file-path">' +
      esc(where || "历史疆界数据库 / 独立疆界") +
      '</div><h1 class="' +
      (i.name.length >= 7 ? "long-name" : "") +
      '">' +
      esc(i.name) +
      '</h1><div class="period-line"><strong>' +
      span(start, end) +
      "</strong><span>" +
      (p || note ? "展示分期" : "本图覆盖") +
      "</span></div>" +
      (summary ? '<p class="summary">' + esc(summary) + "</p>" : "") +
      (notesLink ? '<div class="source-cite">' + notesLink + "</div>" : "") +
      evidence(i) +
      (relations
        ? '<details class="relations"><summary>前身与后继记录</summary>' + relations + "</details>"
        : "") +
      (nearby
        ? '<section class="rail-section"><h2>同年 · 当前视野</h2><div class="peer-list">' +
          nearby +
          "</div></section>"
        : "") +
      '<div class="dossier-footer"><button class="text-btn" data-catalog>查阅图录</button>' +
      (i.wiki ? link(i.wiki, "延伸阅读") : "") +
      '<button class="text-btn back-map" data-back-map>返回地图 ↑</button></div>';
    if (wasOpen) {
      area.querySelector(".evidence-box > details").open = true;
      for (const node of area.querySelectorAll(".original-source"))
        node.open = openedRecords.has(node.dataset.record);
    }
  }
  $("#dossier").onclick = (e) => {
    const member = e.target.closest("[data-region-member]");
    if (member) {
      select(member.dataset.regionMember, true);
      return;
    }
    const peer = e.target.closest("[data-peer]"),
      pick = e.target.closest("[data-pick]");
    if (peer) select(peer.dataset.peer, false);
    if (pick) select(pick.dataset.pick, false, true);
    if (e.target.closest("[data-catalog]")) changeView("catalog", true);
    if (e.target.closest("[data-back-map]")) $(".map-frame").scrollIntoView({ block: "start" });
  };
  $("#mobile-folio").onclick = () => $("#dossier").scrollIntoView({ block: "start" });
  map.onMove(() => {
    if (ready && view === "atlas") renderDossier();
  });
  for (const b of document.querySelectorAll(".topnav button"))
    b.onclick = () => changeView(b.dataset.view);
  $("#search-open").onclick = () => changeView("catalog", true);
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.target.closest("input:not([type=range]),textarea,[contenteditable=true]")
    ) {
      e.preventDefault();
      changeView("catalog", true);
    }
    if (e.key === "Escape" && view !== "atlas") {
      changeView("atlas");
      $("#search-open").focus();
    }
  });
  const initialView = hash.get("view") || "atlas";
  changeView(initialView);
  changeYear(current, selected).then((ok) => {
    if (ok && hash.has("entry") && hash.get("entry") !== "song" && view === "atlas")
      map.focus(selected);
  });
})();
