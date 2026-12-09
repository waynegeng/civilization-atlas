# 文明图谱 · 人类文明史时间地图

**Civilization Atlas** · by [waynegeng](https://github.com/waynegeng)

这是一个以世界地图为主体的文明史探索页面：

- 鼠标滚轮缩放地图，低比例自动聚合为文明圈，高比例显示具体政权；
- 右侧纵向时间轴可拖动、点击，筛选当前年代；
- 时间轴左侧提供当前时代特征与关键词说明；
- 点击地图上的地块、地点或名称打开简介。文明圈的成员列表可以直接定位到当年的政权，详情里保留中文维基百科链接；
- 点击当前年份可输入精确年代，公元前用负数。时间轴上的事件名和事件选择框都能直接定位，键盘方向键逐年移动，Page Up / Page Down 跨越百年；
- 地图底图与界面库已本地化，可离线打开；仅维基百科链接需要联网。

当前数据由 Seshat Global History Databank（CC BY-NC-SA）作为事实基础，再通过本地中文映射层
归并到中文维基百科词条上。细分政权会合并为统一的中文实体，并保留其时间切片与前身/后继关系。
高比例尺下的历史边界来自 Cliopatria（CC BY 4.0），按 SeshatID 与名称回退匹配到同一批中文实体，
并在本地做了逐时间段去重与 Douglas-Peucker 简化。

底图使用 Natural Earth 110m 陆地块（公有领域），Leaflet 已放置于 `vendor/`，无需在线瓦片服务。

地图按所选年份匹配 Seshat 的具体记录。弹窗中的“资料时段”指当前条目或分期覆盖的年份，展开后可以看到原始名称和起止年。北宋与南宋等分期使用当时的名称，交替年可查看两条记录。蒙古高原分别收录早期蒙古诸部、蒙古帝国和元以后蒙古诸部，1206 年切换到帝国。公元前 221 年从秦国切换为秦朝。[中国历代年表](https://www.metmuseum.org/toah/hd/chem/hd_chem.htm)

当年有 Cliopatria 疆界时显示地块，只有地点资料时显示圆点。空白处可能缺少记录。地图上的计数表示资料覆盖情况，记录结束后停止显示。

## 数据管道

1. 抓取原始数据：

   ```powershell
   node scripts/fetch_seshat.mjs
   ```

2. 获取 Cliopatria 历史边界（原始数据约 197 MB，未纳入仓库）：

   ```powershell
   curl.exe -L --fail --retry 5 -o "data\cliopatria-release.zip" "https://zenodo.org/api/records/14599720/files/Seshat-Global-History-Databank/cliopatria-v0.1.1.zip/content"
   Expand-Archive -LiteralPath "data\cliopatria-release.zip" -DestinationPath "data\cliopatria-release" -Force
   Expand-Archive -LiteralPath "data\cliopatria-release\Seshat-Global-History-Databank-cliopatria-292742b\cliopatria.geojson.zip" -DestinationPath "data\cliopatria-inner" -Force
   Move-Item -LiteralPath "data\cliopatria-inner\cliopatria_polities_only.geojson" -Destination "data\cliopatria_polities_only.geojson" -Force
   ```

3. 生成前端数据：

   ```powershell
   node --max-old-space-size=4096 scripts/transform_seshat.mjs
   ```

   产物为 `seshat_history_data.js`（前端直接加载）。中文名、维基链接、文明圈与区域聚合规则
   位于 `scripts/canonical.mjs`。脚本同时读取 `data/cliopatria_polities_only.geojson`
   （Cliopatria 的 POLITY 边界数据，需预先放置）。

   离线底图由 `data/ne_110m_land.geojson` 转为 `world_land.js` 加载。

打开 `index.html` 即可使用。

运行 `node --test scripts/atlas.test.mjs` 可核对政权分期、资料空档、简版数据和跨地块标注。

## 许可

- 本项目代码采用 [MIT License](LICENSE)，版权归 waynegeng 所有。
- 事实数据来源 Seshat Global History Databank，许可为 CC BY-NC-SA。
- 历史边界来源 Cliopatria，许可为 CC BY 4.0。
- 底图 Natural Earth 110m 陆地块为公有领域。
