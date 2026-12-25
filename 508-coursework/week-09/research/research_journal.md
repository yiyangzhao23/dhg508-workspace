# Research Journal · 875 S Bundy (Week 8 → Week 9)

> 按时间记录实际发生的事。区分：**作者论点**、**我的理解**、**agent 的建议**。
> 当前设计见 [design_document.md](design_document.md)。书目见
> [bibliography.md](bibliography.md)。

## 2026-11-04 · 重新定位：Week 9 要基于 Week 8，而不是另做一个项目

**问题 / 想法：** 一开始本机只找到 `week-06pre/avatar-live` 和 `week-07` 的
主题模型，没有 week-08。用户给出 `http://localhost:8000` 后，我用 `lsof` 找到
真正的 Week 8 目录：
`/Users/cici/Documents/Default Project/dhg508-workspace/508-coursework/week-08/`。
Week 8 的项目是 **875 S Bundy, 13 June 1994**：一个关于犯罪现场记录的
历史模拟。Week 9 的任务应该围绕它，而不是围绕 avatar-live。

**做了什么：** 读 `week-08/README.md`、`sources.md`、`evidence-table.md`、
`prompts.md`、`questions.md`、`scene/server.py`、`scene/static/app.js`、
`scene/data/scene.json`；用 Playwright 打开页面并截图，确认页面能运行。

**我的理解：** 这个项目最值得讲的不是“O.J. Simpson 案很有名”，而是它把
“证据如何被做出来”做成了机制：位置、时间、顺序、污染、推断评估。Week 9
应该解释这个机制，而不是复述案情。

**Agent 的建议：** 先不要写“O.J. Simpson 案介绍”；先回答“为什么是模拟，
不是电影”，再从三个部分（空间、物证、Reyes）展开。我接受这个结构，因为它
对应 Week 9 的“逐一展示设计部分”。

**设计改动：** 暂无；先确定主张。

**下一步：** 用 OpenAlex 找三篇能支撑“证据/照片/模拟”的文献。

---

## 2026-11-04 · 搜索：OpenAlex，不把搜索当阅读

**方法：** 从工作区根目录用 OpenAlex Works API（`api.openalex.org`）检索，
记录实际查询；没有使用 OpenCode 的简单网页搜索。OpenAlex 的宽泛 query
经常被高引用但无关的论文占据，所以我又用了精确标题检索。

### 实际查询与结果

| 查询 | 路由 | 结果 / 判断 |
|---|---|---|
| `forensic evidence chain of custody objectivity` | OpenAlex `search=` | 返回材料科学、心理指南等无关高引论文；不适合直接选题 |
| `crime scene photography evidence interpretation` | OpenAlex `search=` | 返回 deepfake、卫星数据等；相关性低 |
| `historical simulation games history` | OpenAlex `search=` | 返回图像增强、强化学习等；说明宽泛 query 不可靠 |
| `O.J. Simpson trial evidence media race` | OpenAlex `search=` | 返回 intersectionality 等；相关性低 |
| `visual evidence photography law` | OpenAlex `search=` | 返回医学指南等；相关性低 |
| `historical game studies simulation history` | OpenAlex `search=` | 同上 |
| `The Image of Truth Photographic Evidence and the Power of Analogy` | OpenAlex `search=` | **找到** Mnookin 1998；OA 链接指向 Yale 仓库 |
| `Objectivity Daston Galison` | OpenAlex `search=` | 只找到书评/评论，没有可读全文；列为线索 |
| `Simulation versus Narrative Introduction to Ludology` | OpenAlex `search=` | **找到** Frasca 章节；2013 Routledge 版，pp. 243–258 |
| `Playing with the Past Digital Games and the Simulation of History` | OpenAlex `search=` | 找到书目记录，没有全文；列为线索 |
| `Digital Games as History` | OpenAlex `search=` | 找到 Chapman 书目记录，没有全文；列为线索 |
| `DNA Evidence in the O.J. Simpson Trial` | OpenAlex `search=` | **找到** Thompson 1996；OA 链接指向 SSRN（403） |
| `"O.J. Simpson" trial` | OpenAlex `filter=title.search:` | 找到 DNA、语言/媒体、陪审团研究等；其中 Thompson 最直接 |
| `forensic evidence construction` | OpenAlex `filter=title_and_abstract.search:` | 找到 DNA 证据的实验室/警方对话研究等；未作为主文献 |
| `crime scene documentation evidence` | OpenAlex `filter=title_and_abstract.search:` | 找到 3D 扫描、AR/VR 文档等；技术性较强，未作为主文献 |

**访问路径（实际发生的）：**

