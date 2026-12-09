const TIMELINE_ERAS = [
  { id: "ancient", label: "文明曙光", color: "#b87957", start: -3500, end: -1200 },
  { id: "classical", label: "古典时代", color: "#7c8b6b", start: -1200, end: 500 },
  { id: "medieval", label: "中世纪", color: "#5f6f8e", start: 500, end: 1500 },
  { id: "early-modern", label: "近代早期", color: "#a4845d", start: 1500, end: 1800 },
  { id: "modern", label: "现代", color: "#71808b", start: 1800, end: 2025 }
];

const TIMELINE_EVENTS = [
  { year: -3500, title: "两河流域出现城市与文字" },
  { year: -3100, title: "古埃及统一" },
  { year: -1200, title: "青铜时代晚期崩溃" },
  { year: -221, title: "秦统一中国" },
  { year: -27, title: "罗马帝国建立" },
  { year: 476, title: "西罗马帝国灭亡" },
  { year: 622, title: "伊斯兰历纪元" },
  { year: 800, title: "查理曼加冕称帝" },
  { year: 1206, title: "蒙古帝国建立" },
  { year: 1453, title: "君士坦丁堡陷落" },
  { year: 1492, title: "哥伦布抵达美洲" },
  { year: 1789, title: "法国大革命" },
  { year: 1945, title: "联合国成立" }
];

const ERA_NOTES = [
  {
    start: -3500,
    end: -1200,
    title: "文明曙光",
    text: "城市、文字与早期国家在两河流域、尼罗河、印度河和黄河流域相继出现，人类开始进入复杂社会。",
    tags: ["美索不达米亚", "古埃及", "印度河文明", "早期中国", "米诺斯"]
  },
  {
    start: -1200,
    end: -500,
    title: "青铜时代崩溃与轴心时代",
    text: "东地中海旧秩序瓦解，新的区域大国兴起；哲学与宗教传统在欧亚各地逐步成形。",
    tags: ["青铜时代崩溃", "周朝", "亚述", "腓尼基", "古希腊城邦"]
  },
  {
    start: -500,
    end: 1,
    title: "古典帝国时代",
    text: "波斯、希腊、罗马、秦汉与孔雀王朝等大帝国并立，欧亚大陆形成密集的政治与贸易网络。",
    tags: ["波斯帝国", "古希腊", "罗马共和国", "战国与秦汉", "孔雀王朝"]
  },
  {
    start: 1,
    end: 500,
    title: "古典晚期与宗教兴起",
    text: "罗马与汉朝进入转型期，基督教和佛教进一步传播，欧亚贸易与宗教网络相互交织。",
    tags: ["罗马帝国", "汉朝", "基督教兴起", "贵霜", "笈多王朝"]
  },
  {
    start: 500,
    end: 800,
    title: "中世纪早期",
    text: "拜占庭延续地中海传统，伊斯兰文明快速扩张，隋唐重新统一中国，欧洲进入封建重组。",
    tags: ["拜占庭", "隋唐", "伊斯兰扩张", "法兰克王国"]
  },
  {
    start: 800,
    end: 1200,
    title: "中世纪盛期",
    text: "伊斯兰黄金时代、唐宋变革与维京扩张并行；十字军东征重塑地中海与黎凡特政治格局。",
    tags: ["五代十国", "十字军东征", "伊斯兰黄金时代", "维京时代", "宋辽金"]
  },
  {
    start: 1200,
    end: 1500,
    title: "蒙古与世界重组",
    text: "蒙古帝国连接欧亚大陆，黑死病与奥斯曼崛起重塑旧世界，文艺复兴在意大利逐步展开。",
    tags: ["蒙古帝国", "黑死病", "奥斯曼崛起", "文艺复兴", "明初"]
  },
  {
    start: 1500,
    end: 1800,
    title: "大航海时代",
    text: "跨洋航线连接全球，欧洲海外帝国扩张，宗教改革与科学革命推动近代世界的形成。",
    tags: ["大航海时代", "宗教改革", "科学革命", "明清", "莫卧儿"]
  },
  {
    start: 1800,
    end: 1914,
    title: "工业革命与帝国时代",
    text: "工业化、民族国家和全球殖民体系加速形成，传统帝国在改革与革命中经历深刻转型。",
    tags: ["工业革命", "法国大革命", "民族主义", "殖民体系"]
  },
  {
    start: 1914,
    end: 2025,
    title: "现代世界",
    text: "两次世界大战、冷战与去殖民化重新划分世界秩序，全球化与技术革命塑造当代文明。",
    tags: ["世界大战", "冷战", "去殖民化", "全球化"]
  }
];

const SPHERE_META = {
  "east-asia": {
    id: "east-asia",
    name: "东亚文明圈 · 汉字文化圈",
    en: "East Asian cultural sphere",
    color: "#8f6f4f",
    wiki: "https://zh.wikipedia.org/wiki/汉字文化圈",
    summary: "以汉字、儒学、律令制度和稻作文化为共同底色的东亚文明网络。"
  },
  "south-asia": {
    id: "south-asia",
    name: "南亚文明圈",
    en: "South Asian civilization",
    color: "#7c8b6b",
    wiki: "https://zh.wikipedia.org/wiki/印度次大陆",
    summary: "印度河与恒河流域孕育的宗教、语言、数学和哲学传统。"
  },
  "southeast-asia": {
    id: "southeast-asia",
    name: "东南亚文明圈",
    en: "Southeast Asian civilization",
    color: "#5f8b83",
    wiki: "https://zh.wikipedia.org/wiki/东南亚",
    summary: "位于印度与中国之间的海上与陆上文明交汇区，融合印度教、佛教和伊斯兰传统。"
  },
  "west-asia": {
    id: "west-asia",
    name: "中东与北非文明圈",
    en: "Middle East and North Africa",
    color: "#b87957",
    wiki: "https://zh.wikipedia.org/wiki/中东",
    summary: "从两河流域、古埃及到波斯与阿拉伯帝国，是人类最早的城邦、文字与一神信仰发源地。"
  },
  "europe": {
    id: "europe",
    name: "欧洲文明圈",
    en: "European civilization",
    color: "#6f7d9e",
    wiki: "https://zh.wikipedia.org/wiki/欧洲",
    summary: "承袭希腊罗马与基督教传统，历经封建、文艺复兴、启蒙与工业革命。"
  },
  "africa": {
    id: "africa",
    name: "撒哈拉以南非洲文明圈",
    en: "Sub-Saharan Africa",
    color: "#a4845d",
    wiki: "https://zh.wikipedia.org/wiki/非洲",
    summary: "西非草原帝国、东非贸易城邦与南部非洲石城共同构成多样而悠久的非洲文明。"
  },
  "steppe": {
    id: "steppe",
    name: "欧亚草原游牧世界",
    en: "Eurasian steppe world",
    color: "#91706f",
    wiki: "https://zh.wikipedia.org/wiki/欧亚草原",
    summary: "从匈奴、突厥到蒙古，游牧联盟反复连接欧亚大陆，推动技术与政治格局变革。"
  },
  "mesoamerica": {
    id: "mesoamerica",
    name: "中美洲文明圈",
    en: "Mesoamerican civilization",
    color: "#7d8b5f",
    wiki: "https://zh.wikipedia.org/wiki/中美洲",
    summary: "奥尔梅克、玛雅与阿兹特克等文明共享历法、文字、球赛和金字塔传统。"
  },
  "andes": {
    id: "andes",
    name: "安第斯文明圈",
    en: "Andean civilization",
    color: "#8b6f7a",
    wiki: "https://zh.wikipedia.org/wiki/安第斯山脉",
    summary: "从卡拉尔、瓦里到印加，安第斯文明发展出梯田、道路与结绳记事等独特体系。"
  },
  "north-america": {
    id: "north-america",
    name: "北美洲",
    en: "North America",
    color: "#7a8f9d",
    wiki: "https://zh.wikipedia.org/wiki/北美洲",
    summary: "从原住民社会到近代国家，北美大陆形成现代政治与经济体系。"
  },
  "south-america": {
    id: "south-america",
    name: "南美洲",
    en: "South America",
    color: "#8b7d6f",
    wiki: "https://zh.wikipedia.org/wiki/南美洲",
    summary: "延续安第斯与低地原住民传统，并在近代形成多个独立国家。"
  },
  "oceania": {
    id: "oceania",
    name: "大洋洲",
    en: "Oceania",
    color: "#6f8b86",
    wiki: "https://zh.wikipedia.org/wiki/大洋洲",
    summary: "澳大利亚与太平洋岛屿的多元原住民社会及近现代国家。"
  }
};

const REGION_META = {
  "china": {
    id: "china",
    name: "中国",
    en: "China",
    wiki: "https://zh.wikipedia.org/wiki/中国",
    summary: "黄河流域与长江流域形成的连续政治、文字与礼制传统。"
  },
  "korea-japan": {
    id: "korea-japan",
    name: "朝鲜半岛与日本列岛",
    en: "Korea and Japan",
    wiki: "https://zh.wikipedia.org/wiki/东亚",
    summary: "在汉字文化圈内发展出独特王朝与文化的东北亚区域。"
  },
  "vietnam": {
    id: "vietnam",
    name: "越南",
    en: "Vietnam",
    wiki: "https://zh.wikipedia.org/wiki/越南",
    summary: "深受中华文明影响，同时保持本土认同的东南亚国家。"
  },
  "india": {
    id: "india",
    name: "印度次大陆",
    en: "Indian subcontinent",
    wiki: "https://zh.wikipedia.org/wiki/印度次大陆",
    summary: "多元宗教、语言与王朝交织的南亚文明中心。"
  },
  "mainland-sea": {
    id: "mainland-sea",
    name: "中南半岛",
    en: "Mainland Southeast Asia",
    wiki: "https://zh.wikipedia.org/wiki/中南半岛",
    summary: "受印度与中国双重影响，形成高棉、缅甸、暹罗等政权。"
  },
  "islands-sea": {
    id: "islands-sea",
    name: "海岛东南亚",
    en: "Maritime Southeast Asia",
    wiki: "https://zh.wikipedia.org/wiki/东南亚",
    summary: "以海上贸易连接印度洋与太平洋的群岛文明网络。"
  },
  "middle-east": {
    id: "middle-east",
    name: "中东",
    en: "Middle East",
    wiki: "https://zh.wikipedia.org/wiki/中东",
    summary: "两河流域、安纳托利亚与黎凡特地区的政治与宗教核心。"
  },
  "iran": {
    id: "iran",
    name: "伊朗高原",
    en: "Iranian plateau",
    wiki: "https://zh.wikipedia.org/wiki/伊朗高原",
    summary: "波斯诸帝国的核心区域，连接中亚、印度与地中海。"
  },
  "egypt-north-africa": {
    id: "egypt-north-africa",
    name: "埃及与北非",
    en: "Egypt and North Africa",
    wiki: "https://zh.wikipedia.org/wiki/北非",
    summary: "尼罗河与地中海沿岸的古老文明与伊斯兰化后的政治中心。"
  },
  "mediterranean": {
    id: "mediterranean",
    name: "地中海世界",
    en: "Mediterranean world",
    wiki: "https://zh.wikipedia.org/wiki/地中海",
    summary: "希腊、罗马与拜占庭所共享的海上文明空间。"
  },
  "western-europe": {
    id: "western-europe",
    name: "西欧",
    en: "Western Europe",
    wiki: "https://zh.wikipedia.org/wiki/西欧",
    summary: "法兰克王国之后的西欧诸王国，逐步塑造近代欧洲。"
  },
  "eastern-europe": {
    id: "eastern-europe",
    name: "东欧",
    en: "Eastern Europe",
    wiki: "https://zh.wikipedia.org/wiki/东欧",
    summary: "从基辅罗斯到俄罗斯帝国，东欧草原与森林地带形成强大政治体。"
  },
  "central-asia": {
    id: "central-asia",
    name: "中亚",
    en: "Central Asia",
    wiki: "https://zh.wikipedia.org/wiki/中亚",
    summary: "丝路枢纽，连接中国、印度、波斯与草原世界。"
  },
  "steppe": {
    id: "steppe",
    name: "欧亚草原",
    en: "Eurasian steppe",
    wiki: "https://zh.wikipedia.org/wiki/欧亚草原",
    summary: "游牧联盟与草原帝国兴起并连接欧亚大陆的地带。"
  },
  "west-africa": {
    id: "west-africa",
    name: "西非",
    en: "West Africa",
    wiki: "https://zh.wikipedia.org/wiki/西非",
    summary: "尼日尔河与萨赫勒地带形成加纳、马里和桑海等贸易帝国。"
  },
  "east-africa": {
    id: "east-africa",
    name: "东非",
    en: "East Africa",
    wiki: "https://zh.wikipedia.org/wiki/东非",
    summary: "阿克苏姆、斯瓦希里城邦等连接红海与印度洋贸易。"
  },
  "southern-africa": {
    id: "southern-africa",
    name: "南部非洲",
    en: "Southern Africa",
    wiki: "https://zh.wikipedia.org/wiki/南部非洲",
    summary: "以金矿、象牙贸易和大津巴布韦石城为中心的南部非洲社会。"
  },
  "central-africa": {
    id: "central-africa",
    name: "中部非洲",
    en: "Central Africa",
    wiki: "https://zh.wikipedia.org/wiki/中部非洲",
    summary: "刚果河流域形成的重要王国与贸易网络。"
  },
  "mesoamerica": {
    id: "mesoamerica",
    name: "中美洲",
    en: "Mesoamerica",
    wiki: "https://zh.wikipedia.org/wiki/中美洲",
    summary: "墨西哥谷地、尤卡坦与中美洲高地的诸文明。"
  },
  "andes": {
    id: "andes",
    name: "安第斯文明",
    en: "Andean civilization",
    wiki: "https://zh.wikipedia.org/wiki/安第斯山脉",
    summary: "南美洲西侧山区形成的农业、道路与帝国传统。"
  },
  "north-america": {
    id: "north-america",
    name: "北美洲",
    en: "North America",
    wiki: "https://zh.wikipedia.org/wiki/北美洲",
    summary: "原住民社会与近代美国、加拿大和墨西哥等国家所在的地区。"
  },
  "south-america": {
    id: "south-america",
    name: "南美洲",
    en: "South America",
    wiki: "https://zh.wikipedia.org/wiki/南美洲",
    summary: "延续安第斯与低地原住民传统，并在近代形成多个独立国家。"
  },
  "oceania": {
    id: "oceania",
    name: "大洋洲",
    en: "Oceania",
    wiki: "https://zh.wikipedia.org/wiki/大洋洲",
    summary: "澳大利亚与太平洋岛屿的多元原住民社会及近现代国家。"
  }
};

