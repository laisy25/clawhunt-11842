# 参考成品

## 运行

不需要安装、不需要构建。用近期桌面 Chromium 直接打开 `reference/index.html`（或拖进浏览器）。

```
reference/
  index.html
  styles.css
  src/tide.js      纯 PCHIP / 水域映射 / 潮窗判断
  src/scene.js     手绘 SVG 图层、线抖、天光、潮线
  src/app.js       状态、控件、自动行程、无障碍、条带图
  data/tide.js     tide.csv 的离线编译结果
  data/species.js  species.json 的离线编译结果
```

也可以从仓库根执行：

```sh
python -m http.server 8043 --bind 127.0.0.1
```

然后打开 `http://127.0.0.1:8043/reference/`。页面没有 `fetch`，两种启动方式都不需要网络。

## 操作

- 拖动下方时间滑块，或在聚焦后用 ←/→、Home、End；默认 18:15。
- 「低潮 18:00」「高潮 12:00」来自 `tide.csv` 的实际极值，不是写死的按钮文案。
- 「随潮」从当前时刻以 2 秒 = 1 小时走向 23:00；从 05:00 开始的完整行程是 36 秒。任何手动操作立即暂停自动。
- 选择右侧任一物种，可看它的潮窗、图版编号、说明与当前状态。
- 系统的 `prefers-reduced-motion` 打开时，环境循环、线抖与自动播放停止，自动按钮禁用；手动潮时仍然有效。

## 数据口径

`materials/tide.csv` 是唯一潮位真源。`materials/build_data.py` 把它编译为 `data/tide.js`；参考页只读编译结果，不读网络。`src/tide.js` 在运行时用 Fritsch–Carlson PCHIP 对表格插值，15 分钟步长；潮线 `y = 900 − 190 × (h − 0.35)`，图版坐标 800×1000。物种规则与文案来自 `materials/species.json`。

## 图版渲染模式

`index.html?plate=1` 是给 `materials/reference/render_reference.py` 的图版模式：它隐藏页外 UI，只保留 800×1000 的画面。访客不需要使用它。导出参考板时设置 800×1000 视口并等待约 0.8 秒，让 CSS 淡出完成。

## 测试与证据

从仓库根：

```sh
python -m pytest -q
```

测试需要 `pytest` 与 `playwright`（见根 `requirements.txt`），并使用本机 Chromium/Firefox；参考页运行本身不需要 Python 包。测试在离线上下文中以 `file://` 打开参考页，另有一个 Firefox 冒烟、一个真实 36 秒自动行程和 reduced-motion 上下文。证据见 `evidence/`。

## 浏览器范围

目标浏览器是 Chromium（全量测试）与 Firefox（冒烟）。Safari/WebKit 与真机不在承诺范围内；不同操作系统如果缺少楷体，标题会按 CSS 回退到本机衬线体。参考页不打包字体文件。
