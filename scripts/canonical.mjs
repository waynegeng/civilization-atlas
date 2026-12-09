const W = (title) => `https://zh.wikipedia.org/wiki/${encodeURIComponent(title)}`;

// Dates are inclusive. A source record can span a change of name or regime.
// Keep the original Seshat ID on each displayed phase so it remains traceable.
export const DISPLAY_PHASES = {
  "Brandenburg-Prussia": [
    { end: 1700, label: "勃兰登堡－普鲁士" },
    { start: 1701, label: "普鲁士王国" },
  ],
  "Early Mongols": [{ end: 1205 }],
  "Qin Empire": [
    {
      end: -222,
      label: "秦国",
      wiki: W("秦国"),
      summary: "战国时期以关中为中心的诸侯国，前 221 年完成统一。",
    },
    { start: -221, label: "秦朝" },
  ],
  "Western Han Empire": [{ label: "西汉", wiki: W("西汉") }],
  "Eastern Han Empire": [{ label: "东汉", wiki: W("东汉") }],
  // https://www.metmuseum.org/toah/hd/chem/hd_chem.htm
  "Tang Dynasty I": [
    { end: 617, label: "李渊起兵", wiki: W("晋阳起兵"), summary: "李渊自晋阳起兵，于次年建立唐朝。" },
    { start: 618, end: 689, label: "唐朝" },
    {
      start: 690,
      end: 704,
      label: "武周",
      wiki: W("武周"),
      summary: "武则天称帝，改国号为周。705 年唐朝复号。",
    },
    { start: 705, label: "唐朝" },
  ],
  // https://www.dpm.org.cn/lemmas/241721.html
  "Khitan I": [
    {
      end: 915,
      label: "契丹部族联盟",
      wiki: W("耶律阿保机"),
      summary: "耶律阿保机统领契丹诸部，916 年称帝建国。",
    },
    { start: 916, label: "辽朝" },
  ],
  // https://www.dpm.org.cn/building/talk/251780.html
  Xixia: [
    {
      end: 1037,
      label: "党项政权",
      wiki: W("李元昊"),
      summary: "李元昊继位统领党项，1038 年称帝建国。",
    },
    { start: 1038, label: "西夏" },
  ],
  "Northern Song": [{ label: "北宋", wiki: W("北宋") }],
  "Southern Song": [{ label: "南宋", wiki: W("南宋") }],
  "Swiss Confederation - early modern period": [{ label: "旧瑞士邦联" }],
  "Swiss Confederation - Napoleonic period": [
    {
      label: "瑞士（邦联改组时期）",
      wiki: W("瑞士历史"),
      summary: "法国革命以后，瑞士先后经历共和国与邦联体制，直至近代联邦国家成立。",
    },
  ],
  "Swiss Confederation - modern period": [
    { label: "瑞士联邦", wiki: W("瑞士"), summary: "瑞士近代联邦国家时期。" },
  ],
  "Republic of Korea": [
    { label: "大韩民国", wiki: W("大韩民国"), summary: "1948 年成立于朝鲜半岛南部。" },
  ],
};
