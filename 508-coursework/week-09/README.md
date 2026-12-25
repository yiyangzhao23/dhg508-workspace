# Week 9 · Situate and Explain Your AI Design

**项目**：875 S Bundy, 13 June 1994 — 一个关于犯罪现场记录的 Week 8 历史模拟  
**对象**：`508-coursework/week-08/scene/`（本地运行于 `http://localhost:8000/`）  
**主张**：这个模拟不教“谁杀了人”，而教“证据如何被做出来”：玩家的位置、
顺序和记录选择，决定了后来者能知道什么、不能知道什么。

## 文件

| 文件 | 内容 |
|---|---|
| [`slides.md`](slides.md) | 10 分钟 DAIHUM Reslides 演示（含 speaker notes） |
| [`speech_script.md`](speech_script.md) | 10 分钟逐字演讲稿（含动作提示、Q&A 备用） |
| [`research/design_document.md`](research/design_document.md) | 当前设计、历史/文化意义、三篇文献、技术栈、限制 |
| [`research/research_journal.md`](research/research_journal.md) | 研究过程、实际搜索词、阅读 locator、设计改动 |
| [`research/bibliography.md`](research/bibliography.md) | Markdown 书目、访问状态、线索 |
| [`research/outline.md`](research/outline.md) | 10 分钟大纲与 Q&A 预案 |
| [`assets/bundy-scene.png`](assets/bundy-scene.png) | 现场演示失败时的整页截图 fallback |
| [`assets/bundy-map.png`](assets/bundy-map.png) | Slide 3 使用的平面图（SVG 元素截图） |
| `reslides/` | DAIHUM Reslides（已 clone + setup；`node_modules/` 被 `.gitignore` 排除） |

## 运行演示

### 1. 启动 Week 8 模拟

```sh
cd 508-coursework/week-08/scene
python3 server.py
# http://localhost:8000
```

有 key 时（可选）：

```sh
export DEEPSEEK_API_KEY=sk-...
python3 server.py
```

没有 key 时页面仍可完整玩；Reyes 走离线 fallback，页面和日志会明确标成
`fallback`，费用为 $0。

### 2. 启动 Reslides

`reslides/` 已在本机 clone + setup，但没有全局 Node。可以用仓库自带的
便携 Node（路径按本机实际情况调整）：

```sh
export PATH="/tmp/opencode/node/node-v26.13.0-darwin-arm64/bin:$PATH"
cd 508-coursework/week-09/reslides
node packages/slidev/bin/reslides.mjs ../slides.md
# http://localhost:3030/（若 3030 被占用，以启动日志里的端口为准，例如 3031）
# http://localhost:3030/#/presenter/
```

换一台机器时先安装 Node LTS（>=18），然后：

```sh
cd 508-coursework/week-09
git clone https://github.com/boan-anbo/reslides.git
cd reslides && npm run setup
node packages/slidev/bin/reslides.mjs ../slides.md --open
```

## 三篇核心文献

1. **Thompson 1996** — “DNA Evidence in the O.J. Simpson Trial”：DNA 的意义
   取决于采集、处理和保管；交叉污染与统计错误（pp. 827–828, 834–837,
   847, 857）。
2. **Mnookin 1998** — “The Image of Truth”：照片的“机械客观性”与法律类比；
   照片在 illustration 和 proof 之间摇摆（pp. 2, 47, 56, 65, 68–71）。
3. **Frasca 2003** — “Simulation versus Narrative”：模拟建模行为/规则，
   不是固定叙事；规则本身就是修辞（preprint pp. 1–8）。

完整书目、访问路径和 locator 见 [`research/bibliography.md`](research/bibliography.md)。

## 研究后的设计改动（已写入 Week 8）

读完 Thompson 后，我把“保管链”从一句术语变成报告里的一个具体小节：

- `week-08/scene/static/app.js` 的 `showReport()` 新增“保管链（模拟）”：
  按时间列出每次封存（时间、物证、封存者）。
- `week-08/README.md` 新增 §10.7，记录改动理由、来源和限制。

这不是把论文摘要附在文件末尾；它改变了玩家在 04:15 报告里能看到什么。
照片/比例尺（Mnookin）和规则/污染（Frasca）是既有设计，但现在有了明确的
学术解释。

## 检查清单

- [x] 10 分钟演示，逐一展示设计部分（空间、物证、规则、照片、DNA/保管链、Reyes）
- [x] 每部分回答：是什么 / 历史或文化意义 / 谁讨论过 / 贡献
- [x] 三篇相关学术文献（含作者、论点、页码 locator）
- [x] 技术栈：为什么、能做什么、限制
- [x] 设计文件 + 研究日志 + Markdown 书目 + 大纲
- [x] Reslides 演示 + presenter mode
- [x] 研究改变了设计（保管链）
- [x] 未解决问题与限制

## 已知限制

- 2D 平面图是示意，不按比例；没有 3D 走查。
- 不使用真实现场照片/血腥图像（伦理选择）。
- 没有 key 时 Reyes 是 fallback，不是 agentic 模型。
- 模型仍可能幻觉；JSON 模式 + world check 降低风险，但不能保证。
- 保管链/污染记录/推断评估是教学化模拟，不是完整 LAPD 程序或法庭标准。
- 服务器只监听 `127.0.0.1`，无鉴权/TLS，不是产品。
- 费用是估算，不是账单；API key 只从环境变量读取，不写入文件。
