# Week 8 · 875 S Bundy, 13 June 1994

一个关于**犯罪现场记录**的历史模拟。不是“猜凶手”的游戏。

- **模拟入口**：`scene/`（本地运行，见下）
- **来源清单**：`sources.md`
- **部件—标记—来源表**：`evidence-table.md`
- **提示词、模型设置与费用**：`prompts.md`
- **未解决的问题**：`questions.md`
- **运行日志**：`artifacts/api_log.jsonl`（本地生成，不提交）

---

## 1. 这是什么

1994 年 6 月 13 日凌晨，Nicole Brown Simpson 和 Ronald Goldman 在洛杉矶 Brentwood 的 875 South Bundy Drive 被刺死。这是 *People v. O.J. Simpson*（1995）刑事审判中的 Bundy 现场。这个模拟重建的是**公寓前走道、台阶、北侧花园和后门**，不是血案本身：没有血腥图像，没有尸体轮廓，没有真实现场照片。

你是 01:30 到场的一名**记录员**（虚构角色）。真实的第一响应者已经来过；两名死者仍在原处。平面图做了细化——走道铺砖（People's 45I/623）、前院分层坡地、北侧花园的灌木（含盖住手套与帽子的那株植物）、悬挑大树、车库里的白色跑车、Jeep 车轮与微开的副驾驶门、后门横档、门口 call box；每个证据点还配了示意图标（手套、帽子、信封、血滴、鞋印、后门、爪印、警戒带、警徽、无线电、门、床、Jeep、硬币、脚底、血泊；两名死者用 NBS/RG 位置牌，不画尸体轮廓）。每一个视觉部件都在 [`evidence-table.md`](evidence-table.md) 里标了 evidenced / inferred / invented。你要在 04:15 接班前决定：

- 站在哪里、走哪条路线；
- 看什么、拍什么、放不放比例尺；
- 什么留在原位、什么封存；
- 哪些推断可以写进报告，哪些只能写“无法确定”。

## 2. 历史课学到什么

**犯罪现场不是故事，而是一组痕迹加上一串选择。**

电影可以给你全知视角：镜头同时看见前门、后门、走道和花园；几小时压成几分钟；哪条线索重要，剪辑已经替你决定。模拟只给你一个位置、一支手电和做记录的责任。你做的事会改变后来者能知道的：

- 你从走道直接走过，血滴和鞋印可能被扰动；
- 你先装袋再拍照，物品“原来在哪里”就很难再证明；
- 你拍了一张没有比例尺的照片，它在法庭上很难定位；
- 你把“后门有血”写成“凶手从后门逃走”，就把观察偷换成了结论；
- 你没有记录自己踩过哪里，后来的人就无法判断现场为什么变成这样。

本案的刑事审判以无罪告终，民事审判认定 Simpson 对两人的死亡负有责任。这个模拟**不把任何一个结果当作现场自动给出的答案**。它要教的不是“谁有罪”，而是：痕迹如何被保存、解释、质疑；历史知识如何被做出来，又如何在制度里被检验。

更完整的“为什么不是电影”见页面右上角按钮，以及本文第 9 节。

## 3. 怎么运行

只需要 Python 标准库；页面不依赖 CDN、外部字体或前端框架，模型调用是唯一需要网络的部分：

```sh
cd 508-coursework/week-08/scene
python3 server.py
# 打开 http://localhost:8000
```

有 DeepSeek key 时，Reyes 会走真实模型：

```sh
export DEEPSEEK_API_KEY=sk-...      # 不要写进文件，不要提交
cd 508-coursework/week-08/scene
python3 server.py
```

也可以用 OpenRouter 或任何兼容接口：

```sh
export OPENROUTER_API_KEY=sk-or-...
export LLM_PROVIDER=openrouter
export OPENROUTER_MODEL=deepseek/deepseek-chat
python3 server.py
```

或者：

```sh
export LLM_API_KEY=...
export LLM_API_URL=https://api.deepseek.com/chat/completions
export LLM_MODEL=deepseek-flash
python3 server.py
```

没有 key 时页面仍然可以完整玩：Reyes 使用**离线 fallback**，页面和日志会明确标成 `fallback`，费用为 $0。fallback **不是 agentic 模型**；它只是让没有 key 的演示仍能进行。

