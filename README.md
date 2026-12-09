# 文明图谱 · Civilization Atlas

可离线打开的中文历史地图集。初始视野为公元 1000 年的东亚。点击北宋疆域、名称或汴京都能进入同一份档案，查看 Seshat 的原始分期、Cliopatria 的地图行号和当年采用的名称。

## 浏览地图

- 双击 `index.html`。地图、检索、时间轴和档案均在本地运行。原始机构网页和延伸阅读链接需要联网。
- 点击年份可输入精确年代，公元前用负数。时间轴支持逐年移动、跨百年移动、历史节点和每次十年的播放。公元前 1 年与公元 1 年相邻。
- 地图和图录均以中文显示名称。可以用中文、来源原名或政权资料编号搜索，也可限定年份和来源。在条目档案中展开“地图依据”下的“原文与编号”，可复核来源拼写和原始键。在分期交替年，档案会列出当年的所有同组记录。
- 2025、2026 年沿用 2024 年的完整地图。两个年份各显示 206 个条目，其中 194 个有疆界。地图和当年图录标明引用年份，档案保留各幅原图的实际起止年。其他历史时段的资料空档照原样显示。
- 在世界全图点击地区名称，可以列出当地同年收录的条目，再定位到所选政权。
- 地块表示当期有参考疆界。圆点是 Seshat 的自然地理采样区（NGA）。菱形是经过单独校订的都城，按今城区近似定位。手机上点击“档案”可直接翻到条目。
- “资料来源”说明地图的证据范围，提供核查报告、逐项审计清单和源文件校验值。

## 本版数据

2026 年 12 月 9 日核对了 Seshat 五个公开接口、Cliopatria v0.2.2、Natural Earth v5.1.2 与 Wikidata 中文检索名。884 条 Seshat 政权及文化记录全部保留。12,869 行 Cliopatria 政权疆界中，7,979 行在部分或全部年份有同编号的 Seshat 记录。两套来源的空档、独立地图条目和待核记录分别处理。[核查报告](docs/data-audit.md) · [快照变更与版本](data/verification.json) · [逐项清单](data/audit.json)

## 源码与复现

运行站点只需静态文件。页面控制在 `app.js`，地图、时间控件、图录和来源页位于 `ui/`。资料与地图通过稳定标识符关联。历史分期规则在 `scripts/canonical.mjs`，带出处的校订在 `scripts/editions.mjs`。政权与文化按来源记录键配置中文名，疆界按原题及必要的维基数据编号确定译名。构建会检查每条记录的中文名。世界底图随页面加载，历史疆界按参考年份从 `geometry/` 读取。[政权与文化译名](data/editorial-names.json) · [疆界原题译名](data/boundary-names.zh.json) · [位置校订](data/boundary-corrections.json)

用 Node.js 20 或更新版本从仓库内的固定快照重建条目和审计清单。

```sh
node scripts/transform_seshat.mjs
node --test scripts/atlas.test.mjs scripts/check-data.test.mjs
```

从原始数据重新制作疆界需要 Python 3.11 或更新版本和 Shapely 2.1.2。压缩包约 45 MiB，脚本先校验 SHA-256，再以保留拓扑的方式简化。下列命令在仓库根目录运行。

```sh
python -m pip install shapely==2.1.2
curl -L --fail -o data/cliopatria-v0.2.2.zip https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/v0.2.2/cliopatria.geojson.zip
python scripts/build_geometry.py data/cliopatria-v0.2.2.zip
python scripts/verify_geometry.py
node scripts/transform_seshat.mjs
```

`python scripts/build_basemap.py` 从固定版本重建海岸线及水系。使用 `--sources 路径` 可以指定已有的三个 Natural Earth 原文件。`node scripts/fetch_seshat.mjs --out 路径` 将五个实时接口另存供比较。`python scripts/fetch_labels.py` 按地图的原始 QID 更新中文标签。换版时应核对源文件差异，并更新 `data/verification.json` 和 `data/snapshot-sha256.json` 后再编译。

浏览器回归测试使用 Playwright 和 Chromium，从 `file://` 在断网环境测试桌面与手机。可用 `ATLAS_BROWSER` 指定现有 Chromium 路径。

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/browser_test.py
```

## 署名与许可

项目代码由 waynegeng 发布，适用 MIT。Leaflet 1.9.4 使用 BSD 2-Clause。[项目许可](LICENSE) · [Leaflet 许可](vendor/Leaflet-LICENSE.txt)

政权和分期采用 Seshat Global History Databank 的公开数据。本项目对数据进行了翻译、分期校订和重新编排。相关衍生数据按 CC BY-SA 4.0 分发。[Seshat 数据库](https://seshat-db.com/) · [当前数据条款](https://seshat-db.com/terms/current/) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

疆界来自 James Bennett 等人的 Cliopatria，本项目做了时间区间求交、几何修复、简化与编码。原始疆界按 CC BY 4.0 发布。Natural Earth 地理数据属于公有领域，Wikidata 结构化标签以 CC0 发布。[Cliopatria 数据论文](https://doi.org/10.1038/s41597-025-04516-9) · [Cliopatria 许可](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/v0.2.2/LICENSE.md) · [Natural Earth 条款](https://www.naturalearthdata.com/about/terms-of-use/) · [Wikidata 条款](https://www.wikidata.org/wiki/Wikidata:Licensing)
