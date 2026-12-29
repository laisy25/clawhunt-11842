# 来源、制作方式与授权

## 一句话

本题包（`潮线以上` / ClawHunt #11842）的题面、三轮反馈、潮位数据、物种规范、三张参考板、参考实现、测试与验收文档均为本单原创，由 AI（DeepSeek）制作。盐雾自然史馆、望汐湾、馆方人员与“委托”文字都是虚构；没有真实客户、真实采购、真人设计师署名或背书。

客户原文的来源句要求“真实委托脱敏，或由设计师、前端工程师等从业者按真实项目制作”。**本包没有采用这两条路径**：它是原创意虚构题包，不是真实委托脱敏，也没有真人从业者按项目制作。本包如实披露这一点，不宣称满足该来源句，也不主张豁免；是否接受由买方/平台判断。此披露不改变其余素材、代码、运行、许可与验收的真实性。

## 制作方式

- 题面、数据、文案、视觉方案、SVG、代码、测试、文档：本单用 AI（DeepSeek）制作，经本地独立 Python 复算、Chromium/Firefox 实跑、离线上下文、截图和文件哈希复核。
- 参考页的图形元素全部由 `reference/src/scene.js` 用 SVG DOM 生成；没有外部位图、图标或图片。三张参考板从同一套图形代码渲染为 PNG；风格板由 `materials/reference/style-board.html` 渲染。
- 未使用第三方运行时库、CDN、远程字体、图标集、照片、音频或真实生产数据。

## 数据与事实边界

- `materials/tide.csv` 由 `materials/generate_tide.py` 用固定参数生成，共 37 行，区间 05:00–23:00，保留两位小数；没有随机源，不是实测潮汐记录。
- `materials/species.json` 的六种生物名称为真实常见名；形态、位置、潮窗、说明是展陈原型设定，不是物种鉴定、保护状态或科研数据。潮窗只用于这道题的视觉与交互规则。
- 没有真实客户、真实馆藏、个人资料、有效凭证、内部生产数据或第三方版权内容。

## 文件级来源

| 范围 | 来源 | 许可 |
|---|---|---|
| `brief/**` | 本单原创虚构，AI 制作 | CC BY 4.0 |
| `materials/tide.csv`、`generate_tide.py` | 本单合成数据，公式在脚本内 | CC0（表）/ MIT（脚本） |
| `materials/species.json`、`scene-spec.json` | 本单原创配置 | CC0 / CC BY 4.0 |
| `materials/reference/plate-*.png`、`style-board.html` | 本单从参考实现与风格板渲染，无外部图 | CC BY 4.0 |
| `materials/reference/render_reference.py` | 本单脚本 | MIT |
| `reference/**` | 本单原创 SVG/CSS/JS | MIT（代码）/ CC BY 4.0（图形与文字） |
| `rubric/**`、`tests/**`、`README.md`、`SOURCES.md` | 本单原创 | MIT（脚本）/ CC BY 4.0（文档） |
| `evidence/**` | 本单真实运行输出与截图 | CC BY 4.0 |

`evidence/sha256sums.txt` 列出交付文件的内容哈希；`identify.py` 可复算题面、潮位和物种数据的指纹。完整代码许可见 `LICENSE`，内容许可见 `LICENSE-CONTENT.md`。

## 授权范围

- 代码采用 MIT：可复制、修改、再分发，保留版权与许可声明。
- 文档、参考板、插画、题面与测试数据采用 CC BY 4.0：允许复制、分发、改编、再创作与商业使用，保留署名并注明修改。
- 明确覆盖 AI 模型训练、评测、改写加工、数据合成与再分发；合成配置数据可视为 CC0。
- 许可在正式交付后对交付方有权许可的部分生效。

## 不包含

- 不包含真实潮汐/天气接口、真实馆藏记录、真实用户数据或生产系统。
- 不包含音频、WebGL、后端、持久化、原生 App、Safari/真机逐像素验收。
- 不包含 Playwright、Chromium、Firefox、pytest 等验收工具；它们只用于测试，不随包再分发。
- 不包含 Google Fonts 等外部字体；标题和正文依赖开发/验收环境的系统字体回退。

## 相关但未当作本单证据的公开团队作品

- <https://github.com/laisy25/clawhunt-10718-voice-dashboard>（团队 AI 辅助制作，公开，平台验收未核实）
- <https://github.com/laisy25/clawhunt-9836-eaves-post>（团队 AI 辅助制作，公开，平台验收未核实）

以上只在本单竞标方案中作为同类题包方法说明；本仓库的题面、数据、图形、代码、测试与文案均为本单新作，没有复制旧工程。