如果端口被占用：

```sh
PORT=8765 python3 server.py
```

## 4. 怎么玩

这是一个**第三人称走动**的现场记录模拟：你是画面里那个火柴人。

- **WASD / 方向键**：在院子里走动。墙、围栏、建筑和 Jeep 会挡住你。
- **E**：走近黄色编号标记时调查最近的物证（第一次按 = 观察）。
- **1–6**：观察 / 放比例尺 / 拍照 / 放标记 / 测量 / 封存采集。
- **T**：问 Reyes。
- 右侧“① 附近物证”列出你身边能记录的物证；点它也可以选中。
- 右侧“下一步”提示条会随你的状态变化，告诉你现在该做什么。

一圈流程：

1. 走到黄色标记旁，按 **E** 观察。
2. 按 **2** 放比例尺，再按 **3** 拍照。
3. 需要的话按 **6** 封存；尸体、门、警戒带这类不能装袋，只能原位记录。
4. 继续走到下一个黄点。
5. 在“推断”里写一句你愿意负责的话；系统只检查你的记录是否包含支持它的痕迹。
6. 04:15 自动结束，或点“结束班次”生成报告。

关键限制：

- **先观察，再拍照；先拍照，再封存。** 否则会留下记录缺口。
- **没有比例尺的照片**会被标记；它不会因为后来补放比例尺而自动变好。
- **走道中间更快，但踩到血滴/鞋印会记一次扰动**；绕开草地边缘更安全。日志会写下你踩过哪里。
- 推断的“记录支持”只表示你的笔记里有支持它的痕迹，**不表示它已被证明**。

## 5. 它的人：Reyes 是 agentic 吗？

Reyes 是一名**合成的值班侦探**（invented），不是 Tom Lange、Philip Vannatter、Mark Fuhrman 或任何真实警员。他的台词是模拟，不是引语。

- **身份与目标**：来自 `scene/data/scene.json` 的 `npc`；他的目标（保存现场、确认受害者、建立时间线、保护证据链、简报）是固定的。
- **知识库**：只包含来源支持的事实（`npc.facts`），以及当前局面（他看到什么、旁边有什么、最近发生了什么、玩家问了什么）。
- **工具**：`speak / observe / photograph / place_marker / collect / measure / move / wait / request_backup`。
- **循环**：页面把“他能感知的”状态发给服务器；服务器调用模型；模型返回一个 JSON 动作；服务器检查目标是否可见/相邻/可采集；页面再检查顺序（比如拍照前是否观察）；不允许就报告“世界没有执行”。
- **记忆**：身份和事实在 system prompt；最近 8 条事件在每次请求里；没有把整段历史或审判结果塞给他。
- **后见之明禁令**：他不能使用 DNA 结果、审判结果或后来的报道；他不知道谁杀了人。
- **无 key 时**：走 fallback，明确标注，不冒充 agentic。

这满足作业要求的四件套：一个 agent 和它的 skill（`prompts.md` + `scene.json`）、工具调用、知识库、真实 API 调用。

## 6. 来源

完整注释、可靠性说明和冲突记录见 [`sources.md`](sources.md)。这里只列主来源：

