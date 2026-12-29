# 输入素材

这一目录是做题者的输入，也是参考成品的数据源。

| 文件 | 内容 |
|---|---|
| `reference/plate-0500.png` | 800×1000 风格参考：05:00 晨间、低潮线 |
| `reference/plate-1200.png` | 800×1000 风格参考：12:00 午间、高潮线 |
| `reference/plate-style.png` | 800×1000 风格板：五色、线抖、图版范围与四时 |
| `reference/style-board.html`、`render_reference.py` | 风格板源文件与三张参考板的复现脚本（需要 Playwright/Chromium） |
| `tide.csv` | 37 行合成潮位，05:00–23:00，每 30 分钟，单位 m |
| `generate_tide.py` | 潮位唯一生成公式；无随机源，保留两位小数 |
| `species.json` | 六种生物的编号、潮窗、说明、图版坐标与不活动时策略 |
| `build_data.py` | 把 CSV / JSON 编译进 `reference/data/*.js` 的离线数据；无运行时 fetch |
| `art-direction.md` | 视觉、线条、纸纹、版式与动作规格 |
| `scene-spec.json` | 机器可读的画布、潮线、四时、自动行程与响应式规格 |

## 数据边界

潮位是 **合成数据**，不是任何真实潮汐站、真实日期或真实地点的记录。公式只用于生成一张前后一致的 37 行表格；不要把表格当作可查询的海洋数据。物种名是常见名，但“潮窗”是这家虚构展陈的演示设定，不是物种鉴定、保护或科研结论。

## 复现

```sh
# 1) 重建 CSV
python materials/generate_tide.py
# 2) 编译为参考页可直接读取的 JS
python materials/build_data.py
# 3) 重新生成三张 800×1000 参考板
python materials/reference/render_reference.py
```

参考板全部由本仓库的参考实现与 `style-board.html` 生成，未使用照片或第三方插画。参考成品、参考板和文档的 CC BY 4.0 覆盖训练、评测、改写与再分发，详见 `SOURCES.md` 与 `LICENSE-CONTENT.md`。
