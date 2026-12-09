# 文明图谱数据核查报告

核对日期为 2026 年 12 月 9 日。全量检查覆盖原始编号、记录增删、日期、关系引用、每个疆界的年代归属，以及浏览器实际使用的几何数据。历史文献复核集中在下列疑点和重点分期。未逐条以独立历史文献考证所有政权，也未把每条边线和原始历史地图人工叠对。

## 数据从哪里来

**Seshat Global History Databank。** 逐页读取政权、地区、宏观地区、前身和后继五个接口，按主键比较对象的全部字段。相对改版前的 864 条，新增 23 条、撤下 3 条、另有 34 条同编号记录发生变化，得到 884 条。地区 58 条、宏观地区 11 条，内容与原快照相同。前身关系由 454 条变为 456 条。后继仍为 458 条，其中 1 条内容变化。官方当前条款将公开数据列为 CC BY-SA 4.0，项目已更新署名与许可。原始快照保留在仓库中，编辑校订只作用于展示层。[政权 API](https://seshat-db.com/api/core/polities/) · [公开数据条款](https://seshat-db.com/terms/current/) · [逐表增删改编号](../data/verification.json)

**Cliopatria。** 从旧版 v0.1.1 更新至 v0.2.2，发布于 2026 年 11 月 25 日。该版的发布说明列出了 138 个政权的年代修改、28 个改名、34 个新增政权和马六甲缺失图形的恢复。固定标签提交为 `04b4e06bb4cce4f4834a057efbd23d4453619256`。下载包 SHA-256 为 `20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003`。共读入 13,246 行，其中 12,869 行为政权疆界，377 行是关系图层。行号指该版本 GeoJSON 的 features 数组，从 1 开始。图形由间隔不等的历史底图采样，FromYear、ToYear 均含端点。[固定发布版](https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/v0.2.2) · [数据论文](https://doi.org/10.1038/s41597-025-04516-9)

**Natural Earth。** 采用 v5.1.2 的 1∶1.1 亿底图。原库存陆地文件的 127 个几何要素与此版本一致。本版另比对并加入 13 个河流要素、24 个湖泊要素。现代海岸线与现代水系仅供方位参照。三个原文件分别做 SHA-256 核验。[固定源文件](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson) · [公有领域使用条款](https://www.naturalearthdata.com/about/terms-of-use/) · [校验值](../data/verification.json)

**中文译名。** 884 条政权与文化记录都有中文标题。疆界表的 1,594 种原题与来源编号组成 1,633 组对应关系，均有简体中文译名。译表参考维基数据的 1,447 个中文标签，并依据图题、年代及指代对象作校订。秦末的齐国和五代的岐国在原图中都叫 Qi Kingdom，两者分别保留。图录可用中文、原文或政权资料编号检索。来源拼写、考古分期代号和原始键保存在档案的“原文与编号”。[政权与文化译名](../data/editorial-names.json) · [疆界原题译名](../data/boundary-names.zh.json) · [维基数据标签快照](../data/wikidata-labels.json) · [维基数据许可](https://www.wikidata.org/wiki/Wikidata:Licensing)

部分小区域和考古分期采用中文音译。第 52 号以音译“莫纳格里略文化”收录。第 671 号的短原名是 Foys，来源编号及记录内容指向达荷美王国。第 482 号的 D of E 据原条目的巴比伦背景和年代译为“巴比伦埃王朝”。[第 52 号记录](https://seshat-db.com/core/polity/52) · [第 671 号记录](https://seshat-db.com/core/polity/671) · [第 482 号记录](https://seshat-db.com/core/polity/482) · [巴比伦王朝纪年](https://catalogimages.wiley.com/images/db/pdf/9781405188982.excerpt.pdf#page=12)

## 年代、名称与挂接

旧构建中有 6,371 段已挂接疆界，其中 787 段与所挂中文条目的所有资料时段均无交集。原算法会忽略名称中的方位、早晚期和体制词，也会按面积挑选同年最大地块。同年无交集的挂接本就可能被前端过滤。这个数统计的是数据关系缺陷。另有 181 条 Seshat 记录被归入以地区命名的兜底条目。新版使用稳定编号逐条保留原名、区域、原始起止年，只有明确的分期进入同一份档案。时间轴现覆盖前 13600 年至 2026 年，保留史前考古分期、跨纪元顺序和资料空档。

每行疆界须与 Seshat 原始 ID 一致，再求原图适用期、该记录原始期与编辑分期的交集。7,979 行至少有一部分可关联，其中 437 行只有部分年份重合。其余 4,890 行中，4,718 行上游没有提供 Seshat ID，117 行带有当前快照中找不到的 ID，55 行与对应记录的有效年份完全无交集。无归属的有效时段可独立显示，并保留原图名称、编号、QID 和行号。受明确年代校订排除的时段仅收入审计清单。每个原表政权行的所有时间片均已做首尾核对，整段无重复、无遗漏。[逐行索引](../data/boundary-index.json) · [例外与校订清单](../data/audit.json)

2024 年是这版疆界数据的最后一年。2025、2026 年共用 2024 年的 206 个条目和 196 行原图，涉及 194 个带疆界的条目。图面、标签、按年图录、位置与来源详情使用同一参考年份。年份控件与分享链接保留读者选定的年份。快照沿用不代表对 2025 或 2026 年疆界变化的重新调查。

- **北宋与南宋。** Seshat 第 425 号为 960–1127 年，第 426 号为 1127–1279 年。1127 年列出两条资料。1000 年的北宋区域来自 Cliopatria 第 3877 行，原图适用 990–1039 年。汴京为单独标出的都城。临安的都城标注自 1138 年起显示。都城坐标借今城区近似定位。[北宋分期](https://www.metmuseum.org/essays/northern-song-dynasty-960-1127) · [南宋分期](https://www.metmuseum.org/essays/southern-song-dynasty-1127-1279) · [临安定都年代](https://whc.unesco.org/uploads/nominations/1334.pdf#page=194)
- **党项与大瞿越。** 公元 1000 年，Cliopatria 第 3883 行题为 Western Xia，第 3828 行题为 Đại Việt。地图分别显示“党项政权”和“大瞿越”，保留图幅原题。1038 年显示西夏。1054 年更名后显示大越。[故宫博物院 · 西夏](https://www.dpm.org.cn/building/talk/251780.html) · [越南人民军第二军区 · 大瞿越国号](https://baoqk2.mod.gov.vn/ky-niem-1050-nam-nha-nuoc-dai-co-viet-968-2018-nha-nuoc-dai-co-viet-968-1054-trong-tien-trinh-lich-su-dan-toc/)
- **犹太与古印度。** 第 110 号 Yehuda 记载前 141 至前 63 年，描述从西蒙·塔西起的政权，旧译指向更早的犹大王国。现显示“哈斯蒙尼时期的犹太”。第 384 号 Mahajanapada era 现译“古印度十六大国时期”。[Seshat 第 110 号](https://seshat-db.com/core/polity/110) · [印度大学教材](https://ebooks.inflibnet.ac.in/icp01/chapter/mahajanapadas-rise-of-magadha-nandas-invasion-of-alexander/)
- **柬埔寨的考古分期。** 第 35、36 号原名分别为 Bronze Age Cambodia、Iron Age Cambodia。两条现分别显示“柬埔寨青铜时代”“柬埔寨铁器时代”。[第 35 号](https://seshat-db.com/core/polity/35) · [第 36 号](https://seshat-db.com/core/polity/36)
- **克什米尔王朝。** 第 395 号卡尔科塔王朝记到 1339 年，第 398 号优钵罗王朝已从 855 年开始。依克什米尔史研究，以约 855 年作为展示的交替年。Cliopatria 第 3018 行尾部的 856–859 年进入校订清单。原图行与原始起止年均保留。[第 395 号](https://seshat-db.com/core/polity/395) · [《古代克什米尔的艺术与建筑》](https://pahar.in/pahar/Books%20and%20Articles/Indian%20Subcontinent/1989%20Art%20and%20Architecture%20of%20Ancient%20Kashmir%20ed%20by%20Pal%20s.pdf#page=50)
- **建国时间与采样时间。** 中华民国、中华人民共和国、苏联及伊朗伊斯兰共和国的展示起年分别为 1912、1949、1922、1979。对应的 Seshat 原始起年为 1913、1950、1918、1980。档案并列两组年份，早于来源范围的年份不会借用该记录的地点或疆界。[中国历史纪年简表](https://www.locpg.gov.cn/zggq/2014-01/04/c_125956418.htm) · [联合国数字图书馆](https://digitallibrary.un.org/record/1308041) · [《伊朗百科全书》](https://www.iranicaonline.org/articles/iran-ii2-islamic-period-page-6/)
- **马六甲的重复记录。** 第 235 号写作 1270–1415 年，第 383 号写作 1396–1511 年，两条英文名完全相同。马六甲建城通常定在约 1400 年。第 235 号保存在图录的“年代待核”档案，地图使用有依据的记录。[第 235 号](https://seshat-db.com/core/polity/235) · [第 383 号](https://seshat-db.com/core/polity/383) · [OpenStax 世界史](https://openstax.org/books/world-history-volume-2/pages/2-2-the-malacca-sultanate)
- **安哥拉与北马其顿。** 2024 年原图仍沿用两个旧国名。安哥拉于 1992 年改称安哥拉共和国，北马其顿于 2019 年更名。展示按改名年份分期，原题译名与原文仍列在各自档案中。[商务部 · 安哥拉国家概况](https://ao.mofcom.gov.cn/aglgk/art/2024/art_dd10c2179ee94d3eb2f04968732f0b01.html) · [联合国会员国记录](https://www.un.org/en/about-us/member-states/yugoslavia)

## 地图几何与其余疑点

旧版 78,414 个多边形环中，12,949 个在简化后不足四个位置或不足三个不同顶点。新版在简化时保留拓扑，对量化后的坐标再作有效性判断。极小的形状可使用更高精度或保留原坐标。上游有 15 行需要几何修复，行号均已记录。对实际分发的 88 个数据块解码后，检查了 11,188 个不同几何和 102,484 个环的闭合、坐标范围、有效性与正面积。上述检查验证绘制结构，疆域的历史解释仍取决于底图与研究依据。[几何构建脚本](../scripts/build_geometry.py) · [独立验证脚本](../scripts/verify_geometry.py)

- 508 条 Seshat 记录没有可用的 NGA 坐标。若当年没有可信疆界，档案会说明“仅有文字与年代”，地图不会在地区中心生成推测点。571 条原始记录至少关联到一行有效疆界。
- 圣基茨岛原表第 12906 行的多边形覆盖西经约 64.75° 的圣克罗伊岛。美国地质调查局列圣基茨岛为北纬 17.33°、西经 62.75°。显示轮廓取自 Natural Earth 5.1.2 的 1∶5000 万国界图层，在 `ADM0_A3=KNA` 的要素中取包含该位置的岛。原图行号、几何编号和年代均可溯源，校订文件附固定底图的校验值。[两岛位置](https://pubs.usgs.gov/pp/pp1590/pdf/Locator.pdf#page=13) · [原版底图](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_admin_0_countries.geojson) · [校订轮廓](../data/boundary-corrections.json)
- 第 615 号诺克文化的原始终年为 0。该条是公元前分期，显示至前 1 年，原值仍可查。第 785 号卡西姆王朝含占位符 XXXXXXX，保留原文并标出待核状态。[诺克记录](https://seshat-db.com/core/polity/615) · [卡西姆记录](https://seshat-db.com/core/polity/785)
- 前身、后继共 914 行。375 行目标未唯一解析，3 行缺少来源政权，1 行带不确定或争议标记。这 379 行保存在清单中。图上只展示可追到唯一记录且未带上述限定的关系。
- 可用性在 `file://` 下断网复测，覆盖 1440、1280、390 和 320 像素宽度，以及图面、标签和都城点击、搜索、源记录展开、时间轴跨纪元和手机触控。历史边界本身随底图取样变化，在相邻年份反复出现同一轮廓属于预期表现。

审计清单含每个例外对应的原始行号、Seshat 键、年份、原因和关系方向。快照差异含新增、移除、发生变化的记录编号，便于下次换版复查。[逐项 JSON](../data/audit.json) · [各版差异](../data/verification.json) · [源快照 SHA-256](../data/snapshot-sha256.json)