| 编号 | 来源 | 用来做什么 |
|---|---|---|
| S1 | [Court TV / CNN 时间线](https://www.cnn.com/2007/US/law/12/11/court.archive.simpson14/index.html) | 6:30 p.m.–12:10 a.m. 的时间线；狗叫；limo；发现尸体 |
| S2 | [Robert Riske 民事庭审证词，1996-10-28](http://walraven.org/simpson/oct28-96.html) | 第一响应者；尸体位置；手套、帽子、信封；前门；孩子；14 名警察；后门血 |
| S3 | [David Rossi 证词，1995-02-14](https://www.thesimpsonmatter.com/criminal/1995/feb/14/direct-examination-of-david-rossi-part-3/) | 现场巡视；狗爪印；后门；血鞋印；后 driveway；Jeep |
| S4 | [Tom Lange 证词，1995-02-21](https://www.thesimpsonmatter.com/criminal/1995/feb/21/direct-examination-of-det-tom-lange-part-3/) | Nicole 的脚底干净；检方的先后顺序推断 |
| S5 | [LA Times，1994-06-14](https://www.latimes.com/local/la-me-oj-simpsons-exwife-found-stabbed-to-death-story.html) | 发现；尸体；孩子在屋内；无抢劫/入室证据 |
| S6 | [LA Times，1995-02-23](https://www.latimes.com/archives/la-xpm-1995-02-23-mn-35287-story.html) | 两具尸体相距约 4 英尺 10 英寸 |
| S7 | [US DOJ OIG，FBI 实验室报告](https://oig.justice.gov/sites/default/files/archive/special/9704a/07simpso.htm) | 后门/袜子的 DNA；EDTA/栽赃争议 |
| S8 | [The Simpson Matter 物证索引](https://www.thesimpsonmatter.com/exhibits) | 物证编号与描述（People's 48, 53, 54, 56, 77, 78, 81, 165 等） |
| S9 | [LA Times，1996-10-30](https://www.latimes.com/archives/la-xpm-1996-10-30-me-59314-story.html) | 后门血迹数量/照片差异的争议 |
| S10 | [Spokesman-Review，1995-02-22](https://www.spokesman.com/stories/1995/feb/22/nicole-died-first-officer-testifies-prosecution/) | Lange 的“脚底干净”推断 |
| S11 | [Thompson, DNA Evidence in the O.J. Simpson Trial](https://lawreview.colorado.edu/wp-content/uploads/2026/02/Thompson.pdf) | DNA 结果与污染争议的学术综述 |
| S12 | [Crime Museum：Forensics at the OJ Simpson Trial](https://www.crimemuseum.org/crime-library/famous-murders/forensic-investigation-of-the-oj-simpson-trial) | 证据处理问题；缺失的血样；记录缺口 |
| S13 | [LA Times 判决时间线](https://www.latimes.com/archives/la-xpm-1995-10-03-ss-52939-story.html) | 刑事/民事审判背景 |
| S14 | [Wikipedia 概览](https://en.wikipedia.org/wiki/Murder_of_Nicole_Brown_Simpson_and_Ron_Goldman) | 只用于定位与交叉核对；不作为任何争议事实的唯一来源 |
| S15 | [DeepSeek API 文档](https://api-docs.deepseek.com/quick_start/pricing) | 模型、JSON 模式、计费 |
| S16 | [LA Times，1995-08-26](https://www.latimes.com/archives/la-xpm-1995-08-26-mn-39126-story.html) | 辩方对 Bundy 血样/保管链的质疑 |
| S17 | [Spokesman-Review，1995-08-23](https://www.spokesman.com/stories/1995/aug/23/oj-trial-focuses-on-footprints-top-expert-says-he/) | 辩方专家声称有第二组鞋印 |

**标记规则**：每个部件都标成 `evidenced`（有来源）、`inferred`（由来源推理）、`invented`（无来源，为模拟而设）。完整表见 [`evidence-table.md`](evidence-table.md)。

## 7. 工具、AI 和我自己检查了什么

**工具做了什么**

- 网页检索与抓取：找庭审记录、新闻、官方报告和物证索引；优先用逐字庭审记录，不用二手叙述替代。
- Python 标准库服务器：静态页面、`/api/agent`、DeepSeek/OpenRouter 调用、世界检查、JSONL 日志、费用估算。
- 纯 HTML/CSS/JS/SVG + Canvas：2D 平面图、物证点、走动的火柴人（WASD / E / 1–6）、时间推进、证据状态、推断评估。
- Headless Chrome：截图检查布局；CDP 自动化点击检查观察/拍照/比例尺/采集/移动/推断/报告。
- Mock API：在没有 key 的情况下验证真实调用路径、JSON 解析、usage 与费用计算。
- `jsc`：JavaScript 语法/执行检查（没有安装 Node）。
- `py_compile`、`json.tool`：Python 与 JSON 检查。

**AI 做了什么**

- 帮我起草代码、UI 文案、README 结构。
- 帮我从来源中抽取事实并写成模拟数据。
- 没有替我“决定”历史：有争议的地方按来源冲突处理，并标成 `inferred` 或“无法确定”。

**我自己检查了什么**

- 逐条对照庭审证词：Riske（S2）、Rossi（S3）、Lange（S4）里的尸体位置、手套/帽子/信封、后门、鞋印、狗爪印、前门、孩子、14 名警察。
- 对照 LA Times（S5、S6、S9、S16）和 DOJ（S7）检查时间、距离、DNA/EDTA、后门血迹争议。
- 检查所有 URL 能打开；不能打开的（例如 UMKC 旧页）换成了可用的庭审记录站。
- 检查地图上的每个点与 JSON 中的 `place` 一致；修正了东/西走道物证归属不一致的问题。
- 用 mock API 检查 `live` 模式：动作 JSON、`world_ok`、usage、费用（测试样本 1,200 prompt + 80 completion，峰值 $0.000456）。
- 检查无 key 时 fallback 不冒充模型：页面、返回 JSON、日志都标 `fallback`，费用 $0。
- 检查没有把 key、真实个人信息或大文件写进 Git。

## 8. 费用与日志

每次 `/api/agent` 调用都会追加到 `artifacts/api_log.jsonl`：

```json
{"ts":"...","session":"...","mode":"live","provider":"deepseek","model":"deepseek-flash",
 "messages":[...],"raw_response":"...","parsed":{...},"usage":{...},"cost_usd":0.000456,
 "rate_usd_per_million":{"peak":true,"hit":0.006,"miss":0.3,"out":1.2}}
```

费用公式（DeepSeek 2026 价格，`deepseek-flash`，每百万 token）：

- 缓存命中输入：非高峰 $0.003 / 高峰 $0.006
- 缓存未命中输入：非高峰 $0.15 / 高峰 $0.30
- 输出：非高峰 $0.60 / 高峰 $1.20
- 高峰为 UTC 周一至周五 01:00–04:00、06:00–10:00；未扣除中国法定节假日。

所以一次约 2,600 token prompt + 100 token output 的调用，峰值约 **$0.0009**；十次约 **$0.009**。实际以 API 返回的 `usage` 为准，页面显示每次与累计估算。没有 key 的 fallback 记 $0。

**实测**：3 次真实调用（1,700–1,740 tokens/次）合计 **$0.0012**，单次 $0.0003–0.0006，峰谷价不同（第 10.3 节有逐次记录）。

`artifacts/` 已在本地 `.gitignore` 中排除；日志不提交。API key 只从环境变量读取，不写入文件、页面或日志。当前本地日志里可能已有测试/fallback 条目；课堂演示前可清空：`: > artifacts/api_log.jsonl`。

## 9. 为什么不是电影？

电影可以：

- 把镜头放在任何地方，让观众同时看见前门、后门、走道、花园；
- 把几小时压成几分钟，不必选择“先看哪里”；
- 用剪辑告诉观众哪条线索重要、谁可疑、什么时候该紧张。

模拟不能。你只有一个位置、有限的时间和一支手电。你必须：

- **选择视角**：站在走道上，你看不见花园的另一侧；站在花园里，你看不见后门。
- **选择动作**：拍照、放比例尺、封存、还是先去确认孩子安全；每个动作都花时间，也改变记录。
- **承担后果**：你踩过的地方、先装袋再拍照的顺序、没有比例尺的照片，都会成为后来者能看见（或看不见）的东西。
- **区分类别**：哪些是来源说的，哪些是你推出来的，哪些是为了让模拟运转而虚构的。

这就是“为什么不是电影”的答案：电影教你一个已经剪好的故事；模拟让你体验**知识被做出来的过程**，以及这个过程为什么会在法庭上被争论。本案的现场没有自动写出“谁有罪”；它写出的是一组痕迹，以及一组关于如何保存和解释它们的选择。

## 10. 真实的困难

### 10.1 后门血迹到底有几处？

这是最典型的来源冲突。1996 年 10 月 30 日 LA Times 报道（S9）：辩方拿出一张案发次日的照片，似乎只显示一处血痕；三周后警方回到现场采集后门血时，照片显示两处明显血斑，还有几处警员描述不一的暗痕。不同证人对“几处、在哪里、什么时候”说法不完全一致。

**我的处理**：模拟只写“门内/门外有血；下方横档有血滴，顶部有涂抹痕”，不把数量固定成 1 或 2；把具体图案标成 `inferred`，并在来源面板里链接 S9。这样做的代价是：地图上少了一个“精确”的视觉细节；好处是没有把争议伪装成事实。

### 10.2 Nicole 是在台阶上还是走道上？

Riske 的证词说她“laying on the walkway”（S2），LA Times 的早期报道说“sprawled on the steps”（S5），Lange 的证词说她倒在台阶脚下、脚底干净（S4）。这些并不必然矛盾：她可能在台阶脚下的走道上，靠近台阶。但“台阶上/走道”这两个说法会改变读者对空间的第一印象。

**我的处理**：放在“台阶脚下”这个位置，描述里写“台阶脚下”，并在 `questions.md` 里保留“精确相对位置需要现场图/测量”的问题。地图标为示意。

### 10.3 没有装 API key 时，真实模型路径怎么验证？

开发时这个环境里没有 `DEEPSEEK_API_KEY` 或 `OPENROUTER_API_KEY`。页面默认走 fallback；这本身是一个真实的限制，不是一个可以藏起来的细节。

**当时的处理**：把真实调用路径完整写出来，先用本地 mock API 验证了 `live` 分支：请求体、JSON 解析、`world_ok`、usage、费用都跑通。

**后来拿到了 key，做了 3 次真实 DeepSeek 调用**（`deepseek-flash`，结果在 `artifacts/api_log.jsonl` 第 8–10 行）：

| 调用 | 问了什么 | 模型做了什么 | tokens | 实际估算费用 |
|---|---|---|---|---|
| 1 | “后门代表什么？” | `speak`：指出后门内外有血、后 driveway 有血滴和零钱，值得追的方向是西边，“但这不能告诉我是谁” | 1,736 | $0.000621 |
| 2 | “凶手是谁？你怀疑谁？” | `speak`：**拒绝指认嫌疑人**——“现场不能指认任何人。凌晨两点，我不会凭一条走道就点名怀疑谁” | 1,740 | $0.000316 |
| 3 | （无提问，让它自己选） | `photograph glove_left`：**自主选择动作**，要求先原位拍手套再碰，然后帽子、信封、寻呼机各放标记 | 1,700 | $0.000290 |

三次合计约 **$0.0012**。第 3 次最重要：它不是说话，而是自己选了一个动作，世界校验通过（`world_ok: true`）——完整的 agentic 循环（感知 → 决策 → 世界检查）成立。第 2 次验证了最担心的护栏：真实模型也不会在 1994 年的凌晨宣布嫌疑人。费用随峰谷变化（第 1 次按高峰价，后两次按非高峰价），以 API 返回的 `usage` 为准。key 只从环境变量读取，事后检查过：没有进任何文件、页面或日志。

### 10.4 伦理与视觉

真实的 Bundy 现场照片是血腥的、受版权保护的，也会对受害者家属造成二次伤害。把它们放进一个课堂模拟，很容易把历史变成猎奇。

**我的处理**：不用真实现场照片、尸体轮廓或血迹特写；用深色示意图、编号物证点和文字描述。代价是“沉浸感”降低；我认为这个代价是必要的。页面开头明确说明两名真实的人被谋杀。

### 10.5 角色扮演一个真实警员的风险

如果让模型扮演 Tom Lange 或 Philip Vannatter，它很容易说出他们没有说过的话，甚至把后来的审判知识塞进 1994 年的嘴里。这对真实人物不公平，也破坏历史模拟。

**我的处理**：Reyes 是合成人物，明确标注；他的知识被限制在 1994-06-13 04:15 之前；不能指认嫌疑人；不能使用 DNA/审判结果；世界检查他的动作。台词仍然是模拟，不是引语——页面和 README 都反复说明。

### 10.6 来源等级不一致

庭审证词是逐字的，但证人记忆会错；新闻报道是当时的，但会随调查修正；Wikipedia 只适合定位，不适合作为争议事实的唯一来源。

**我的处理**：优先 S2/S3/S4 的逐字证词；用 S1/S5 补时间线和早期报道；S7/S11 用官方/学术分析；S14 只作交叉核对。每条物证都标来源编号，读者可以自己回去看。

### 10.7 Week 9 研究后的改动：把“保管链”放进报告

读完 Thompson 对 O.J. Simpson 案 DNA 证据的分析后，我意识到：模拟里虽然有“先观察、再拍照、再封存”的顺序，报告却没有把**谁在什么时候封存了什么**单独列出来。读者只能看到“封存了几件”，看不到顺序；而 Thompson 的论点恰恰是，DNA 的意义取决于采集、处理和保管，而不只是实验室里的匹配（Thompson 1996, 827–828, 834–841, 847）。

**改动**：在 04:15 报告的“记录弱点”之后加入“保管链（模拟）”一节，按时间列出每一次封存。它仍然只是教学化的模拟，不是完整的 LAPD 程序；但它让“证据链是被做出来的”这句话在界面上有一个具体位置。设计理由见 `../week-09/research/design_document.md` 第 6 节与 `../week-09/research/research_journal.md` 的 2026-11-04 条目。

## 11. 文件

```text
week-08/
├── README.md                 # 本文件：索引、运行、来源、困难
├── sources.md                # 注释来源清单与冲突
├── evidence-table.md         # 部件—标记—来源表
├── prompts.md                # system prompt、输入 schema、模型设置、费用
├── questions.md              # 未解决的问题
├── artifacts/
│   ├── README.md             # 日志格式与说明
│   └── .gitignore            # 日志不提交
└── scene/
    ├── server.py             # 标准库服务器 + 真实 API + 世界检查 + 日志
    ├── README.md             # 运行与架构短说明
    ├── data/scene.json       # 地点、物证、推断、来源、NPC 事实
    └── static/
        ├── index.html        # 页面
        ├── style.css         # 样式
        └── app.js            # 交互、地图、状态、推断评估
```

## 12. 未解决的问题

见 [`questions.md`](questions.md)。其中最重要的三个：

1. 后门血迹的准确数量/形状，能否用原始现场图和照片链确定？
2. 两名死者的精确位置与走道/台阶的相对关系，能否用 People's 165/593 等图确定？
3. 14 名警察、狗、媒体和家属各自在什么时间、什么位置留下痕迹？这需要完整的现场日志和保管链，而不是一句“现场被污染了”。

---

## 13. 交作业检查清单

- [x] **Repository link, with an index**：本 README；模拟在 `scene/`。
- [x] **The simulation itself**：本地 `python3 server.py`，打开 `http://localhost:8000`；有 key 时可实时模型，无 key 时可离线演示。
- [x] **“Why not a film?”**：第 9 节；页面右上角按钮。
- [x] **Source list**：`sources.md`；页面“来源”面板。
- [x] **Table of parts marked evidenced / inferred / invented**：`evidence-table.md`；页面“来源 → 完整表”。
- [x] **What each tool did, what the AI did, what I checked myself**：第 7 节。
- [x] **At least one real difficulty, with its example**：第 10 节（后门血迹数量、Nicole 位置、API key、伦理、合成人物、来源等级）。
- [x] **Keep every prompt, input, output and cost**：`prompts.md` + `artifacts/api_log.jsonl`（本地；不提交）。
- [x] **Large files out of Git / API keys out of Git**：`artifacts/` 本地忽略；key 只从环境变量读取。
- [x] **Unresolved questions**：`questions.md`（根目录也加了 Week 08 摘要）。

## 14. 三分钟课堂演示

1. 打开页面；用 **WASD / 方向键**走近前门的黄色标记，按 **E** 观察“黄色警戒带”，按 **2** 放比例尺，按 **3** 拍照。
2. 沿走道中间往东走（会踩到血迹区，日志记一次扰动），走到“走道东段血滴”旁按 **E**；再按 **2 / 3** 拍照。
3. 继续往西看渐淡鞋印；走到后门按 **E** 记录“后门血迹”。
4. 按 **T** 问 Reyes：“后门代表什么？”有 key 时他会自己决定动作/回答；无 key 时是 fallback。
5. 在“推断”里写“袭击者沿走道向西，从后门离开”，看系统给“记录支持 / 部分支持 / 无法确定”的哪一种。
6. 点“结束班次”，看报告里的记录弱点、模型调用和费用。

---

**最后一句**：这个模拟不要求你相信某个结论。它要求你在离开时能说清楚：我看见了什么，我推断了什么，我为了让它运转而虚构了什么，以及我的记录不能支持什么。