const HISTORY_REGIONS = [
  // 东亚：中国
  { id: "shang", name: "商朝", en: "Shang dynasty", start: -1600, end: -1046, lat: 34.5, lng: 113.0, rx: 5, ry: 4, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/商朝", summary: "以甲骨文、青铜礼器和城市国家为特征的早期王朝。" },
  { id: "zhou", name: "周朝", en: "Zhou dynasty", start: -1046, end: -256, lat: 34.5, lng: 111.0, rx: 8, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/周朝", summary: "确立宗法、分封与礼乐传统，为中华文明奠定制度底色。" },
  { id: "qin", name: "秦朝", en: "Qin dynasty", start: -221, end: -206, lat: 34.3, lng: 109.0, rx: 7, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/秦朝", summary: "首次统一中国，建立郡县制并标准化文字、度量衡。" },
  { id: "han", name: "汉朝", en: "Han dynasty", start: -202, end: 220, lat: 34.0, lng: 108.0, rx: 13, ry: 7, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/汉朝", summary: "与罗马并立的东方帝国，开通丝绸之路并确立儒家治国传统。",
    slices: [{ name: "西汉", label: "西汉", start: -202, end: 9 }, { name: "东汉", label: "东汉", start: 25, end: 220 }] },
  { id: "jin", name: "晋朝", en: "Jin dynasty", start: 266, end: 420, lat: 34.0, lng: 112.0, rx: 8, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/晋朝", summary: "短暂统一中国，随后进入南北分裂与大规模人口南迁。" },
  { id: "sui", name: "隋朝", en: "Sui dynasty", start: 581, end: 618, lat: 34.3, lng: 109.0, rx: 7, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/隋朝", summary: "结束长期分裂，开通大运河并重建统一帝国。" },
  { id: "tang", name: "唐朝", en: "Tang dynasty", start: 618, end: 907, lat: 34.5, lng: 108.0, rx: 15, ry: 8, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/唐朝", summary: "长安成为国际都会，诗歌、佛教与丝路贸易达到极盛。" },
  { id: "song", name: "宋朝", en: "Song dynasty", start: 960, end: 1279, lat: 31.0, lng: 113.0, rx: 7, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/宋朝", summary: "经济、城市与印刷术高度繁荣，同时面临北方强权压力。",
    slices: [{ name: "北宋", label: "北宋", start: 960, end: 1127 }, { name: "南宋", label: "南宋", start: 1127, end: 1279 }] },
  { id: "liao", name: "辽朝", en: "Liao dynasty", start: 916, end: 1125, lat: 43.0, lng: 116.0, rx: 9, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/辽朝", summary: "契丹建立的北族王朝，兼采草原制度与中原行政体系。" },
  { id: "jin-dynasty", name: "金朝", en: "Jin dynasty (1115–1234)", start: 1115, end: 1234, lat: 42.0, lng: 116.0, rx: 7, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/金朝", summary: "女真建立的中国北方王朝，长期与南宋对峙。" },
  { id: "yuan", name: "元朝", en: "Yuan dynasty", start: 1271, end: 1368, lat: 42.0, lng: 110.0, rx: 19, ry: 12, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/元朝", summary: "蒙古建立的中国王朝，将欧亚大陆更紧密地联系起来。" },
  { id: "ming", name: "明朝", en: "Ming dynasty", start: 1368, end: 1644, lat: 33.0, lng: 112.0, rx: 11, ry: 7, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/明朝", summary: "重建汉人政权，以北京和长城体系巩固统一帝国。" },
  { id: "qing", name: "清朝", en: "Qing dynasty", start: 1644, end: 1912, lat: 40.0, lng: 112.0, rx: 19, ry: 12, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/清朝", summary: "中国最后一个帝制王朝，形成多民族疆域并面对近代转型。" },
  { id: "republic-china", name: "中华民国", en: "Republic of China", start: 1912, end: 1949, lat: 35.0, lng: 105.0, rx: 16, ry: 11, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/中华民国", summary: "清朝结束后建立的共和政权，1949 年后主要治理台湾地区。" },
  { id: "prc", name: "中华人民共和国", en: "People's Republic of China", start: 1949, end: 2025, lat: 35.0, lng: 105.0, rx: 16, ry: 11, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/中华人民共和国", summary: "1949 年成立的现代中国，延续东亚大陆核心区域的统一国家。" },

  // 东亚：朝鲜、日本、越南
  { id: "gojoseon", name: "古朝鲜", en: "Gojoseon", start: -300, end: -108, lat: 39.5, lng: 126.0, rx: 4, ry: 4, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/古朝鲜", summary: "朝鲜半岛早期王国，后为汉朝所灭，成为东北亚历史开端。" },
  { id: "three-kingdoms-korea", name: "朝鲜三国", en: "Three Kingdoms of Korea", start: -57, end: 668, lat: 36.0, lng: 127.5, rx: 4, ry: 4, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/朝鲜三国时代", summary: "高句丽、百济与新罗并立的半岛竞争时代。" },
  { id: "unified-silla", name: "统一新罗", en: "Unified Silla", start: 668, end: 935, lat: 36.0, lng: 128.0, rx: 3, ry: 4, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/统一新罗", summary: "新罗统一半岛大部，佛教与唐文化影响深远。" },
  { id: "goryeo", name: "高丽王朝", en: "Goryeo", start: 918, end: 1392, lat: 37.5, lng: 127.0, rx: 4, ry: 5, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/高丽", summary: "统一朝鲜半岛的王朝，以青瓷和佛教文化闻名。" },
  { id: "joseon", name: "朝鲜王朝", en: "Joseon", start: 1392, end: 1897, lat: 37.5, lng: 127.0, rx: 4, ry: 5, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/朝鲜王朝", summary: "朝鲜半岛最后一个王朝，以儒家制度和训民正音闻名。" },
  { id: "korea-modern", name: "朝鲜与韩国", en: "Modern Korea", start: 1948, end: 2025, lat: 37.5, lng: 127.0, rx: 4, ry: 4, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/朝鲜半岛", summary: "二战后形成朝鲜与韩国两个政权，延续半岛文明。" },

  { id: "yayoi", name: "弥生时代", en: "Yayoi period", start: -1000, end: 250, lat: 36.0, lng: 138.0, rx: 5, ry: 5, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/弥生时代", summary: "日本列岛稻作农业与金属器文化逐步形成的时期。" },
  { id: "yamato", name: "大和政权", en: "Yamato period", start: 250, end: 710, lat: 34.5, lng: 135.8, rx: 4, ry: 4, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/大和时代", summary: "日本早期中央政权，形成天皇制与古坟文化。" },
  { id: "nara", name: "奈良时代", en: "Nara period", start: 710, end: 794, lat: 34.7, lng: 135.8, rx: 3, ry: 4, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/奈良时代", summary: "日本以平城京为都，律令国家与佛教文化迅速发展。" },
  { id: "heian", name: "平安时代", en: "Heian period", start: 794, end: 1185, lat: 35.0, lng: 135.8, rx: 4, ry: 5, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/平安时代", summary: "以京都为中心，贵族文化与假名文学高度繁荣。" },
  { id: "kamakura", name: "镰仓幕府", en: "Kamakura shogunate", start: 1185, end: 1333, lat: 35.3, lng: 139.5, rx: 4, ry: 5, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/镰仓幕府", summary: "日本首个武家政权，确立幕府统治传统。" },
  { id: "muromachi", name: "室町幕府", en: "Ashikaga shogunate", start: 1336, end: 1573, lat: 35.0, lng: 135.8, rx: 4, ry: 5, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/室町幕府", summary: "足利氏建立的武家政权，后期进入战国动乱。" },
  { id: "edo", name: "江户幕府", en: "Tokugawa shogunate", start: 1603, end: 1868, lat: 35.7, lng: 139.7, rx: 5, ry: 6, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/江户幕府", summary: "德川氏长期统治日本，实行锁国并发展繁荣的都市文化。" },
  { id: "empire-japan", name: "日本帝国", en: "Empire of Japan", start: 1868, end: 1947, lat: 36.0, lng: 138.0, rx: 6, ry: 6, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/大日本帝国", summary: "明治维新后迅速工业化并扩张，二战后改组为现代日本。" },
  { id: "japan-modern", name: "日本国", en: "Japan", start: 1947, end: 2025, lat: 36.0, lng: 138.0, rx: 5, ry: 5, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/日本", summary: "二战后建立的现代日本，延续列岛文明。" },

  { id: "van-lang", name: "文郎", en: "Văn Lang", start: -700, end: -258, lat: 21.0, lng: 105.5, rx: 3, ry: 4, sphere: "east-asia", region: "vietnam", wiki: "https://zh.wikipedia.org/wiki/文郎", summary: "传说中的越南早期王国，以红河三角洲为中心。" },
  { id: "au-lac", name: "瓯雒", en: "Âu Lạc", start: -257, end: -207, lat: 21.0, lng: 105.8, rx: 3, ry: 4, sphere: "east-asia", region: "vietnam", wiki: "https://zh.wikipedia.org/wiki/瓯雒", summary: "蜀泮建立的越人国家，后被南越国兼并。" },
  { id: "nam-viet", name: "南越国", en: "Nanyue", start: -204, end: -111, lat: 23.0, lng: 113.3, rx: 4, ry: 5, sphere: "east-asia", region: "vietnam", wiki: "https://zh.wikipedia.org/wiki/南越国", summary: "赵佗建立的岭南政权，后为汉朝所灭。" },
  { id: "chinese-vietnam", name: "北属时期", en: "Chinese domination of Vietnam", start: -111, end: 939, lat: 21.0, lng: 105.8, rx: 4, ry: 4, sphere: "east-asia", region: "vietnam", wiki: "https://zh.wikipedia.org/wiki/越南历史", summary: "越南北部长期由中华王朝治理，同时保留本土社会传统。" },
  { id: "dai-viet", name: "大越", en: "Đại Việt", start: 938, end: 1804, lat: 21.0, lng: 105.8, rx: 4, ry: 5, sphere: "east-asia", region: "vietnam", wiki: "https://zh.wikipedia.org/wiki/大越", summary: "越南自主王朝时期，历经丁、黎、李、陈、后黎等朝代。" },
  { id: "nguyen-vietnam", name: "阮朝", en: "Nguyễn dynasty", start: 1802, end: 1945, lat: 16.5, lng: 107.5, rx: 5, ry: 6, sphere: "east-asia", region: "vietnam", wiki: "https://zh.wikipedia.org/wiki/阮朝", summary: "越南最后一个王朝，后受法国殖民影响。" },
  { id: "vietnam-modern", name: "越南", en: "Vietnam", start: 1945, end: 2025, lat: 16.5, lng: 107.0, rx: 5, ry: 5, sphere: "east-asia", region: "vietnam", wiki: "https://zh.wikipedia.org/wiki/越南", summary: "现代越南国家，延续红河与湄公河流域的文明。" },

  // 南亚
  { id: "indus", name: "印度河流域文明", en: "Indus Valley civilization", start: -2600, end: -1900, lat: 27.3, lng: 69.0, rx: 8, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/印度河流域文明", summary: "以城市规划和排水系统闻名，是南亚最早的复杂文明。" },
  { id: "vedic", name: "吠陀时期", en: "Vedic period", start: -1500, end: -600, lat: 29.0, lng: 78.0, rx: 8, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/吠陀", summary: "印度河流域衰退后，恒河流域逐渐形成新的宗教与政治秩序。" },
  { id: "mahajanapadas", name: "十六国时期", en: "Mahajanapadas", start: -600, end: -321, lat: 26.0, lng: 80.0, rx: 7, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/十六国", summary: "北印度城邦林立，佛教与耆那教在此背景下兴起。" },
  { id: "maurya", name: "孔雀王朝", en: "Maurya Empire", start: -322, end: -185, lat: 25.0, lng: 78.0, rx: 14, ry: 11, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/孔雀王朝", summary: "南亚首个大帝国，阿育王将佛教推向整个次大陆。" },
  { id: "gupta", name: "笈多王朝", en: "Gupta Empire", start: 320, end: 550, lat: 26.0, lng: 78.0, rx: 10, ry: 8, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/笈多王朝", summary: "印度古典黄金时代，数学、文学与艺术高度繁荣。" },
  { id: "delhi-sultanate", name: "德里苏丹国", en: "Delhi Sultanate", start: 1206, end: 1526, lat: 28.6, lng: 77.0, rx: 10, ry: 8, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/德里苏丹国", summary: "北印度伊斯兰政权，连接印度洋贸易与波斯-突厥传统。" },
  { id: "vijayanagara", name: "毗奢耶那伽罗", en: "Vijayanagara Empire", start: 1336, end: 1646, lat: 15.3, lng: 76.5, rx: 6, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/毗奢耶那伽罗帝国", summary: "南印度印度教帝国，以繁荣城市和宗教建筑著称。" },
  { id: "mughal", name: "莫卧儿帝国", en: "Mughal Empire", start: 1526, end: 1857, lat: 28.6, lng: 77.0, rx: 14, ry: 10, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/莫卧儿帝国", summary: "融合波斯、印度与伊斯兰传统，泰姬陵是其艺术巅峰。" },
  { id: "maratha", name: "马拉塔帝国", en: "Maratha Empire", start: 1674, end: 1818, lat: 19.0, lng: 75.0, rx: 8, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/马拉塔帝国", summary: "印度中部兴起的军事联盟，挑战莫卧儿统治并扩张势力。" },
  { id: "british-india", name: "英属印度", en: "British Raj", start: 1858, end: 1947, lat: 22.0, lng: 79.0, rx: 13, ry: 9, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/英属印度", summary: "英国直接统治的印度帝国，深刻改变南亚政治经济结构。" },
  { id: "india-modern", name: "印度", en: "India", start: 1947, end: 2025, lat: 22.0, lng: 79.0, rx: 10, ry: 8, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/印度", summary: "独立后的现代南亚大国，延续古老文明的当代形态。" },

  // 东南亚
  { id: "funan", name: "扶南", en: "Funan", start: 50, end: 550, lat: 10.8, lng: 105.0, rx: 5, ry: 4, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/扶南", summary: "湄公河下游早期印度化王国，是东南亚海上贸易先驱。" },
  { id: "srivijaya", name: "室利佛逝", en: "Srivijaya", start: 650, end: 1377, lat: -0.9, lng: 104.0, rx: 10, ry: 7, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/室利佛逝", summary: "以苏门答腊为中心的佛教海上帝制，控制马六甲海峡贸易。" },
  { id: "khmer", name: "高棉帝国", en: "Khmer Empire", start: 802, end: 1431, lat: 13.4, lng: 104.0, rx: 7, ry: 5, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/高棉帝国", summary: "以吴哥为中心，发展出复杂水利系统与恢弘庙宇。" },
  { id: "pagan", name: "蒲甘王朝", en: "Pagan Kingdom", start: 849, end: 1297, lat: 21.0, lng: 95.0, rx: 5, ry: 4, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/蒲甘王朝", summary: "缅甸首个统一王朝，兴建大量佛塔并奠定缅甸佛教传统。" },
  { id: "ayutthaya", name: "阿瑜陀耶王国", en: "Ayutthaya Kingdom", start: 1351, end: 1767, lat: 14.3, lng: 100.5, rx: 5, ry: 4, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/阿瑜陀耶王国", summary: "暹罗中部的贸易王国，与中国、日本和欧洲商人交往密切。" },
  { id: "majapahit", name: "满者伯夷", en: "Majapahit", start: 1293, end: 1527, lat: -7.5, lng: 112.4, rx: 9, ry: 7, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/满者伯夷", summary: "爪哇印度教帝国，控制东爪哇及周边岛屿贸易网络。" },

  // 中东与北非
  { id: "sumer", name: "苏美尔", en: "Sumer", start: -3500, end: -2000, lat: 31.5, lng: 46.0, rx: 4, ry: 4, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/苏美尔", summary: "两河流域南部城邦群，发明楔形文字并建立早期城市国家。" },
  { id: "akkad", name: "阿卡德帝国", en: "Akkadian Empire", start: -2334, end: -2154, lat: 33.0, lng: 44.0, rx: 6, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/阿卡德帝国", summary: "萨尔贡建立的近东早期帝国，首次统一两河流域。" },
  { id: "babylonia", name: "巴比伦尼亚", en: "Babylonia", start: -1894, end: -539, lat: 32.5, lng: 44.5, rx: 5, ry: 4, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/巴比伦尼亚", summary: "以巴比伦城为中心，汉谟拉比法典与天文学影响深远。" },
  { id: "assyria", name: "亚述帝国", en: "Assyria", start: -2025, end: -609, lat: 36.0, lng: 43.0, rx: 8, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/亚述", summary: "以强大军事机器和行政体系控制近东，首都尼尼微盛极一时。" },
  { id: "egypt", name: "古埃及", en: "Ancient Egypt", start: -3100, end: -30, lat: 26.8, lng: 30.8, rx: 3, ry: 7, sphere: "west-asia", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/古埃及", summary: "尼罗河滋养的统一王权，以金字塔、象形文字和太阳信仰闻名。" },
  { id: "phoenicia", name: "腓尼基城邦", en: "Phoenicia", start: -1500, end: -539, lat: 34.0, lng: 35.6, rx: 5, ry: 4, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/腓尼基", summary: "以航海与字母文字闻名的地中海贸易网络。" },
  { id: "carthage", name: "迦太基", en: "Carthage", start: -814, end: -146, lat: 36.9, lng: 10.3, rx: 5, ry: 4, sphere: "west-asia", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/迦太基", summary: "北非海上强权，与罗马争夺地中海霸权。" },
  { id: "achaemenid", name: "阿契美尼德帝国", en: "Achaemenid Empire", start: -550, end: -330, lat: 32.0, lng: 53.0, rx: 15, ry: 10, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/阿契美尼德帝国", summary: "首个横跨亚非欧的大帝国，以行省制与皇家大道著称。" },
  { id: "parthian", name: "安息帝国", en: "Parthian Empire", start: -247, end: 224, lat: 34.0, lng: 54.0, rx: 11, ry: 8, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/安息帝国", summary: "伊朗高原强权，长期与罗马在美索不达米亚对峙。" },
  { id: "sassanid", name: "萨珊帝国", en: "Sasanian Empire", start: 224, end: 651, lat: 32.0, lng: 54.0, rx: 11, ry: 8, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/萨珊王朝", summary: "复兴波斯文化，与拜占庭争雄并深刻影响伊斯兰世界。" },
  { id: "umayyad", name: "倭马亚哈里发", en: "Umayyad Caliphate", start: 661, end: 750, lat: 34.0, lng: 36.0, rx: 18, ry: 12, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/倭马亚王朝", summary: "阿拉伯帝国迅速扩张，形成横跨三大洲的伊斯兰政权。" },
  { id: "abbasid", name: "阿拔斯哈里发", en: "Abbasid Caliphate", start: 750, end: 1258, lat: 33.3, lng: 44.4, rx: 16, ry: 10, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/阿拔斯王朝", summary: "巴格达成为伊斯兰黄金时代的学术与政治中心。" },
  { id: "fatimid", name: "法蒂玛王朝", en: "Fatimid Caliphate", start: 909, end: 1171, lat: 30.0, lng: 31.0, rx: 8, ry: 6, sphere: "west-asia", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/法蒂玛王朝", summary: "以开罗为中心的什叶派哈里发，控制北非与黎凡特贸易。" },
  { id: "seljuk", name: "塞尔柱帝国", en: "Seljuk Empire", start: 1037, end: 1194, lat: 36.0, lng: 50.0, rx: 12, ry: 9, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/塞尔柱帝国", summary: "突厥穆斯林帝国，重新整合中东并推动安纳托利亚突厥化。" },
  { id: "ottoman", name: "奥斯曼帝国", en: "Ottoman Empire", start: 1299, end: 1922, lat: 39.0, lng: 33.0, rx: 14, ry: 9, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/奥斯曼帝国", summary: "延续六个世纪的欧亚非帝国，控制地中海与红海交通。" },
  { id: "safavid", name: "萨法维王朝", en: "Safavid Empire", start: 1501, end: 1736, lat: 33.0, lng: 52.0, rx: 8, ry: 6, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/萨法维王朝", summary: "确立什叶派为国教的伊朗王朝，与奥斯曼长期争雄。" },

  // 欧洲
  { id: "minoan", name: "米诺斯文明", en: "Minoan civilization", start: -2700, end: -1100, lat: 35.2, lng: 25.1, rx: 4, ry: 4, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/米诺斯文明", summary: "克里特岛青铜宫殿文明，以海上贸易与克诺索斯宫闻名。" },
  { id: "mycenaean", name: "迈锡尼文明", en: "Mycenaean Greece", start: -1600, end: -1100, lat: 37.7, lng: 22.8, rx: 4, ry: 3, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/迈锡尼文明", summary: "希腊本土青铜文明，荷马史诗所描绘的迈锡尼世界。" },
  { id: "greek-city-states", name: "古希腊城邦", en: "Ancient Greece", start: -800, end: -146, lat: 38.0, lng: 23.7, rx: 5, ry: 4, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/古希腊", summary: "众多城邦发展出民主、哲学、戏剧与科学，奠定西方思想传统。" },
  { id: "roman-republic", name: "罗马共和国", en: "Roman Republic", start: -509, end: -27, lat: 41.9, lng: 12.5, rx: 8, ry: 6, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/罗马共和国", summary: "通过公民制度与军团扩张，成为地中海世界的共和强权。" },
  { id: "roman-empire", name: "罗马帝国", en: "Roman Empire", start: -27, end: 476, lat: 41.0, lng: 12.0, rx: 13, ry: 9, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/罗马帝国", summary: "地中海世界统一帝国，以法律、道路、城市与拉丁文化影响后世。" },
  { id: "byzantine", name: "拜占庭帝国", en: "Byzantine Empire", start: 330, end: 1453, lat: 40.0, lng: 28.0, rx: 8, ry: 6, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/拜占庭帝国", summary: "延续罗马体制千余年，保存古典文化并以君士坦丁堡为枢纽。" },
  { id: "frankish", name: "法兰克王国", en: "Frankish Empire", start: 481, end: 843, lat: 48.0, lng: 3.0, rx: 8, ry: 6, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/法兰克王国", summary: "西欧中世纪早期最强大的王国，查理曼加冕影响欧洲秩序。" },
  { id: "holy-roman-empire", name: "神圣罗马帝国", en: "Holy Roman Empire", start: 962, end: 1806, lat: 50.0, lng: 10.0, rx: 8, ry: 6, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/神圣罗马帝国", summary: "中欧松散的政治联合体，长期延续罗马帝国象征。" },
  { id: "france", name: "法兰西王国", en: "Kingdom of France", start: 987, end: 1792, lat: 47.0, lng: 2.0, rx: 5, ry: 5, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/法兰西王国", summary: "西欧重要王国，经卡佩王朝逐步强化王权并影响欧洲文化。" },
  { id: "england", name: "英格兰王国", en: "Kingdom of England", start: 927, end: 1707, lat: 52.5, lng: -1.5, rx: 4, ry: 5, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/英格兰王国", summary: "不列颠岛南部王国，发展议会传统并扩张海外势力。" },
  { id: "spain", name: "西班牙", en: "Spain", start: 1479, end: 2025, lat: 40.0, lng: -3.0, rx: 5, ry: 4, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/西班牙", summary: "伊比利亚统一王国，开创早期全球殖民帝国。" },
  { id: "viking", name: "维京世界", en: "Viking Age", start: 793, end: 1066, lat: 60.0, lng: 15.0, rx: 7, ry: 7, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/维京时代", summary: "北欧航海者经贸易、劫掠与殖民连接欧洲、大西洋与东欧。" },
  { id: "kievan-rus", name: "基辅罗斯", en: "Kievan Rus'", start: 882, end: 1240, lat: 50.0, lng: 31.0, rx: 7, ry: 6, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/基辅罗斯", summary: "东斯拉夫早期国家，连接波罗的海与拜占庭贸易。" },
  { id: "russian-empire", name: "俄罗斯帝国", en: "Russian Empire", start: 1721, end: 1917, lat: 58.0, lng: 60.0, rx: 20, ry: 10, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/俄罗斯帝国", summary: "横跨欧亚的帝国，向东扩张至太平洋并深度参与欧洲政治。" },
  { id: "soviet-union", name: "苏联", en: "Soviet Union", start: 1922, end: 1991, lat: 58.0, lng: 75.0, rx: 22, ry: 12, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/苏联", summary: "二十世纪欧亚社会主义大国，深刻影响全球政治格局。" },

  // 欧亚草原与中亚
  { id: "xiongnu", name: "匈奴", en: "Xiongnu", start: -209, end: 150, lat: 46.0, lng: 104.0, rx: 10, ry: 7, sphere: "steppe", region: "steppe", wiki: "https://zh.wikipedia.org/wiki/匈奴", summary: "蒙古高原游牧联盟，与汉朝长期对峙并推动草原帝国模式。" },
  { id: "gokturk", name: "突厥汗国", en: "Göktürk Khaganate", start: 552, end: 744, lat: 46.0, lng: 90.0, rx: 14, ry: 8, sphere: "steppe", region: "steppe", wiki: "https://zh.wikipedia.org/wiki/突厥汗国", summary: "横跨蒙古高原与中亚的突厥联盟，控制丝路北线。" },
  { id: "uighur-khaganate", name: "回鹘汗国", en: "Uyghur Khaganate", start: 744, end: 840, lat: 46.0, lng: 100.0, rx: 10, ry: 7, sphere: "steppe", region: "steppe", wiki: "https://zh.wikipedia.org/wiki/回鹘汗国", summary: "继承突厥草原传统，与唐朝保持密切关系并接受摩尼教。" },
  { id: "mongol-empire", name: "蒙古帝国", en: "Mongol Empire", start: 1206, end: 1368, lat: 47.0, lng: 100.0, rx: 25, ry: 14, sphere: "steppe", region: "steppe", wiki: "https://zh.wikipedia.org/wiki/蒙古帝国", summary: "世界史上最大陆地帝国，重塑欧亚贸易与政治格局。" },
  { id: "golden-horde", name: "金帐汗国", en: "Golden Horde", start: 1240, end: 1502, lat: 48.0, lng: 60.0, rx: 14, ry: 9, sphere: "steppe", region: "steppe", wiki: "https://zh.wikipedia.org/wiki/金帐汗国", summary: "蒙古帝国西部分支，统治东欧草原并连接欧亚贸易。" },
  { id: "timurid", name: "帖木儿帝国", en: "Timurid Empire", start: 1370, end: 1507, lat: 39.0, lng: 67.0, rx: 8, ry: 6, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/帖木儿帝国", summary: "以撒马尔罕为中心的中亚强权，突厥-波斯文化繁荣。" },

  // 撒哈拉以南非洲
  { id: "nok", name: "诺克文化", en: "Nok culture", start: -1500, end: -200, lat: 9.5, lng: 8.0, rx: 3, ry: 3, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/诺克文化", summary: "西非早期铁器文化，以陶俑雕塑闻名。" },
  { id: "ghana-empire", name: "加纳帝国", en: "Ghana Empire", start: 300, end: 1200, lat: 15.8, lng: -0.9, rx: 8, ry: 6, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/加纳帝国", summary: "西非草原贸易帝国，控制黄金与盐的跨撒哈拉贸易。" },
  { id: "mali", name: "马里帝国", en: "Mali Empire", start: 1235, end: 1600, lat: 16.8, lng: -3.0, rx: 10, ry: 7, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/马里帝国", summary: "西非黄金帝国，廷巴克图成为伊斯兰学术中心。" },
  { id: "songhai", name: "桑海帝国", en: "Songhai Empire", start: 1464, end: 1591, lat: 15.8, lng: 0.0, rx: 9, ry: 6, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/桑海帝国", summary: "继马里之后兴起的西非大帝国，控制尼日尔河中游。" },
  { id: "kanem-bornu", name: "加涅姆-博尔努", en: "Kanem–Bornu", start: 700, end: 1380, lat: 13.0, lng: 14.0, rx: 8, ry: 6, sphere: "africa", region: "central-africa", wiki: "https://zh.wikipedia.org/wiki/加涅姆-博尔努帝国", summary: "乍得湖周边延续近千年的非洲王国，连接北非与中非贸易。" },
  { id: "great-zimbabwe", name: "大津巴布韦", en: "Great Zimbabwe", start: 1100, end: 1450, lat: -20.3, lng: 30.9, rx: 5, ry: 5, sphere: "africa", region: "southern-africa", wiki: "https://zh.wikipedia.org/wiki/大津巴布韦", summary: "南部非洲石城，以金矿和印度洋贸易网络闻名。" },
  { id: "kongo", name: "刚果王国", en: "Kingdom of Kongo", start: 1390, end: 1914, lat: -6.0, lng: 14.0, rx: 6, ry: 6, sphere: "africa", region: "central-africa", wiki: "https://zh.wikipedia.org/wiki/刚果王国", summary: "刚果河下游重要王国，与葡萄牙建立早期外交与贸易关系。" },
  { id: "benin-kingdom", name: "贝宁王国", en: "Kingdom of Benin", start: 1180, end: 1897, lat: 6.3, lng: 5.6, rx: 4, ry: 4, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/贝宁王国", summary: "尼日尔河三角洲西部的非洲王国，以青铜雕塑闻名。" },
  { id: "aksum", name: "阿克苏姆王国", en: "Kingdom of Aksum", start: 100, end: 940, lat: 14.1, lng: 38.7, rx: 5, ry: 5, sphere: "africa", region: "east-africa", wiki: "https://zh.wikipedia.org/wiki/阿克苏姆王国", summary: "红海沿岸贸易强国，早期接受基督教并铸造货币。" },

  // 美洲
  { id: "norte-chico", name: "小北文明", en: "Norte Chico", start: -3000, end: -1800, lat: -10.3, lng: -77.6, rx: 4, ry: 3, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/小北文明", summary: "安第斯海岸早期复杂社会，以大型聚落和纪念建筑为特征。" },
  { id: "olmec", name: "奥尔梅克文明", en: "Olmec", start: -1200, end: -400, lat: 17.9, lng: -94.9, rx: 5, ry: 4, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/奥尔梅克文明", summary: "中美洲母文明，以巨石人头像和早期宗教艺术影响后世。" },
  { id: "maya", name: "玛雅文明", en: "Maya civilization", start: 250, end: 900, lat: 17.2, lng: -89.6, rx: 6, ry: 5, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/玛雅文明", summary: "以天文、数学和文字著称，形成众多城邦与祭祀中心。" },
  { id: "teotihuacan", name: "特奥蒂瓦坎", en: "Teotihuacan", start: 100, end: 550, lat: 19.7, lng: -98.8, rx: 5, ry: 4, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/特奥蒂瓦坎", summary: "墨西哥谷地巨城，以太阳金字塔与规划性街区闻名。" },
  { id: "toltec", name: "托尔特克", en: "Toltec", start: 900, end: 1168, lat: 20.5, lng: -99.5, rx: 5, ry: 4, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/托尔特克", summary: "图拉为中心的墨西哥中部政权，被视为阿兹特克的前驱。" },
  { id: "aztec", name: "阿兹特克帝国", en: "Aztec Empire", start: 1345, end: 1521, lat: 19.4, lng: -99.1, rx: 5, ry: 4, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/阿兹特克帝国", summary: "以特诺奇蒂特兰为都城，组织复杂的社会、宗教与贡赋体系。" },
  { id: "tiwanaku", name: "蒂亚瓦纳科", en: "Tiwanaku", start: 600, end: 1000, lat: -16.6, lng: -68.7, rx: 4, ry: 4, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/蒂亚瓦纳科", summary: "的的喀喀湖附近高原文明，以巨石建筑和农业技术著称。" },
  { id: "wari", name: "瓦里帝国", en: "Wari Empire", start: 600, end: 1100, lat: -13.0, lng: -74.0, rx: 5, ry: 4, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/瓦里文化", summary: "安第斯中部早期帝国，建立道路与行政网络。" },
  { id: "inca", name: "印加帝国", en: "Inca Empire", start: 1438, end: 1533, lat: -13.5, lng: -72.0, rx: 12, ry: 9, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/印加帝国", summary: "以库斯科为中心，建立绵延数千里的道路与行政体系。" },

  // 东亚补充：中国王朝之间的过渡与并存政权
  { id: "erlitou", name: "二里头文化", en: "Erlitou culture", start: -1900, end: -1500, lat: 34.7, lng: 112.7, rx: 4, ry: 4, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/二里头文化", summary: "被认为可能对应夏代晚期的早期青铜文化，出现宫城与礼器。" },
  { id: "warring-states", name: "战国七雄", en: "Warring States", start: -475, end: -221, lat: 34.5, lng: 112.0, rx: 9, ry: 6, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/战国时期", summary: "秦、齐、楚、燕、韩、赵、魏并立，最终由秦完成统一。" },
  { id: "xin-dynasty", name: "新朝", en: "Xin dynasty", start: 9, end: 23, lat: 34.5, lng: 109.0, rx: 6, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/新朝", summary: "王莽取代西汉建立的短暂王朝，推行激进改制。" },
  { id: "three-kingdoms", name: "三国", en: "Three Kingdoms", start: 220, end: 280, lat: 32.0, lng: 112.0, rx: 9, ry: 6, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/三国", summary: "魏、蜀、吴三分天下，是中国历史重要的分裂与再统一时期。" },
  { id: "sixteen-kingdoms", name: "十六国", en: "Sixteen Kingdoms", start: 304, end: 439, lat: 35.0, lng: 111.0, rx: 9, ry: 6, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/十六国", summary: "北方多民族政权并立，最终由北魏统一北方。" },
  { id: "northern-southern", name: "南北朝", en: "Northern and Southern dynasties", start: 420, end: 589, lat: 33.0, lng: 111.0, rx: 9, ry: 6, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/南北朝", summary: "南方汉人政权与北方胡汉政权长期并立，佛教与文化交融。" },
  { id: "five-dynasties", name: "五代十国", en: "Five Dynasties and Ten Kingdoms", start: 907, end: 960, lat: 33.0, lng: 111.0, rx: 8, ry: 6, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/五代十国", summary: "唐亡后中原更迭与南方割据并存的过渡时期。" },
  { id: "western-xia", name: "西夏", en: "Western Xia", start: 1038, end: 1227, lat: 38.0, lng: 106.0, rx: 6, ry: 5, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/西夏", summary: "党项人在西北建立的政权，创制西夏文字并控制丝路北道。" },
  { id: "dali", name: "大理国", en: "Dali Kingdom", start: 937, end: 1253, lat: 25.7, lng: 100.2, rx: 4, ry: 4, sphere: "east-asia", region: "china", wiki: "https://zh.wikipedia.org/wiki/大理国", summary: "云南白族先民建立的政权，以佛教文化著称。" },

  // 南亚补充：印度历史连续谱系
  { id: "late-harappan", name: "晚期哈拉帕", en: "Late Harappan", start: -1900, end: -1300, lat: 28.0, lng: 75.0, rx: 7, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/印度河流域文明", summary: "印度河城市衰退后，文明重心逐渐向恒河与古吉拉特方向转移。" },
  { id: "painted-grey", name: "灰陶文化", en: "Painted Grey Ware culture", start: -1200, end: -600, lat: 29.5, lng: 77.0, rx: 7, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/灰陶文化", summary: "恒河上游的铁器时代文化，与早期吠陀传统相关联。" },
  { id: "nanda", name: "难陀王朝", en: "Nanda dynasty", start: -345, end: -321, lat: 25.6, lng: 85.0, rx: 7, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/难陀王朝", summary: "孔雀王朝之前统治恒河流域的大国，拥有庞大军队。" },
  { id: "shunga", name: "巽伽王朝", en: "Shunga Empire", start: -185, end: -73, lat: 25.3, lng: 78.0, rx: 8, ry: 7, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/巽伽王朝", summary: "孔雀王朝衰落后统治北印度的婆罗门王朝。" },
  { id: "satavahana", name: "萨塔瓦哈纳", en: "Satavahana dynasty", start: -230, end: 220, lat: 18.0, lng: 77.0, rx: 8, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/萨塔瓦哈纳王朝", summary: "德干高原早期帝国，连接北印度与南方贸易。" },
  { id: "indo-greek", name: "印度-希腊王国", en: "Indo-Greek Kingdom", start: -180, end: 10, lat: 33.0, lng: 72.0, rx: 6, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/印度-希腊王国", summary: "希腊化势力在西北印度建立的王国，促进东西方文化交流。" },
  { id: "kushan", name: "贵霜帝国", en: "Kushan Empire", start: 30, end: 375, lat: 34.0, lng: 70.0, rx: 11, ry: 8, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/贵霜帝国", summary: "横跨中亚与北印度的帝国，佛教艺术与丝路贸易兴盛。" },
  { id: "western-kshatrapas", name: "西萨特拉普", en: "Western Kshatrapas", start: 35, end: 405, lat: 23.0, lng: 72.0, rx: 5, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/西萨特拉普", summary: "印度西部的地方政权，长期参与印度洋贸易。" },
  { id: "harsha", name: "戒日帝国", en: "Empire of Harsha", start: 606, end: 647, lat: 27.0, lng: 80.0, rx: 9, ry: 7, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/戒日王", summary: "七世纪统一北印度大部，推动佛教与文学发展。" },
  { id: "chalukya", name: "遮娄其王朝", en: "Chalukya dynasty", start: 543, end: 753, lat: 16.5, lng: 75.5, rx: 7, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/遮娄其王朝", summary: "德干高原重要王朝，与北方和南方诸国争雄。" },
  { id: "rashtrakuta", name: "罗湿陀罗拘陀", en: "Rashtrakuta dynasty", start: 753, end: 982, lat: 17.0, lng: 76.0, rx: 8, ry: 7, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/罗湿陀罗拘陀王朝", summary: "德干高原强权，以埃洛拉石窟和贸易网络闻名。" },
  { id: "pala", name: "波罗王朝", en: "Pala Empire", start: 750, end: 1174, lat: 25.0, lng: 86.0, rx: 7, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/波罗王朝", summary: "孟加拉与比哈尔地区佛教王朝，支持那烂陀等学术中心。" },
  { id: "pratihara", name: "普腊蒂哈腊", en: "Gurjara-Pratihara", start: 730, end: 1036, lat: 26.0, lng: 77.0, rx: 7, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/普腊蒂哈腊王朝", summary: "北印度重要王朝，抵御阿拉伯势力并向中印度扩张。" },
  { id: "chola", name: "朱罗王朝", en: "Chola dynasty", start: 848, end: 1279, lat: 11.0, lng: 79.0, rx: 6, ry: 7, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/朱罗王朝", summary: "南印度海上帝国，影响力延伸至东南亚和印度洋。" },
  { id: "hoysala", name: "曷萨拉王朝", en: "Hoysala Empire", start: 1000, end: 1346, lat: 13.0, lng: 76.0, rx: 5, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/曷萨拉王朝", summary: "卡纳塔克地区王朝，以精细石雕寺庙闻名。" },
  { id: "bahmani", name: "巴赫曼尼苏丹国", en: "Bahmani Sultanate", start: 1347, end: 1527, lat: 17.5, lng: 76.0, rx: 8, ry: 7, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/巴赫曼尼苏丹国", summary: "德干高原北部伊斯兰政权，后分裂为多个苏丹国。" },
  { id: "ahom", name: "阿洪姆王国", en: "Ahom kingdom", start: 1228, end: 1826, lat: 26.5, lng: 94.0, rx: 5, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/阿洪姆王国", summary: "阿萨姆地区延续近六百年的王国，抵抗莫卧儿扩张。" },
  { id: "sikh-empire", name: "锡克帝国", en: "Sikh Empire", start: 1799, end: 1849, lat: 31.5, lng: 74.5, rx: 6, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/锡克帝国", summary: "旁遮普地区的锡克政权，后被英国吞并。" },

  // 中东、伊朗与北非补充
  { id: "elam", name: "埃兰", en: "Elam", start: -2700, end: -539, lat: 32.0, lng: 48.5, rx: 6, ry: 5, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/埃兰", summary: "伊朗西南部的古老文明，长期与两河流域互动。" },
  { id: "hittite", name: "赫梯帝国", en: "Hittite Empire", start: -1650, end: -1180, lat: 39.0, lng: 34.0, rx: 7, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/赫梯帝国", summary: "安纳托利亚青铜帝国，以战车和铁器技术闻名。" },
  { id: "mittani", name: "米坦尼", en: "Mitanni", start: -1500, end: -1300, lat: 37.0, lng: 40.0, rx: 6, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/米坦尼", summary: "上美索不达米亚胡里安人王国，与埃及、赫梯争雄。" },
  { id: "urartu", name: "乌拉尔图", en: "Urartu", start: -860, end: -590, lat: 38.5, lng: 43.0, rx: 5, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/乌拉尔图", summary: "亚美尼亚高原早期王国，以山地要塞和水利工程著称。" },
  { id: "lydia", name: "吕底亚", en: "Lydia", start: -1200, end: -546, lat: 38.5, lng: 28.5, rx: 4, ry: 4, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/吕底亚", summary: "安纳托利亚西部王国，以早期铸币闻名。" },
  { id: "median", name: "米底王国", en: "Median kingdom", start: -678, end: -550, lat: 35.0, lng: 49.0, rx: 7, ry: 6, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/米底王国", summary: "伊朗高原早期王国，与巴比伦联手灭亡亚述。" },
  { id: "neo-babylonian", name: "新巴比伦", en: "Neo-Babylonian Empire", start: -626, end: -539, lat: 32.5, lng: 44.5, rx: 6, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/新巴比伦王国", summary: "尼布甲尼撒二世时期达到鼎盛，以空中花园传说闻名。" },
  { id: "seleucid", name: "塞琉古帝国", en: "Seleucid Empire", start: -312, end: -63, lat: 36.0, lng: 40.0, rx: 13, ry: 9, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/塞琉古帝国", summary: "亚历山大大帝后继者建立的希腊化帝国，统治西亚与伊朗。" },
  { id: "ptolemaic", name: "托勒密王国", en: "Ptolemaic Kingdom", start: -305, end: -30, lat: 27.0, lng: 30.0, rx: 4, ry: 7, sphere: "west-asia", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/托勒密王国", summary: "希腊化埃及王国，亚历山大城成为学术中心。" },
  { id: "nabataean", name: "纳巴泰王国", en: "Nabataean Kingdom", start: -168, end: 106, lat: 30.3, lng: 35.4, rx: 4, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/纳巴泰王国", summary: "以佩特拉为中心控制阿拉伯贸易的沙漠王国。" },
  { id: "palmyrene", name: "帕尔米拉", en: "Palmyrene Empire", start: 260, end: 273, lat: 34.5, lng: 38.2, rx: 6, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/帕尔米拉", summary: "叙利亚沙漠贸易城市，曾短期挑战罗马统治。" },
  { id: "armenia", name: "亚美尼亚王国", en: "Kingdom of Armenia", start: -321, end: 428, lat: 40.0, lng: 45.0, rx: 5, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/亚美尼亚王国", summary: "高加索地区古老王国，最早将基督教定为国教之一。" },
  { id: "rashidun", name: "正统哈里发", en: "Rashidun Caliphate", start: 632, end: 661, lat: 27.0, lng: 40.0, rx: 15, ry: 11, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/正统哈里发", summary: "伊斯兰早期四大哈里发时期，阿拉伯帝国迅速扩张。" },
  { id: "tulunid", name: "图伦王朝", en: "Tulunid dynasty", start: 868, end: 905, lat: 30.0, lng: 31.0, rx: 4, ry: 5, sphere: "west-asia", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/图伦王朝", summary: "埃及和叙利亚的短暂独立王朝。" },
  { id: "buyid", name: "白益王朝", en: "Buyid dynasty", start: 934, end: 1062, lat: 32.0, lng: 48.0, rx: 8, ry: 6, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/白益王朝", summary: "控制巴格达与伊朗西部的什叶派王朝。" },
  { id: "ayyubid", name: "阿尤布王朝", en: "Ayyubid dynasty", start: 1171, end: 1260, lat: 30.0, lng: 36.0, rx: 8, ry: 6, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/阿尤布王朝", summary: "萨拉丁建立的王朝，统一埃及与叙利亚对抗十字军。" },
  { id: "mamluk", name: "马穆鲁克苏丹国", en: "Mamluk Sultanate", start: 1250, end: 1517, lat: 30.0, lng: 31.0, rx: 6, ry: 7, sphere: "west-asia", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/马穆鲁克苏丹国", summary: "由军事奴隶阶层统治的埃及与叙利亚政权。" },
  { id: "qajar", name: "卡扎尔王朝", en: "Qajar dynasty", start: 1789, end: 1925, lat: 34.0, lng: 52.0, rx: 8, ry: 7, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/卡扎尔王朝", summary: "近代伊朗王朝，面对俄国与英国势力渗透。" },
  { id: "pahlavi", name: "巴列维王朝", en: "Pahlavi dynasty", start: 1925, end: 1979, lat: 34.0, lng: 52.0, rx: 7, ry: 7, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/巴列维王朝", summary: "伊朗现代化改革时期，1979 年伊斯兰革命后结束。" },
  { id: "iran-modern", name: "伊朗", en: "Iran", start: 1979, end: 2025, lat: 34.0, lng: 53.0, rx: 7, ry: 7, sphere: "west-asia", region: "iran", wiki: "https://zh.wikipedia.org/wiki/伊朗", summary: "伊斯兰革命后的现代伊朗，延续波斯文明传统。" },

  // 欧洲补充：希腊化、迁徙与近现代国家
  { id: "macedon", name: "马其顿王国", en: "Macedon", start: -808, end: -168, lat: 41.0, lng: 22.5, rx: 5, ry: 5, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/马其顿王国", summary: "腓力二世与亚历山大大帝时期的巴尔干强权。" },
  { id: "hellenistic-world", name: "希腊化世界", en: "Hellenistic world", start: -323, end: -30, lat: 37.0, lng: 28.0, rx: 14, ry: 8, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/希腊化时代", summary: "亚历山大后继者统治下的地中海东部世界，希腊文化与东方传统交融。" },
  { id: "western-roman", name: "西罗马帝国", en: "Western Roman Empire", start: 395, end: 476, lat: 42.0, lng: 8.0, rx: 10, ry: 8, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/西罗马帝国", summary: "罗马帝国西部部分，476 年传统上被视为终结。" },
  { id: "ostrogothic", name: "东哥特王国", en: "Ostrogothic Kingdom", start: 493, end: 553, lat: 44.0, lng: 11.0, rx: 5, ry: 5, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/东哥特王国", summary: "狄奥多里克在意大利建立的日耳曼王国。" },
  { id: "visigothic", name: "西哥特王国", en: "Visigothic Kingdom", start: 418, end: 711, lat: 41.0, lng: -4.0, rx: 6, ry: 5, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/西哥特王国", summary: "统治伊比利亚半岛的日耳曼王国，后为阿拉伯势力所灭。" },
  { id: "vandal", name: "汪达尔王国", en: "Vandal Kingdom", start: 435, end: 534, lat: 36.0, lng: 9.0, rx: 5, ry: 4, sphere: "europe", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/汪达尔王国", summary: "北非短命日耳曼王国，控制地中海西段航道。" },
  { id: "lombard", name: "伦巴第王国", en: "Kingdom of the Lombards", start: 568, end: 774, lat: 45.0, lng: 10.0, rx: 5, ry: 5, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/伦巴第王国", summary: "意大利北部的日耳曼王国，后被查理曼征服。" },
  { id: "papal-states", name: "教皇国", en: "Papal States", start: 754, end: 1870, lat: 42.5, lng: 12.5, rx: 4, ry: 4, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/教皇国", summary: "教皇在中部意大利的世俗领地，长期影响欧洲政治。" },
  { id: "venice", name: "威尼斯共和国", en: "Republic of Venice", start: 697, end: 1797, lat: 45.4, lng: 12.3, rx: 3, ry: 3, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/威尼斯共和国", summary: "地中海贸易共和国，以海军和商业网络称霸东方贸易。" },
  { id: "novgorod", name: "诺夫哥罗德共和国", en: "Novgorod Republic", start: 1136, end: 1478, lat: 58.5, lng: 31.0, rx: 7, ry: 6, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/诺夫哥罗德共和国", summary: "俄罗斯北部商业共和国，与汉萨同盟保持密切联系。" },
  { id: "muscovy", name: "莫斯科大公国", en: "Grand Duchy of Moscow", start: 1283, end: 1547, lat: 55.5, lng: 37.5, rx: 7, ry: 7, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/莫斯科大公国", summary: "从金帐汗国影响下崛起，逐步统一东北罗斯。" },
  { id: "poland-lithuania", name: "波兰-立陶宛", en: "Polish–Lithuanian Commonwealth", start: 1569, end: 1795, lat: 52.0, lng: 22.0, rx: 8, ry: 7, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/波兰立陶宛联邦", summary: "东欧多元政治共同体，以贵族民主制著称。" },
  { id: "hungary", name: "匈牙利王国", en: "Kingdom of Hungary", start: 1000, end: 1526, lat: 47.0, lng: 19.0, rx: 6, ry: 5, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/匈牙利王国", summary: "中欧重要王国，后与奥地利形成哈布斯堡联合统治。" },
  { id: "austria", name: "奥地利帝国", en: "Austrian Empire", start: 1804, end: 1867, lat: 48.0, lng: 15.0, rx: 6, ry: 6, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/奥地利帝国", summary: "哈布斯堡家族统治的中欧帝国，后改组为奥匈帝国。" },
  { id: "denmark", name: "丹麦", en: "Denmark", start: 900, end: 2025, lat: 56.0, lng: 10.0, rx: 4, ry: 4, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/丹麦", summary: "北欧王国，曾主导卡尔马联盟与波罗的海政治。" },
  { id: "sweden", name: "瑞典", en: "Sweden", start: 970, end: 2025, lat: 60.0, lng: 16.0, rx: 6, ry: 6, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/瑞典", summary: "北欧王国，十七世纪曾成为波罗的海强权。" },
  { id: "portugal", name: "葡萄牙", en: "Portugal", start: 1139, end: 2025, lat: 39.5, lng: -8.0, rx: 3, ry: 4, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/葡萄牙", summary: "伊比利亚半岛王国，率先开拓大西洋与印度洋航路。" },
  { id: "netherlands", name: "荷兰", en: "Netherlands", start: 1581, end: 2025, lat: 52.2, lng: 5.0, rx: 3, ry: 3, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/荷兰", summary: "从尼德兰共和国到现代荷兰，十七世纪成为海上贸易强国。" },

  // 中亚与草原补充
  { id: "sogdia", name: "粟特城邦", en: "Sogdia", start: -600, end: 1000, lat: 39.5, lng: 67.0, rx: 5, ry: 5, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/粟特", summary: "阿姆河与锡尔河之间的商贸民族，粟特商人连接丝路东西。" },
  { id: "hephthalite", name: "嚈哒", en: "Hephthalites", start: 440, end: 670, lat: 36.0, lng: 67.0, rx: 8, ry: 7, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/嚈哒", summary: "中亚游牧强权，曾统治巴克特里亚并威胁萨珊与笈多。" },
  { id: "kara-khanid", name: "喀喇汗国", en: "Kara-Khanid Khanate", start: 840, end: 1212, lat: 42.0, lng: 75.0, rx: 8, ry: 6, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/喀喇汗国", summary: "中亚突厥-伊斯兰政权，推动河中地区伊斯兰化。" },
  { id: "khwarazm", name: "花剌子模帝国", en: "Khwarazmian Empire", start: 1077, end: 1231, lat: 40.0, lng: 60.0, rx: 12, ry: 9, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/花剌子模", summary: "蒙古入侵前的中亚大帝国，控制波斯与河中地区。" },
  { id: "chagatai", name: "察合台汗国", en: "Chagatai Khanate", start: 1225, end: 1680, lat: 42.0, lng: 75.0, rx: 10, ry: 7, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/察合台汗国", summary: "蒙古帝国中亚分支，后来逐步突厥化与伊斯兰化。" },
  { id: "kazakh", name: "哈萨克汗国", en: "Kazakh Khanate", start: 1465, end: 1847, lat: 48.0, lng: 67.0, rx: 14, ry: 9, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/哈萨克汗国", summary: "哈萨克草原上的游牧汗国，后被俄国逐步吞并。" },
  { id: "bukhara", name: "布哈拉汗国", en: "Khanate of Bukhara", start: 1500, end: 1785, lat: 39.8, lng: 64.4, rx: 6, ry: 6, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/布哈拉汗国", summary: "中亚乌兹别克汗国，以布哈拉城为宗教与商业中心。" },
  { id: "khiva", name: "希瓦汗国", en: "Khanate of Khiva", start: 1511, end: 1920, lat: 41.4, lng: 60.4, rx: 6, ry: 6, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/希瓦汗国", summary: "花剌子模绿洲的汗国，后成为俄国保护国。" },
  { id: "kokand", name: "浩罕汗国", en: "Khanate of Kokand", start: 1709, end: 1876, lat: 40.5, lng: 71.0, rx: 5, ry: 5, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/浩罕汗国", summary: "费尔干纳盆地的中亚汗国，后被俄国吞并。" },

  // 非洲补充：草原、湖泊与南部非洲诸国
  { id: "meroe", name: "麦罗埃王国", en: "Meroë", start: -542, end: 350, lat: 16.9, lng: 33.7, rx: 4, ry: 7, sphere: "africa", region: "east-africa", wiki: "https://zh.wikipedia.org/wiki/麦罗埃", summary: "库施文明后期的努比亚王国，发展出独特文字与冶铁业。" },
  { id: "hausa", name: "豪萨诸城邦", en: "Hausa states", start: 1000, end: 1808, lat: 12.0, lng: 8.0, rx: 6, ry: 5, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/豪萨诸城邦", summary: "尼日利亚北部城邦群，以商贸和伊斯兰学术著称。" },
  { id: "oyo", name: "奥约帝国", en: "Oyo Empire", start: 1300, end: 1896, lat: 8.0, lng: 4.0, rx: 6, ry: 5, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/奥约帝国", summary: "约鲁巴人建立的西非帝国，以骑兵和贸易网络称雄。" },
  { id: "ashanti", name: "阿散蒂帝国", en: "Ashanti Empire", start: 1670, end: 1902, lat: 7.0, lng: -1.5, rx: 4, ry: 5, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/阿散蒂帝国", summary: "加纳地区军事化王国，以金矿和复杂政治组织闻名。" },
  { id: "sokoto", name: "索科托哈里发", en: "Sokoto Caliphate", start: 1804, end: 1903, lat: 12.0, lng: 6.0, rx: 9, ry: 7, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/索科托哈里发", summary: "西非富拉尼人建立的伊斯兰国家，推动区域改革运动。" },
  { id: "mutapa", name: "穆塔帕王国", en: "Kingdom of Mutapa", start: 1430, end: 1760, lat: -17.0, lng: 31.0, rx: 6, ry: 6, sphere: "africa", region: "southern-africa", wiki: "https://zh.wikipedia.org/wiki/穆塔帕王国", summary: "大津巴布韦衰落后兴起的绍纳人王国，控制金矿贸易。" },
  { id: "rozvi", name: "罗兹维帝国", en: "Rozvi Empire", start: 1684, end: 1834, lat: -19.0, lng: 29.0, rx: 5, ry: 5, sphere: "africa", region: "southern-africa", wiki: "https://zh.wikipedia.org/wiki/罗兹维帝国", summary: "绍纳人政权，反抗葡萄牙势力并控制南部非洲贸易。" },
  { id: "zulu", name: "祖鲁王国", en: "Zulu Kingdom", start: 1816, end: 1897, lat: -28.5, lng: 31.0, rx: 4, ry: 5, sphere: "africa", region: "southern-africa", wiki: "https://zh.wikipedia.org/wiki/祖鲁王国", summary: "南非东部强大王国，以军事改革和抵抗殖民扩张著称。" },
  { id: "luba", name: "卢巴王国", en: "Luba Empire", start: 1585, end: 1889, lat: -7.0, lng: 25.0, rx: 6, ry: 6, sphere: "africa", region: "central-africa", wiki: "https://zh.wikipedia.org/wiki/卢巴王国", summary: "刚果盆地南部重要王国，形成复杂王权与贸易网络。" },
  { id: "lunda", name: "隆达王国", en: "Lunda Empire", start: 1665, end: 1887, lat: -9.0, lng: 22.0, rx: 6, ry: 6, sphere: "africa", region: "central-africa", wiki: "https://zh.wikipedia.org/wiki/隆达王国", summary: "中部非洲贸易帝国，连接大西洋与内陆商路。" },
  { id: "ethiopia", name: "埃塞俄比亚帝国", en: "Ethiopian Empire", start: 1270, end: 1974, lat: 9.0, lng: 39.0, rx: 6, ry: 7, sphere: "africa", region: "east-africa", wiki: "https://zh.wikipedia.org/wiki/埃塞俄比亚帝国", summary: "所罗门王朝统治的东非基督教帝国，长期保持独立。" },

  // 东南亚补充
  { id: "champa", name: "占婆", en: "Champa", start: 192, end: 1832, lat: 15.0, lng: 108.5, rx: 4, ry: 6, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/占婆", summary: "越南中部沿海印度化王国，长期与越人政权互动。" },
  { id: "dvaravati", name: "陀罗钵地", en: "Dvaravati", start: 500, end: 1200, lat: 15.0, lng: 100.0, rx: 5, ry: 5, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/陀罗钵地", summary: "泰国中部孟人佛教文化圈，影响后来暹罗政治传统。" },
  { id: "lan-xang", name: "澜沧王国", en: "Lan Xang", start: 1353, end: 1707, lat: 18.0, lng: 102.5, rx: 6, ry: 6, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/澜沧王国", summary: "老挝地区重要王国，以琅勃拉邦为中心。" },
  { id: "taungoo", name: "东吁王朝", en: "Taungoo dynasty", start: 1510, end: 1752, lat: 18.0, lng: 96.0, rx: 6, ry: 7, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/东吁王朝", summary: "缅甸统一王朝，曾扩张至暹罗和老挝部分地区。" },
  { id: "konbaung", name: "贡榜王朝", en: "Konbaung dynasty", start: 1752, end: 1885, lat: 20.0, lng: 96.0, rx: 6, ry: 7, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/贡榜王朝", summary: "缅甸最后一个王朝，后遭英国殖民吞并。" },
  { id: "malacca", name: "马六甲苏丹国", en: "Malacca Sultanate", start: 1400, end: 1511, lat: 2.2, lng: 102.2, rx: 4, ry: 3, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/马六甲苏丹国", summary: "控制马六甲海峡的贸易苏丹国，推动伊斯兰教传播。" },
  { id: "demak", name: "淡目苏丹国", en: "Demak Sultanate", start: 1475, end: 1554, lat: -6.9, lng: 110.6, rx: 3, ry: 4, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/淡目苏丹国", summary: "爪哇北部伊斯兰苏丹国，推动爪哇沿海伊斯兰化。" },
  { id: "mataram", name: "马打兰苏丹国", en: "Mataram Sultanate", start: 1587, end: 1755, lat: -7.5, lng: 110.5, rx: 6, ry: 5, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/马打兰苏丹国", summary: "爪哇中部伊斯兰王国，后分裂为日惹与梭罗。" },
  { id: "brunei", name: "文莱苏丹国", en: "Bruneian Sultanate", start: 1368, end: 1888, lat: 4.9, lng: 114.9, rx: 5, ry: 5, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/文莱帝国", summary: "婆罗洲北部海上苏丹国，曾控制广大沿海贸易区。" },

  // 美洲补充
  { id: "zapotec", name: "萨波特克文明", en: "Zapotec civilization", start: -700, end: 1521, lat: 17.0, lng: -96.5, rx: 4, ry: 4, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/萨波特克文明", summary: "瓦哈卡谷地早期文明，以阿尔班山城址和文字著称。" },
  { id: "mixtec", name: "米斯特克文明", en: "Mixtec civilization", start: 900, end: 1521, lat: 17.5, lng: -97.5, rx: 4, ry: 4, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/米斯特克", summary: "瓦哈卡与格雷罗地区的后古典文明，以手抄本和金属工艺闻名。" },
  { id: "purepecha", name: "普雷佩查", en: "Purépecha Empire", start: 1300, end: 1530, lat: 19.5, lng: -101.5, rx: 5, ry: 4, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/普雷佩查", summary: "米却肯地区强权，是少数长期抵抗阿兹特克扩张的政权。" },
  { id: "mississippian", name: "密西西比文化", en: "Mississippian culture", start: 800, end: 1600, lat: 36.0, lng: -89.0, rx: 10, ry: 7, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/密西西比文化", summary: "北美东部筑丘文化，以卡霍基亚等大型聚落为中心。" },
  { id: "ancestral-pueblo", name: "古普韦布洛", en: "Ancestral Puebloans", start: 700, end: 1300, lat: 36.5, lng: -109.0, rx: 5, ry: 5, sphere: "mesoamerica", region: "mesoamerica", wiki: "https://zh.wikipedia.org/wiki/古普韦布洛人", summary: "美国西南部崖居与灌溉农业文化，后迁至格兰德河地区。" },
  { id: "moche", name: "莫切文化", en: "Moche culture", start: 100, end: 800, lat: -8.0, lng: -79.0, rx: 4, ry: 5, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/莫切文化", summary: "秘鲁北部沿海文化，以金字塔、陶塑和灌溉系统闻名。" },
  { id: "nazca", name: "纳斯卡文化", en: "Nazca culture", start: 100, end: 800, lat: -14.7, lng: -75.0, rx: 4, ry: 4, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/纳斯卡文化", summary: "秘鲁南部沿海文化，以纳斯卡线条和彩陶著称。" },
  { id: "chimu", name: "奇穆王国", en: "Chimor", start: 900, end: 1470, lat: -8.5, lng: -79.0, rx: 6, ry: 5, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/奇穆王国", summary: "秘鲁北部沿海王国，后被印加帝国征服。" },
  { id: "muisca", name: "穆伊斯卡", en: "Muisca Confederation", start: 600, end: 1540, lat: 4.5, lng: -74.0, rx: 4, ry: 5, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/穆伊斯卡", summary: "哥伦比亚高原联盟，以盐、黄金和祖母绿贸易闻名。" },

  // 大洋洲
  { id: "tu-i-tonga", name: "汤加帝国", en: "Tuʻi Tonga Empire", start: 950, end: 1865, lat: -21.0, lng: -175.0, rx: 10, ry: 8, sphere: "oceania", region: "oceania", wiki: "https://zh.wikipedia.org/wiki/图伊汤加帝国", summary: "波利尼西亚海上势力，影响斐济、萨摩亚等广大岛屿。" },

  // 近现代国家：填补 1800 年以后的世界地图
  { id: "united-states", name: "美国", en: "United States", start: 1776, end: 2025, lat: 39.0, lng: -98.0, rx: 18, ry: 10, sphere: "north-america", region: "north-america", wiki: "https://zh.wikipedia.org/wiki/美国", summary: "北美共和国，历经西进、工业化与全球扩张。" },
  { id: "canada", name: "加拿大", en: "Canada", start: 1867, end: 2025, lat: 56.0, lng: -106.0, rx: 20, ry: 12, sphere: "north-america", region: "north-america", wiki: "https://zh.wikipedia.org/wiki/加拿大", summary: "英联邦成员，北美洲幅员辽阔的现代国家。" },
  { id: "mexico", name: "墨西哥", en: "Mexico", start: 1821, end: 2025, lat: 23.5, lng: -102.0, rx: 8, ry: 6, sphere: "north-america", region: "north-america", wiki: "https://zh.wikipedia.org/wiki/墨西哥", summary: "独立后的墨西哥，延续中美洲古老文明与西班牙传统。" },
  { id: "brazil", name: "巴西", en: "Brazil", start: 1822, end: 2025, lat: -12.0, lng: -52.0, rx: 16, ry: 12, sphere: "south-america", region: "south-america", wiki: "https://zh.wikipedia.org/wiki/巴西", summary: "南美洲最大国家，融合原住民、非洲与欧洲传统。" },
  { id: "argentina", name: "阿根廷", en: "Argentina", start: 1816, end: 2025, lat: -34.0, lng: -64.0, rx: 8, ry: 12, sphere: "south-america", region: "south-america", wiki: "https://zh.wikipedia.org/wiki/阿根廷", summary: "南美洲南部共和国，以潘帕斯草原和移民文化著称。" },
  { id: "colombia", name: "哥伦比亚", en: "Colombia", start: 1819, end: 2025, lat: 4.0, lng: -74.0, rx: 5, ry: 6, sphere: "south-america", region: "south-america", wiki: "https://zh.wikipedia.org/wiki/哥伦比亚", summary: "南美洲西北部国家，连接加勒比与安第斯地区。" },
  { id: "saudi-arabia", name: "沙特阿拉伯", en: "Saudi Arabia", start: 1932, end: 2025, lat: 24.0, lng: 45.0, rx: 8, ry: 8, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/沙特阿拉伯", summary: "阿拉伯半岛主要国家，以麦加、麦地那和石油资源闻名。" },
  { id: "turkey", name: "土耳其", en: "Turkey", start: 1923, end: 2025, lat: 39.0, lng: 35.0, rx: 7, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/土耳其", summary: "奥斯曼帝国后的共和国，连接欧洲与中东。" },
  { id: "egypt-modern", name: "埃及", en: "Egypt", start: 1922, end: 2025, lat: 27.0, lng: 30.0, rx: 5, ry: 7, sphere: "west-asia", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/埃及", summary: "现代埃及，延续尼罗河文明并在阿拉伯世界发挥重要影响。" },
  { id: "iraq-modern", name: "伊拉克", en: "Iraq", start: 1932, end: 2025, lat: 33.0, lng: 43.0, rx: 4, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/伊拉克", summary: "现代两河流域国家，承继美索不达米亚历史。" },
  { id: "israel", name: "以色列", en: "Israel", start: 1948, end: 2025, lat: 31.5, lng: 34.8, rx: 2, ry: 3, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/以色列", summary: "1948 年建立的现代国家，位于黎凡特地区。" },
  { id: "nigeria", name: "尼日利亚", en: "Nigeria", start: 1960, end: 2025, lat: 9.0, lng: 8.0, rx: 5, ry: 6, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/尼日利亚", summary: "西非人口大国，承继豪萨、约鲁巴与伊博等文明传统。" },
  { id: "south-africa", name: "南非", en: "South Africa", start: 1910, end: 2025, lat: -29.0, lng: 24.0, rx: 7, ry: 8, sphere: "africa", region: "southern-africa", wiki: "https://zh.wikipedia.org/wiki/南非", summary: "南部非洲现代国家，经历种族隔离与民主转型。" },
  { id: "indonesia", name: "印度尼西亚", en: "Indonesia", start: 1945, end: 2025, lat: -2.0, lng: 118.0, rx: 16, ry: 10, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/印度尼西亚", summary: "东南亚群岛国家，延续室利佛逝与满者伯夷等海上传统。" },
  { id: "philippines", name: "菲律宾", en: "Philippines", start: 1946, end: 2025, lat: 13.0, lng: 122.0, rx: 7, ry: 6, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/菲律宾", summary: "西太平洋群岛国家，融合马来、西班牙与美国影响。" },
  { id: "thailand", name: "泰国", en: "Thailand", start: 1782, end: 2025, lat: 15.5, lng: 101.0, rx: 5, ry: 5, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/泰国", summary: "却克里王朝以来的暹罗/泰国，长期保持独立。" },
  { id: "myanmar", name: "缅甸", en: "Myanmar", start: 1948, end: 2025, lat: 21.0, lng: 96.0, rx: 5, ry: 7, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/缅甸", summary: "独立后的缅甸，延续蒲甘与贡榜等王朝历史。" },
  { id: "united-kingdom", name: "英国", en: "United Kingdom", start: 1707, end: 2025, lat: 53.5, lng: -1.5, rx: 4, ry: 6, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/英国", summary: "由英格兰与苏格兰合并而成的联合王国，曾建立全球帝国。" },
  { id: "france-modern", name: "法国", en: "France", start: 1792, end: 2025, lat: 46.5, lng: 2.5, rx: 5, ry: 5, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/法国", summary: "法国大革命后的现代法国，深刻影响欧洲政治与文化。" },
  { id: "germany", name: "德国", en: "Germany", start: 1871, end: 2025, lat: 51.0, lng: 10.0, rx: 5, ry: 5, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/德国", summary: "德意志帝国统一后的现代德国，欧洲工业与思想中心之一。" },
  { id: "russia-modern", name: "俄罗斯", en: "Russia", start: 1991, end: 2025, lat: 58.0, lng: 90.0, rx: 22, ry: 13, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/俄罗斯", summary: "苏联解体后的俄罗斯联邦，横跨欧亚大陆。" },
  { id: "australia", name: "澳大利亚", en: "Australia", start: 1901, end: 2025, lat: -25.0, lng: 134.0, rx: 16, ry: 12, sphere: "oceania", region: "oceania", wiki: "https://zh.wikipedia.org/wiki/澳大利亚", summary: "大洋洲大陆国家，延续原住民传统并发展现代多元社会。" },
  { id: "new-zealand", name: "新西兰", en: "New Zealand", start: 1907, end: 2025, lat: -41.0, lng: 172.0, rx: 5, ry: 7, sphere: "oceania", region: "oceania", wiki: "https://zh.wikipedia.org/wiki/新西兰", summary: "南太平洋岛国，融合毛利人与欧洲移民文化。" },

  // 连续性与过渡期补充
  { id: "han-commanderies", name: "汉四郡", en: "Han commanderies in Korea", start: -108, end: 313, lat: 39.5, lng: 126.0, rx: 3, ry: 4, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/汉四郡", summary: "汉朝在朝鲜半岛北部设立的郡县，连接东北亚与中原行政体系。" },
  { id: "azuchi-momoyama", name: "安土桃山时代", en: "Azuchi–Momoyama period", start: 1573, end: 1603, lat: 35.0, lng: 136.0, rx: 4, ry: 5, sphere: "east-asia", region: "korea-japan", wiki: "https://zh.wikipedia.org/wiki/安土桃山时代", summary: "织田信长与丰臣秀吉主导的统一时期，连接战国与江户幕府。" },
  { id: "roman-egypt", name: "罗马与拜占庭埃及", en: "Roman and Byzantine Egypt", start: -30, end: 641, lat: 27.0, lng: 30.0, rx: 4, ry: 7, sphere: "west-asia", region: "egypt-north-africa", wiki: "https://zh.wikipedia.org/wiki/埃及行省", summary: "托勒密灭亡后的埃及行省，亚历山大城仍是地中海学术与贸易中心。" },
  { id: "colonial-north-america", name: "北美殖民地", en: "Colonial North America", start: 1607, end: 1776, lat: 38.0, lng: -80.0, rx: 10, ry: 8, sphere: "north-america", region: "north-america", wiki: "https://zh.wikipedia.org/wiki/北美殖民地", summary: "英、法、西在北美建立的殖民领地，后演变为美国和加拿大。" },
  { id: "colonial-south-america", name: "西属与葡属美洲", en: "Iberian America", start: 1532, end: 1822, lat: -18.0, lng: -60.0, rx: 18, ry: 18, sphere: "south-america", region: "south-america", wiki: "https://zh.wikipedia.org/wiki/拉丁美洲", summary: "西班牙与葡萄牙在美洲的殖民体系，独立运动后形成多个共和国。" },
  { id: "colonial-africa", name: "殖民时期非洲", en: "Colonial Africa", start: 1880, end: 1960, lat: 2.0, lng: 20.0, rx: 18, ry: 18, sphere: "africa", region: "central-africa", wiki: "https://zh.wikipedia.org/wiki/瓜分非洲", summary: "欧洲列强瓜分非洲的殖民时期，二战后各国相继独立。" },
  { id: "colonial-southeast-asia", name: "殖民时期东南亚", en: "Colonial Southeast Asia", start: 1511, end: 1945, lat: 2.0, lng: 110.0, rx: 14, ry: 11, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/东南亚历史", summary: "葡萄牙、荷兰、英国、法国与西班牙在东南亚的殖民与贸易网络。" },
  { id: "zagwe", name: "扎格维王朝", en: "Zagwe dynasty", start: 900, end: 1270, lat: 11.0, lng: 39.0, rx: 5, ry: 6, sphere: "africa", region: "east-africa", wiki: "https://zh.wikipedia.org/wiki/扎格维王朝", summary: "埃塞俄比亚高原基督教王朝，以拉利贝拉岩石教堂闻名。" },
  { id: "aymara-kingdoms", name: "艾马拉诸王国", en: "Aymara kingdoms", start: 1150, end: 1470, lat: -16.0, lng: -69.0, rx: 5, ry: 5, sphere: "andes", region: "andes", wiki: "https://zh.wikipedia.org/wiki/艾马拉人", summary: "的的喀喀湖周边的高原王国，延续蒂亚瓦纳科传统，后并入印加。" },

  // 现代国家补充：进一步充实十九至二十一世纪的世界地图
  { id: "italy", name: "意大利", en: "Italy", start: 1861, end: 2025, lat: 42.5, lng: 12.5, rx: 4, ry: 5, sphere: "europe", region: "western-europe", wiki: "https://zh.wikipedia.org/wiki/意大利", summary: "统一后的现代意大利，延续罗马与文艺复兴传统。" },
  { id: "greece-modern", name: "希腊", en: "Greece", start: 1832, end: 2025, lat: 38.0, lng: 23.0, rx: 4, ry: 4, sphere: "europe", region: "mediterranean", wiki: "https://zh.wikipedia.org/wiki/希腊", summary: "现代希腊国家，延续古希腊与拜占庭文明记忆。" },
  { id: "poland-modern", name: "波兰", en: "Poland", start: 1918, end: 2025, lat: 52.0, lng: 19.0, rx: 4, ry: 5, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/波兰", summary: "一战后重建的波兰共和国，后经历二战与东欧剧变。" },
  { id: "ukraine", name: "乌克兰", en: "Ukraine", start: 1991, end: 2025, lat: 49.0, lng: 31.0, rx: 6, ry: 6, sphere: "europe", region: "eastern-europe", wiki: "https://zh.wikipedia.org/wiki/乌克兰", summary: "苏联解体后独立的东欧国家，延续基辅罗斯以来的历史。" },
  { id: "malaysia", name: "马来西亚", en: "Malaysia", start: 1957, end: 2025, lat: 4.0, lng: 102.0, rx: 5, ry: 5, sphere: "southeast-asia", region: "islands-sea", wiki: "https://zh.wikipedia.org/wiki/马来西亚", summary: "马来半岛与婆罗洲北部的现代联邦，延续马六甲贸易传统。" },
  { id: "cambodia", name: "柬埔寨", en: "Cambodia", start: 1953, end: 2025, lat: 12.5, lng: 105.0, rx: 4, ry: 4, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/柬埔寨", summary: "现代柬埔寨，延续高棉文明与吴哥遗产。" },
  { id: "laos", name: "老挝", en: "Laos", start: 1953, end: 2025, lat: 18.0, lng: 102.5, rx: 4, ry: 5, sphere: "southeast-asia", region: "mainland-sea", wiki: "https://zh.wikipedia.org/wiki/老挝", summary: "中南半岛内陆国家，延续澜沧王国传统。" },
  { id: "syria", name: "叙利亚", en: "Syria", start: 1946, end: 2025, lat: 35.0, lng: 38.0, rx: 4, ry: 5, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/叙利亚", summary: "黎凡特地区现代国家，承继大马士革与阿勒颇历史。" },
  { id: "jordan", name: "约旦", en: "Jordan", start: 1946, end: 2025, lat: 31.0, lng: 36.0, rx: 4, ry: 4, sphere: "west-asia", region: "middle-east", wiki: "https://zh.wikipedia.org/wiki/约旦", summary: "现代约旦哈希姆王国，境内拥有佩特拉等古代遗产。" },
  { id: "ethiopia-modern", name: "埃塞俄比亚", en: "Ethiopia", start: 1995, end: 2025, lat: 9.0, lng: 39.0, rx: 6, ry: 7, sphere: "africa", region: "east-africa", wiki: "https://zh.wikipedia.org/wiki/埃塞俄比亚", summary: "现代埃塞俄比亚联邦，延续阿克苏姆与所罗门王朝传统。" },
  { id: "kenya", name: "肯尼亚", en: "Kenya", start: 1963, end: 2025, lat: 0.0, lng: 38.0, rx: 5, ry: 6, sphere: "africa", region: "east-africa", wiki: "https://zh.wikipedia.org/wiki/肯尼亚", summary: "东非现代国家，印度洋贸易与内陆文明的交汇地。" },
  { id: "ghana-modern", name: "加纳", en: "Ghana", start: 1957, end: 2025, lat: 8.0, lng: -1.0, rx: 4, ry: 5, sphere: "africa", region: "west-africa", wiki: "https://zh.wikipedia.org/wiki/加纳", summary: "西非现代国家，国名承继中世纪加纳帝国。" },
  { id: "drc", name: "刚果民主共和国", en: "Democratic Republic of the Congo", start: 1960, end: 2025, lat: -3.0, lng: 23.0, rx: 8, ry: 8, sphere: "africa", region: "central-africa", wiki: "https://zh.wikipedia.org/wiki/刚果民主共和国", summary: "刚果河流域现代大国，延续刚果王国与卢巴等传统。" },
  { id: "peru", name: "秘鲁", en: "Peru", start: 1821, end: 2025, lat: -10.0, lng: -75.0, rx: 7, ry: 7, sphere: "south-america", region: "south-america", wiki: "https://zh.wikipedia.org/wiki/秘鲁", summary: "南美洲西部国家，延续印加与安第斯文明传统。" },
  { id: "chile", name: "智利", en: "Chile", start: 1818, end: 2025, lat: -35.0, lng: -71.0, rx: 4, ry: 14, sphere: "south-america", region: "south-america", wiki: "https://zh.wikipedia.org/wiki/智利", summary: "南美洲西南部狭长国家，连接太平洋与安第斯地区。" },
  { id: "venezuela", name: "委内瑞拉", en: "Venezuela", start: 1811, end: 2025, lat: 7.0, lng: -66.0, rx: 5, ry: 5, sphere: "south-america", region: "south-america", wiki: "https://zh.wikipedia.org/wiki/委内瑞拉", summary: "南美洲北部国家，曾是大哥伦比亚的一部分。" },
  { id: "cuba", name: "古巴", en: "Cuba", start: 1902, end: 2025, lat: 21.5, lng: -79.0, rx: 5, ry: 3, sphere: "north-america", region: "north-america", wiki: "https://zh.wikipedia.org/wiki/古巴", summary: "加勒比岛国，融合原住民、非洲与西班牙文化。" },
  { id: "pakistan", name: "巴基斯坦", en: "Pakistan", start: 1947, end: 2025, lat: 30.0, lng: 69.0, rx: 7, ry: 6, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/巴基斯坦", summary: "南亚现代国家，境内延续印度河文明遗产。" },
  { id: "bangladesh", name: "孟加拉国", en: "Bangladesh", start: 1971, end: 2025, lat: 23.7, lng: 90.0, rx: 4, ry: 4, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/孟加拉国", summary: "恒河与布拉马普特拉河三角洲国家，延续孟加拉文明。" },
  { id: "nepal", name: "尼泊尔", en: "Nepal", start: 1768, end: 2025, lat: 28.0, lng: 84.0, rx: 3, ry: 5, sphere: "south-asia", region: "india", wiki: "https://zh.wikipedia.org/wiki/尼泊尔", summary: "喜马拉雅山南麓王国，后转为联邦共和国。" },
  { id: "kazakhstan", name: "哈萨克斯坦", en: "Kazakhstan", start: 1991, end: 2025, lat: 48.0, lng: 67.0, rx: 14, ry: 9, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/哈萨克斯坦", summary: "中亚最大国家，延续哈萨克草原与丝路传统。" },
  { id: "uzbekistan", name: "乌兹别克斯坦", en: "Uzbekistan", start: 1991, end: 2025, lat: 41.0, lng: 64.0, rx: 6, ry: 6, sphere: "steppe", region: "central-asia", wiki: "https://zh.wikipedia.org/wiki/乌兹别克斯坦", summary: "河中地区现代国家，境内有撒马尔罕与布哈拉等古城。" }
];
