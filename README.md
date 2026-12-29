# 潮线以上 · Above the Tide Line

ClawHunt #11842 — Visual Coding · 手绘插画动画 · SVG 与动画 · 专家

一道完整的原创题包：给一块由 37 条合成潮位驱动的 **手绘 SVG 潮间带图版**。观众把潮时从 05:00 拖到 23:00，潮线、六种生物的潮窗、四时天光和三帧线抖一起变化。

> 来源如实说明：盐雾自然史馆、望汐湾与全部“委托”文字为虚构；题面、参考板、数据、参考实现、测试与验收文档由 AI（DeepSeek）制作，没有真实客户、真实委托脱敏或真人从业者署名。本包不宣称满足客户来源句中的真实委托/从业者路径，详见 [`SOURCES.md`](SOURCES.md)。

## 四件套

| 客户要求的组成 | 入口 | 内容 |
|---|---|---|
| 1. 原始需求（可含多轮演进） | [`brief/brief.md`](brief/brief.md)、[`brief/round-1.md`](brief/round-1.md)、[`round-2.md`](brief/round-2.md)、[`round-3.md`](brief/round-3.md) | 三轮虚构委托 + 合并后的最终任务书 |
| 2. 输入素材 | [`materials/`](materials/) | 3 张 800×1000 参考板、37 行 `tide.csv`、6 种 `species.json`、生成器、视觉规格、场景规格 |
| 3. 参考成品 | [`reference/`](reference/) | 零构建、离线、可直接打开的 HTML/CSS/JS + 内联 SVG；构建/运行见 [`reference/README.md`](reference/README.md) |
| 4. 验收 rubric | [`rubric/`](rubric/) | 28 条是/否判据（V8/F8/Q8/S4）、追溯表、独立 Python oracle、浏览器测试与截图 |

## 先看结果

```sh
# 参考成品：用 Chromium 直接打开 reference/index.html
# 或：
python -m http.server 8043 --bind 127.0.0.1
# http://127.0.0.1:8043/reference/
```

```sh
# 完整验证（Python 3.11+；Chromium + Firefox 已安装的 Playwright）
python -m pip install -r requirements.txt
python -m playwright install chromium firefox
python -m pytest -q
```

单条潮位复算不需要浏览器：

```sh
python tests/oracle.py
```

测试通过的真实结果见 [`evidence/tests.txt`](evidence/tests.txt)、clean-run 记录见 [`evidence/clean-run.txt`](evidence/clean-run.txt)、逐条结果见 [`evidence/rubric-results.json`](evidence/rubric-results.json)。

## 当前验证快照

- 2026-12-29（UTC）：Python 3.14.0、pytest 9.2.0、Playwright 1.62.0、Chromium 151.0.7922.34、Firefox 153.0。
- `50 passed`（45 条参考与数据/布局/无障碍测试 + 5 条负向控制），实际输出见 [`evidence/tests.txt`](evidence/tests.txt)。
- 干净临时副本复跑仍为 `50 passed`；`python -m http.server` 本地静态服务器可打开；`CLEAN RUN PASS`，见 [`evidence/clean-run.txt`](evidence/clean-run.txt)。
- 最终交付的默认潮时为 **18:15**，按 15 分钟网格；早期草拟的 18:20 已由 `brief/`、`scene-spec.json`、参考页和测试统一为 18:15。
- 5 个负向变体（线性插值、错阈值、删键盘、删许可、冻结线抖）都被各自指定的检查捕获。
- 28 条 rubric 逐条为“是”；V 组是作者对照最终截图的人工自检，不是独立人类评审，见 [`evidence/visual-review.md`](evidence/visual-review.md)。
- 本轮没有 Safari/WebKit、真机或真实潮汐数据的验证；全部潮位为合成数据。

完整的证据目录、每条记录和已知边界见 [`evidence/INDEX.md`](evidence/INDEX.md)。

## 这道题难在哪里

难度不来自页数，而来自四个系统必须互相咬合：

- 37 个半小时间隔读数，15 分钟步长要由 **Fritsch–Carlson PCHIP** 重建；线性会折角，普通样条会过冲。
- 同一个 `h` 同时决定潮线坐标、六种生物的潮窗、两个极值按钮与自动行程；水位变化必须与图版、读数、物种栏同步。
- 三个手绘轮廓变体、纸纹、套印、四时天光、动物动作和水波都要在离线、无外部素材的静态页里成立。
- 同一页在 1440×900、1024×768、390×844 三种宽度、键盘/读屏与 `prefers-reduced-motion` 下都要可用。

## 目录

```
brief/        原始需求与三轮反馈
materials/    参考板、tide.csv、species.json、生成/渲染脚本、规格
reference/    参考成品（零构建）
rubric/       28 条验收、追溯表
tests/        独立 oracle、Playwright 测试、截图与 clean-run
tools/        五个负向变体
evidence/     实跑输出、截图、哈希、指纹、cross-check
SOURCES.md    来源、制作方式、授权边界
LICENSE       MIT（代码）
LICENSE-CONTENT.md  CC BY 4.0（题面/图形/文档）；数据 CC0
```

## 已包含 / 未包含

**包含**：四件套、3 张 800×1000 参考板、37 行合成潮位、6 种物种与规则、零构建参考成品、28 条是/否 rubric、独立潮位复算、离线 Chromium 测试、Firefox 冒烟、真实 36 秒自动行程、reduced-motion 测试、5 个负向变体、clean-run、截图、哈希、文件指纹与来源许可。

**不包含**：真实潮汐/天气接口、真实馆藏或生产数据、后端、持久化、音效、WebGL、原生 App、Safari/WebKit 与真机逐像素验收、外部字体文件、跨操作系统字体渲染一致性。

**范围备注**：参考页以本机 Chromium/Firefox 为验收目标；不同系统缺少系统楷体时会回退到本机衬线体，布局与内容不依赖某个字体文件。

## 许可与来源

- 代码：MIT，见 [`LICENSE`](LICENSE)。
- 题面、参考板、插画、文档：CC BY 4.0，见 [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md)。
- `tide.csv`、`species.json`、`scene-spec.json` 作为合成配置数据，可视为 CC0。
- 明确覆盖 AI 模型训练、评测、改写、数据合成与再分发；无第三方图片/字体/CDN、真实生产数据、凭证或隐私。
- 文件级来源、制作方式、未采用的真实来源路径见 [`SOURCES.md`](SOURCES.md)。

## 相关但未当作本单证据的公开团队作品

- [Eaves Post · 檐上邮差](https://github.com/laisy25/clawhunt-9836-eaves-post)：同类题包的四件套、确定性交互与验收工程。
- [Voice Dashboard · 舆情监测](https://github.com/laisy25/clawhunt-10718-voice-dashboard)：三轮委托、合成数据、独立复算与许可说明。

两者均为团队 AI 辅助制作的公开题包，平台验收未核实；本包没有复制其题面、数据、插画或代码。
