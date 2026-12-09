function createTimeDeck(setYear, current) {
  const $ = (s) => document.querySelector(s),
    c = AtlasChronology;
  const [min, max] = ATLAS_META.limits;
  const stops = [
    [min, 0],
    [-3500, 0.12],
    [-1500, 0.24],
    [1, 0.38],
    [600, 0.49],
    [1200, 0.64],
    [1600, 0.76],
    [1900, 0.88],
    [max, 1],
  ];
  function interpolate(value, reverse) {
    const points = stops.map(([y, x]) => (reverse ? [x, c.ordinal(y)] : [c.ordinal(y), x]));
    const i = points.findIndex((p) => value <= p[0]);
    if (i < 0) return points.at(-1)[1];
    if (!i) return points[0][1];
    const [a, b] = points[i - 1],
      [d, e] = points[i];
    return b + ((value - a) * (e - b)) / (d - a);
  }
  const slider = $("#timeline"),
    form = $("#year-form"),
    field = $("#exact-year"),
    error = $("#year-error"),
    play = $("#play");
  slider.max = 1000000;
  field.min = min;
  field.max = max;
  const ticks = [
    [min, 0],
    [-3500, 0],
    [-1500, 1],
    [1, 0],
    [600, 1],
    [1200, 0],
    [1600, 0],
    [1900, 1],
    [max, 0],
  ];
  $("#ticks").innerHTML = ticks
    .map(
      ([y, minor], i) =>
        '<span class="' +
        (minor ? "minor " : "") +
        (i === 1 || i === 6 ? "compact-hide" : "") +
        '" style="left:' +
        100 * interpolate(c.ordinal(y), false) +
        '%">' +
        AtlasUI.year(y) +
        "</span>",
    )
    .join("");
  const events = [
    [min, "最早收录分期"],
    [-3500, "早期城市"],
    [-221, "秦统一"],
    [1, "公元元年"],
    [618, "唐朝建立"],
    [960, "北宋建立"],
    [1000, "千年之交"],
    [1127, "宋室南迁"],
    [1206, "蒙古帝国建立"],
    [1492, "哥伦布抵达美洲"],
    [1912, "中华民国成立"],
    [1949, "中华人民共和国成立"],
    [2024, "疆界原图末年"],
    [2025, "沿用 " + c.referenceYear(2025) + " 年图"],
    [max, c.referenceYear(max) === max ? "时间轴末年" : "沿用 " + c.referenceYear(max) + " 年图"],
  ];
  const event = $("#event-year");
  event.innerHTML =
    '<option value="">跳至节点…</option>' +
    events
      .map(([y, name]) => '<option value="' + y + '">' + AtlasUI.year(y) + " · " + name + "</option>")
      .join("");
  let timer = 0,
    frame = 0;
  function stop() {
    clearInterval(timer);
    timer = 0;
    play.textContent = "▶";
    play.setAttribute("aria-label", "播放年代");
    play.setAttribute("aria-pressed", "false");
  }
  function move(n) {
    stop();
    setYear(c.yearAt(Math.max(c.ordinal(min), Math.min(c.ordinal(max), c.ordinal(current()) + n))));
  }
  $("#step-next").onclick = () => move(1);
  $("#step-back").onclick = () => move(-1);
  slider.oninput = () => {
    stop();
    cancelAnimationFrame(frame);
    const y = c.yearAt(Math.round(interpolate(Number(slider.value) / 1e6, true)));
    frame = requestAnimationFrame(() => setYear(y));
  };
  slider.onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 100, PageDown: -100 }[
      e.key
    ];
    if (d) {
      e.preventDefault();
      e.stopPropagation();
      move(d);
    }
  };
  event.onchange = () => {
    if (event.value) {
      stop();
      setYear(Number(event.value));
      event.value = "";
    }
  };
  play.onclick = () => {
    if (timer) {
      stop();
      return;
    }
    play.textContent = "Ⅱ";
    play.setAttribute("aria-label", "暂停播放");
    play.setAttribute("aria-pressed", "true");
    timer = setInterval(() => {
      const y = current();
      if (y >= max) {
        stop();
        return;
      }
      setYear(c.yearAt(Math.min(c.ordinal(max), c.ordinal(y) + 10)));
    }, 1100);
  };
  function hide() {
    form.hidden = true;
    error.textContent = "";
    $("#edit-year").focus();
  }
  $("#edit-year").onclick = () => {
    stop();
    form.hidden = !form.hidden;
    if (!form.hidden) {
      field.value = current();
      field.focus();
      field.select();
    }
  };
  $("#cancel-year").onclick = hide;
  field.onkeydown = (e) => {
    if (e.key === "Escape") hide();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const y = Number(field.value);
    if (!Number.isInteger(y) || !y || y < min || y > max) {
      error.textContent = "请输入范围内的整数，公元前 1 年之后是公元 1 年。";
      return;
    }
    setYear(y);
    hide();
  };
  document.addEventListener("keydown", (e) => {
    if (
      $("#atlas-view").hidden ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest("input,select,textarea,button,summary,#map")
    )
      return;
    const d = { ArrowRight: 1, ArrowLeft: -1, PageUp: 100, PageDown: -100 }[e.key];
    if (d) {
      e.preventDefault();
      move(d);
    }
  });
  return {
    stop,
    render(y) {
      $("#era-sign").textContent = y < 0 ? "公元前" : "公元";
      $("#year-value").textContent = Math.abs(y);
      const ref = c.referenceYear(y);
      const badge = $("#reference-year");
      badge.hidden = ref === y;
      badge.textContent = ref === y ? "" : "沿用 " + ref + " 年地图";
      const p = interpolate(c.ordinal(y), false);
      slider.value = Math.round(p * 1e6);
      slider.style.setProperty("--progress", 100 * p + "%");
      slider.setAttribute("aria-valuetext", AtlasUI.year(y) + " 年");
      $("#step-back").disabled = y <= min;
      $("#step-next").disabled = y >= max;
    },
  };
}