- **Thompson**：OpenAlex 的 OA 链接是 SSRN，直接下载返回 403。改用
  `https://lawreview.colorado.edu/wp-content/uploads/2026/02/Thompson.pdf`
  （Week 8 的 S11 已经引用该 PDF），成功下载 32 页 PDF，页眉是
  *University of Colorado Law Review* 的 827–858。
- **Mnookin**：Yale 仓库的 PDF 链接在 2026-11-04 返回 404；用 Wayback
  Machine 的 2015-04-10 快照拿到 75 页 PDF（期刊 pp. 1–74）。
- **Frasca**：`ludology.org/articles/VGT_final.pdf` 直接返回 403；用 Wayback
  Machine 的 2004 快照拿到 13 页作者 preprint（书章 *The Video Game Theory
  Reader*，2003）。OpenAlex 对 2013 重印版给出 pp. 243–258。
- **Daston & Galison**：Archive.org 有 `objectivity0000dast`，但全文是
  借阅限制；只读了书目/评论，**没有引用具体页码**，列为线索。
- **Chapman / Kapell & Elliott**：只确认书目和摘要，**没有读正文**，列为线索。

**我的理解：** “搜到”不等于“读过”。三篇主文献都下载并读了全文；
其余线索明确标成未读，不引用页码。

**Agent 的建议：** 用 Thompson 讲“DNA/保管链”，用 Mnookin 讲“照片/比例尺”，
用 Frasca 讲“为什么是模拟”。我接受这个分工，因为它正好对应模拟的三个部分：
物证状态、拍照机制、规则本身。

---

## 2026-11-04 · 阅读 Thompson：DNA 的意义在实验室之前就被决定了

**作者论点（Thompson 1996）：**

- 公共叙事假设“DNA 已证明有罪，陪审团只是不懂”；Thompson 反对这个前提：
  陪审团完全可以合理地认为 DNA 证据“deserved little or no weight”（p. 827）。
- 本案真正暴露的是**采集、处理和保管**中的交叉污染风险，以及统计数字没有
  把错误率算进去（pp. 827–828）。他详细写了 Bundy swatches 的“湿转移”、
  缺少 initials、Vannatter 单独保管血样数小时、血样少了约 1.5 ml、袜子上的
  血迹在多次检查后才“出现”等争议（pp. 834–837）。
- 他认为 DNA 证据的价值不只是“匹配概率”，还包括**证据链**；频率统计
  不能反映 collection/handling/typing 的错误（p. 847）。结论是：本案真正
  该学的，是采集、保存、处理证据时要小心（p. 857）。

**我的理解：** 这篇文献让“保管链”从一句术语变成一个可设计的机制。模拟
已经有“先观察、再拍照、再封存”的顺序，但报告没有把“谁在什么时候封存了
什么”单独列出来；这正好是 Thompson 关心的东西。

**Agent 的建议：** 在报告里加一个“保管链（模拟）”小节，按时间列出封存。
这个建议不是把论文摘要贴进 README，而是改变界面。

**设计改动：** 已在 `week-08/scene/static/app.js` 的 `showReport()` 里加入
`chainHtml`，在“记录弱点”之后显示“保管链（模拟）”。它仍然只是教学化
模拟，不是完整的 LAPD 程序；但它让“证据链是被做出来的”有一个具体位置。

---

## 2026-11-04 · 阅读 Mnookin：照片的地位是类比做出来的

**作者论点（Mnookin 1998）：**

- 照片被认为有“机械客观性”的特别说服力（p. 2）；Sontag 说“Photography
  furnishes evidence”，Mnookin 还举了 O.J. Simpson 民事案中 Bruno Magli
  鞋照片的例子（p. 2）。
- 法院没有直接承认照片是独立证据，而是用**类比**把它比作证人的证词/示意图，
  把它压成“illustration”（pp. 45–48）。但这种类比压不住照片在实践中
  “do more than illustrate; it might persuade”（p. 47）。
- 照片不能像证人一样被交叉询问，所以“may testify falsely with impunity”
  （p. 56）；法官用“它只是证词的视觉表达”维持文字在法庭中的主导地位。
- “demonstrative evidence”一直在 illustration 和 proof 之间摇摆
  （pp. 68–71）；证据是“constructed as well as collected”（p. 65）。

**我的理解：** 模拟里的“拍照”不是“拿到一张图”，而是“在什么位置、有没有
比例尺、先拍还是先装袋”的一系列选择。Mnookin 讲的是法庭事后如何争论照片的
地位；模拟把这件事提前到现场。

**Agent 的建议：** 用“没有比例尺的照片会被标记”作为最具体的设计对应。
我接受，因为它把“illustration vs proof”的抽象争论变成了一个可操作的
记录弱点。

