# 需求 → 文件 → 验证

| 来源 | 需求 | 实现/素材 | 检查/证据 |
|---|---|---|---|
| R1 | 800×1000 手绘图版；六种生物；纸、墨、海；三帧线抖；无外部素材 | `reference/src/scene.js`、`materials/reference/plate-*.png`、`materials/art-direction.md` | V1–V5、V8；`evidence/screenshots/` |
| R2 | 37 行潮位；05:00–23:00；PCHIP；水位映射；六种潮窗；自动 36 秒；两个极值按钮 | `materials/tide.csv`、`reference/src/tide.js`、`reference/src/app.js` | F2–F5、Q1–Q6；`tests/oracle.py` |
| R2 | 生态说明与潮窗是演示数据，不是科研数据 | `materials/species.json`、`brief/brief.md`、`SOURCES.md` | S2；文字审阅 |
| R3 | 1440×900 / 1024×768 / 390×844；不横向溢出；≥44 px | `reference/styles.css`、`tests/test_reference.py` | F8、Q8；三尺寸截图 |
| R3 | 键盘、焦点、aria-valuetext、live region、非颜色选中 | `reference/src/app.js`、`reference/index.html` | F7；键盘/aria 测试 |
| R3 | reduced-motion 停止线抖/循环/自动并禁用自动 | `reference/src/app.js`、`reference/styles.css` | F6；reduced-motion 上下文 |
| R3 | 直接打开、无网络、无外部字体/图片/CDN | `reference/index.html`、`reference/data/*.js`、`tests/test_reference.py` | F1、Q7；离线请求监听 |
| R3 | 28 条是/否 rubric | `rubric/RUBRIC.md` | 序号检查；人工逐条 |
| R3 | 独立潮位复算、浏览器测试、截图与 clean-run | `tests/oracle.py`、`tests/test_reference.py`、`tests/capture.py`、`tests/clean_run.py` | Q1–Q6、S3；`evidence/` |
| 交付 | 来源、许可、训练/改写覆盖 | `SOURCES.md`、`LICENSE`、`LICENSE-CONTENT.md` | S2；文件核查 |
| 交付 | 四件套同仓；不与其他题重复 | `brief/`、`materials/`、`reference/`、`rubric/`、`identify.py` | S1、S4；文件树与指纹 |

## 数据口径

- `reference/src/tide.js` 的 `heightAt` 用 37 个读数重建，不依赖 `generate_tide.py` 的公式；生成脚本只用于产生 CSV 和维护可追溯性。
- `tests/oracle.py` 只读 CSV/JSON，不 import `reference` 的任何代码；两者的 PCHIP 实现独立。
- 潮线公式：`y = 900 − 190 × (h − 0.35)`；物种阈值与 `species.json` 一致。
- 默认潮时 18:15（h≈0.31 m）是人为选择的展陈起始状态；它不影响极值按钮，极值按钮从表格计算。

## 时间与版本

- 参考页以文件直接打开；测试以 `file://` 打开，不启动服务器也能通过。
- 测试记录中的版本以运行日志为准；最终交付说明给出实际 Git 提交号。
- 需要复跑时优先使用 `python -m pytest -q`；单条自动行程测试需要约 36 秒。
