# 视觉复核记录

- 复核对象：`reference/` 的最终截图（`evidence/screenshots/`）与 `materials/reference/` 三张 800×1000 参考板。
- 复核日期：2026-12-29（Asia/Shanghai）。
- 复核人：本包 AI 作者（DeepSeek）。这是一份作者自检，不是独立人类插画/动效评审，也不代替买方的专业审看。
- 参考环境：Chromium 151，1440×900、1024×768、390×844；离线上下文；系统楷体/衬线回退。

## 结论

按 `rubric/RUBRIC.md` 的 V1–V8 字面条件，本包作者判定全部为“是”。F/Q/S 的自动项在 `evidence/tests.txt` 中由 pytest 复核。

## 逐项

| ID | 复核 | 依据 |
|---|---|---|
| V1 | 是 | `desktop-1815.png`：题、图版、物种栏三栏；图版是最大块。`test_no_horizontal_overflow_at_three_breakpoints` 在 1440×900 断言 `scrollHeight ≤ 900`。 |
| V2 | 是 | `desktop-1815.png` 与 `desktop-1200.png`：图版有 1–6 的圆形编号；低潮时 1–5 可见、6 以 0.4 透明度留在水边，高潮时 1–5 降墨、6 活动。潮窗窗口内六种都能在右栏按编号定位；390×844 下另见 `#plate-legend`（编号 1–6 → 物种栏 01–06、标尺 0.5–2.0 m），解决缩放后图版内小字不可读的问题。 |
| V3 | 是 | `test_three_line_boil_variants_and_cadence` 验证三套 `#ink-0/1/2` 与 6.5 fps 轮换；`scene.js` 以三套三帧轮廓绘制，纸纹不参与逐帧滤镜；低动效停在帧 0。 |
| V4 | 是 | 五色见 `plate-style.png`；`#plateGrain`/`#pageGrain` 为静态滤镜；`fillPath(...offprint...)` 产生 1.6/1.15 单位错位；无照片、外部 SVG/PNG、字体文件或 CDN。 |
| V5 | 是 | `desktop-0500/1200/1800/2300.png` 四时；`test_four_light_phases_and_lamp` 检查 `dawn/day/dusk/night`、窗灯与月亮；`test_lamp_boundaries_are_strict` 复核 06:30/16:45 两个边界为“灭”，前一分钟仍亮。 |
| V6 | 是 | `egret-head`、`hermit-walk`、`fish-school` 的浏览器计算动画名分别为 `egret-peck`、`hermit-walk`、`fish-swim`；DOM 中 `.anemone-tentacles` 4 组、`.kelp-a`/`.kelp-b` 各 4 组、`.wave-v` 3 组，计算动画为 `anemone-breathe`/`kelp-sway`/`kelp-sway-b`/`wave-drift`。高/低潮截图中白鹭与梭鱼按潮窗退场；海葵触手与两组水草均为慢循环。 |
| V7 | 是 | 四张三尺寸截图与 `test_waterline_line_label_and_scale_move`：潮线随 h 移动，水位 y 与公式一致，三套波纹切换并慢漂移（`alternate`，无循环末回跳），潮池在低潮露出、高潮被覆盖。 |
| V8 | 是 | `#page-title` 文本“潮线以上”；图版左上有 `TIDAL PLATE / 03`；左侧读数区、紧邻滑块上方的 `#tide-ribbon` 有 37 个点与铜鱼；四时读数与图版标尺随潮时变化；图版内小字加纸色描边，夜间可读。 |

## 设计上的已知限制

- 图版是**矢量手绘风格**，不是逐张扫描的纸本原画；三帧线抖来自三套程序化轮廓变体。画风比真人插画更克制、几何化，这是本包的实际制作方式。
- 标题/正文依赖验收环境的系统楷体或衬线回退；不打包外部字体，不承诺跨操作系统逐像素一致。
- “潮窗”是展陈演示规则，不能当作真实物种分布或科研阈值。
- 390×844 的图版内 7–8 单位小字仍是装饰性/辅助性标注；可读信息改由图版下方 `#plate-legend` 与物种栏承担，不把图版内小字当作唯一信息源。降墨状态文字在 CSS 中使用 `--ink-soft`，自动测试测得对比度达到 4.5:1 门槛。
- 高/低潮截图是静态帧；线抖、自动潮时和动物循环的持续性由浏览器测试与运行记录证明。
- 本包是原创虚构题包；客户原文的“真实委托脱敏 / 从业者按真实项目制作”路径未采用，未宣称满足或获豁免。买方/平台是否接受该来源由买方判断，见 `SOURCES.md`。