**设计改动：** 不改代码；在设计文件和幻灯片里把“比例尺/顺序”作为 Mnookin
的对应点。现有代码已经有 `missingScale` 和报告弱点，正好可以解释。

---

## 2026-11-04 · 阅读 Frasca：模拟的修辞在规则里

**作者论点（Frasca 2003）：**

- 模拟不是只保留对象的视听特征，而是建模它的行为；“to simulate is to model
  a (source) system through a different system which maintains to somebody
  some of the behaviors of the original system”（preprint p. 3）。
- 电影/小说的序列是固定的；模拟的序列不是固定的，玩家可以重复、试验、
  失败（pp. 5–6）。因此模拟可以表达“社会变化有多可能”，而不只是讲一个
  已经剪好的故事（p. 6）。
- 他区分 `paidia`（更开放的玩）和 `ludus`（有明确输赢的游戏）；`ludus`
  的二元结构会限制主题（pp. 7–8）。

**我的理解：** 这个模拟的“论点”不在开场文字里，而在规则里：位置限制视角，
时间限制动作，顺序限制证据，污染会被记录。它没有“赢”的条件；它的成功是
一个诚实的记录。这既用了 Frasca 的“模拟 vs 叙事”，也对他做了一点修正：
不是所有模拟都要 `ludus` 的输赢结构。

**Agent 的建议：** 把“为什么不是电影”放在 Frasca 这一页，而不是放在开头。
我接受；先让观众看到机制，再解释为什么电影做不到。

**设计改动：** 不改代码；幻灯片里明确说“没有指认凶手的 payoff”。

---

## 2026-11-04 · 整合：研究改变了设计的哪里

**不是把笔记附在文件末尾，而是改了界面/文档：**

1. **week-08 报告新增“保管链（模拟）”**：`app.js` 的 `showReport()` 里
   新增 `chainHtml`，按时间列出每次封存；报告里说明它不证明没有污染。
   理由：Thompson 的论点要求把 collection/handling 放在前面，而不是只显示
   “封存了几件”。
2. **week-08 README 新增 §10.7**：记录这次改动的理由、来源和限制，链接到
   本设计文件/研究日志。
3. **Week 9 设计文件重写**：从 avatar-live 改为 875 S Bundy；主张从
   “可审计的陪伴”改为“证据是被做出来的”。
4. **Week 9 幻灯片重写**：按“空间 → 物证 → 规则 → 照片 → DNA/保管链 →
   Reyes → 技术栈 → 贡献”组织；三篇文献分别落在机制页，而不是最后单独
   做三栏摘要。

**我的理解：** 整合的标准不是“引用了三篇”，而是“设计因为阅读而改变”。
这次最具体的变化是保管链；照片比例尺和规则论证是既有设计，但现在有了
明确的学术解释。

---

## 2026-11-04 · 大纲与展示决定

- 10 分钟，11 页；每页只做一个主张。
- **0:00–0:30** 封面：主张“证据不是被发现的，是被做出来的”。
- **0:30–1:40** 现场演示：打开 `http://localhost:8000`，让观众看到
  “记录员”的四个动作；失败时用 `assets/bundy-scene.png`。
- **1:40–5:20** 三个设计部分：空间、物证、规则（时间/路线/污染/推断）。
- **5:20–7:40** 两篇证据研究：Mnookin（照片/比例尺）、Thompson（DNA/保管链）。
- **7:40–8:30** Reyes：模型提议，世界检查。
- **8:30–9:10** 技术栈：为什么、能做什么、限制。
- **9:10–10:00** 贡献与限制：把事后争论提前成可玩实践；没有“指认凶手”的
  payoff；2D/无真实照片/fallback 的限制。

**Agent 的建议：** 不要把三篇文献堆在最后一页；让每篇文献在它对应的机制页
出现。我接受，因为 Week 9 要求“逐一展示设计部分”，而不是“文献综述”。

---

## 2026-11-04 · 还没解决的问题

1. 后门血迹的准确数量/形状，能否用原始现场图和照片链确定？
2. 两名死者的精确位置与走道/台阶的相对关系，能否用 People's 165/593 等图确定？
3. 14 名警察、狗、媒体和家属各自在什么时间、什么位置留下痕迹？这需要
   完整的现场日志和保管链，而不是一句“现场被污染了”。
4. “记录支持”只是教学启发式；它不能替代历史学对来源的批判。
5. 2D 平面图的空间感不足；未来可以做一个可选的 3D 走查，但不能用真实
   血腥图像。
6. 没有 key 时 Reyes 是 fallback；课堂上要明确说“这不是 agentic 模型”，
   不能把 fallback 当成模型行为。
