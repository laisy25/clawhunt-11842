# 证据索引

## 结论

- **50 passed**：45 条参考/数据/布局/无障碍测试 + 5 条负向控制；`evidence/tests.txt`，日志包含 Python/pytest/Playwright/Chromium/Firefox 版本与 `identify.py` 代码指纹。
- **CLEAN RUN PASS**：把整个仓库复制到临时目录，重跑 oracle 与 50 条测试，再用本地 HTTP 服务器打开参考页；`evidence/clean-run.txt`。
- 最终默认潮时为 **18:15**（15 分钟网格）；这是本交付的最终值，早期草拟的 18:20 不采用。
- **5/5 负向变体被捕获**：线性插值、错阈值、删键盘、删许可、冻结线抖；`evidence/mutants.txt` 与 `evidence/tests.txt`。
- **28/28 rubric**：`evidence/rubric-results.json`；视觉项是作者对照最终截图的自检，`evidence/visual-review.md`。
- **文件级去重**：与公开团队题包 #10718、#9836 的可比内容文件相同哈希 **0**；`evidence/cross-check.txt`。这只证明文件不复制，不声称不可见范围无重复。
- **潮位复算**：`evidence/oracle.txt`（独立 Python，只读 CSV/JSON）。
- **截图**：`evidence/screenshots/`；`evidence/screenshot-manifest.json` 记录视口、时刻、是否整页、低动效状态。

## 日志与清单

| 文件 | 说明 |
|---|---|
| `tests.txt` | 全量 pytest 输出 + 版本 + 代码指纹 |
| `env.txt` | 测试环境版本 |
| `mutants.txt` | 五条负向控制的 pytest 输出 |
| `oracle.txt` | 独立潮位复算的 37 行、极值、非整点潮高与六个物种活动状态 |
| `clean-run.txt` | 干净临时副本 + 本地服务器复跑 |
| `rubric-results.json` | 28 条逐项 pass |
| `visual-review.md` | 视觉项复核与已知限制 |
| `cross-check.txt` | 与公开题包的文件级相同哈希比对 |
| `sha256sums.txt` | 交付文件的内容哈希 |
| `identify.txt` | 题面/潮位/物种/参考入口的指纹 |
| `screenshot-manifest.json` | 截图采集清单 |

## 截图

- `screenshots/desktop-0500.png`、`desktop-1200.png`、`desktop-1800.png`、`desktop-2300.png`：1440×900，四时。
- `screenshots/desktop-1815.png`：默认潮时。
- `screenshots/desktop-reduced-motion.png`：`prefers-reduced-motion`，自动按钮禁用。
- `screenshots/tablet-1815-full.png`：1024×768 整页。
- `screenshots/mobile-1815.png`、`mobile-1200-mullet.png`：390×844 整页。

## 测试环境

Python 3.14.0 / Windows 11，pytest 9.2.0，Playwright 1.62.0，Chromium 151.0.7922.34，Firefox 153.0。  
参考页本身只需要浏览器；测试工具不随包分发，Playwright 的浏览器在原环境由 `python -m playwright install` 提供。

## 已知边界

- 来源为**原创虚构、AI 制作**；没有真实委托脱敏或真人从业者署名。客户原文的来源句适用性由买方/平台判断，本包未宣称满足或获豁免。
- 不包含真实潮汐/天气接口、真实馆藏、后端、持久化、音频、WebGL、Safari/WebKit 与真机逐像素验收。
- 不打包字体；标题与正文依赖系统楷体/衬线回退。
- 没有外部图片/字体/CDN、真实生产数据、个人隐私或有效凭证。
