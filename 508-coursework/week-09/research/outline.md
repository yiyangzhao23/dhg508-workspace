# 10-Minute Presentation Outline · 875 S Bundy

**Central claim:** 这个模拟不教“谁杀了人”，而教“证据如何被做出来”：
玩家的位置、顺序和记录选择，决定了后来者能知道什么、不能知道什么。

**Total:** 10:00 · 11 slides · 3 scholarly works (Thompson 1996; Mnookin 1998;
Frasca 2003).

| # | Time | Slide | What the audience sees / hears | Scholar | Design part |
|---|---|---|---|---|---|
| 1 | 0:00–0:30 | Cover | 标题 + 一句话主张；说明这是 Week 8 的 Bundy 模拟 | — | — |
| 2 | 0:30–1:40 | What it is | 现场打开 `http://localhost:8000`；四个动作：看/拍/量/封存；用截图 fallback | — | 整体回路 |
| 3 | 1:40–2:50 | Part 1 · 空间 | 平面图；只能去相邻位置；安全绕行 vs 沿走道；不按比例 | — | space |
| 4 | 2:50–4:00 | Part 2 · 物证 | 21 个物证点；evidenced/inferred/invented；观察→拍照→比例尺→封存 | — | objects / evidence |
| 5 | 4:00–5:20 | Part 3 · 规则 | 时间、路线、污染、推断评估；“论点写在规则里” | **Frasca 2003** | mechanics |
| 6 | 5:20–6:30 | Part 4 · 照片 | 没有比例尺的照片会被标；照片是“做出来的证据” | **Mnookin 1998** | photography |
| 7 | 6:30–7:40 | Part 5 · DNA/保管链 | 报告新增“保管链（模拟）”；Reyes 不能用 DNA/审判结果 | **Thompson 1996** | chain of custody |
| 8 | 7:40–8:30 | Part 6 · Reyes | 模型只提议，世界检查；fallback 不冒充 agentic | — | agent / world check |
| 9 | 8:30–9:10 | Technical stack | Python stdlib + 原生 HTML/CSS/JS/SVG + JSON + DeepSeek/OpenRouter + JSONL | — | stack |
| 10 | 9:10–9:40 | Contribution | 把庭审事后争论提前成可玩、可审计的记录实践；拒绝“指认凶手” payoff | all three | contribution |
| 11 | 9:40–10:00 | Limits / close | 2D/无真实照片/fallback/模型幻觉；一句话收束 | — | limits |

## Slide-by-slide notes

### 1. Cover (0:00–0:30)

- 标题：**875 S Bundy：证据不是被发现的，是被做出来的**
- 副标题：一个关于犯罪现场记录的历史模拟；不是猜凶手。
- 一句话：Week 9 我不讲“O.J. Simpson 案是什么”，我讲这个模拟为什么必须是模拟。

### 2. What it is (0:30–1:40)

- 现场动作：打开 `http://localhost:8000`；让观众看到“记录员”的四个动作：
  看、拍、量、封存。
- 如果页面/端口失败：切到 `assets/bundy-scene.png`。
- 说清楚：你是 01:30–04:15 的记录员；你的工作不是猜凶手，而是决定
  看什么、拍什么、量什么、装什么、留下什么。
- 过渡：先看空间，因为空间是第一个约束。

### 3. Part 1 · Space (1:40–2:50)

- 展示：平面图；点击虚线圆点移动；只能去相邻位置。
- 关键句：站在走道上，你看不见花园的另一侧；站在花园里，你看不见后门。
- 设计选择：路线不是装饰——“绕草地边缘（安全，+2 分钟）”或“沿走道
  （快，可能扰动痕迹）”。
- 提醒：平面图是示意，不按比例；地点关系有来源，几何是 inferred/invented。

### 4. Part 2 · Objects / evidence (2:50–4:00)

- 展示：物证点、`evidenced/inferred/invented` 标签、来源面板。
- 关键句：证据不是物品本身，而是物品加上一串记录动作。
- 设计选择：先观察，再拍照；先拍照，再封存。没有比例尺的照片会被标出来。
- 过渡：这些顺序不是 UI 装饰，它们就是模拟的论点。

### 5. Part 3 · Rules (4:00–5:20) — **Frasca**

- **Frasca 的论点**：模拟不是只保留对象的视听特征，而是建模行为；
  “to simulate is to model a (source) system...” (preprint p. 3)。电影的序列
  是固定的；模拟的序列不是固定的，玩家可以重复、试验、失败 (pp. 5–6)。
  作者可以通过规则/难度表达“变化有多可能”，而不只是讲一个故事 (p. 6)。
- **我的设计**：位置、时间、顺序、污染、推断评估——论点写在规则里。
- **我的贡献**：没有“指认凶手”的 win condition；成功是一个诚实的记录。
  这用了 Frasca 的模拟理论，也把 `paidia` 的开放性用来做认识论训练，
  而不是娱乐/宣传。

### 6. Part 4 · Photography (5:20–6:30) — **Mnookin**

- **Mnookin 的论点**：照片有“机械客观性”的说服力 (p. 2)，但法院用类比把它
  压成“illustration” (pp. 45–48)；照片可能“do more than illustrate; it might
  persuade” (p. 47)，却不能像证人一样被交叉询问，“may testify falsely with
  impunity” (p. 56)。证据是“constructed as well as collected” (p. 65)。
- **我的设计**：拍照必须先观察；可以先放比例尺，也可以不放；没有比例尺的
  照片会被标成记录弱点。
- **我的贡献**：Mnookin 讲法庭事后如何争论照片；模拟把“照片如何被做出来”
  提前到现场，让比例尺/顺序/位置变成可操作的选择。

### 7. Part 5 · DNA / chain of custody (6:30–7:40) — **Thompson**

- **Thompson 的论点**：陪审团完全可以合理地认为 DNA 证据“deserved little or
  no weight” (p. 827)；真正的问题是 collection/handling 的交叉污染和统计
  未计入错误 (pp. 827–828, 847)；Bundy swatches 的湿转移、缺少 initials、
  Vannatter 保管血样、少了约 1.5 ml、袜子血迹 (pp. 834–837)；DNA 的价值
  包括证据链 (p. 857)。
- **我的设计**：顺序硬约束；污染记录；报告新增“保管链（模拟）”；Reyes
  不能用 DNA/审判结果。
- **我的贡献**：让“实验室之前的决定”变成可玩的选择，而不是把 DNA 做成
  “真相按钮”。

### 8. Part 6 · Reyes / world check (7:40–8:30)

- 展示：situation → model → JSON action → server check → page。
- 关键句：模型只**提议**一个动作；世界决定发生什么。它不能“声称自己做了”
  不可能的事。
- 边界：Reyes 是合成人物；只知道 1994-06-13 04:15 前的事；不能指认嫌疑人；
  不能编造事实/引语；没有 key 时 fallback 明确标注。
- 过渡：这些部分由什么技术搭起来？

### 9. Technical stack (8:30–9:10)

- **Python stdlib server**：零依赖、本地可跑、静态页面 + `/api/agent` +
  JSONL 日志 + 费用估算；限制：单机、无鉴权/TLS、非产品。
- **原生 HTML/CSS/JS/SVG**：离线、可读、可改；限制：2D、不按比例。
- **`scene.json`**：数据/代码分离；每个部件带 tag/source；限制：手工整理。
- **DeepSeek/OpenRouter JSON mode**：真实模型调用；限制：幻觉、延迟、费用、
  fallback 不是 agentic。
- 一句话：这是一个可演示、可审查的课堂原型，不是产品。

### 10. Contribution (9:10–9:40)

- 一句话：**把庭审事后关于“证据是否可靠”的争论，提前变成现场中可玩的、
  可审计的记录实践；并且拒绝侦探类型的“指认凶手” payoff。**
- 三点：
  1. 可审计的记录（来源标签、记录弱点、保管链、JSONL 日志/费用）。
  2. 规则作为历史论证（位置/时间/顺序/污染）。
  3. 对“AI 侦探”的克制（Reyes 受限、被世界检查、不能指认）。
- 连接三篇：Thompson → 保管链；Mnookin → 照片的地位；Frasca → 规则修辞。

### 11. Limits / close (9:40–10:00)

- 限制：2D 示意图；无真实照片/血腥图像（伦理选择）；fallback 不是 agentic；
  模型仍可能幻觉；不是完整 LAPD 程序；单机/无鉴权。
- 未解决：后门血迹数量/形状、死者精确位置、14 名警察/狗/媒体/家属的痕迹。
- 收束：**这个模拟不要求你相信某个结论；它要求你说清楚：我看见了什么，
  我推断了什么，我为了让它运转虚构了什么，以及我的记录不能支持什么。**

## Q&A 预案

- **“为什么不拍一个纪录片/电影？”** 电影可以给你全知视角，把几小时压成
  几分钟，让剪辑告诉你哪条线索重要。模拟只给你一个位置、一支手电和做记录
  的责任；你做的事会改变后来者能知道什么。这是 Frasca 的 simulation vs
  narrative，也是项目第 9 节“为什么不是电影”的答案。
- **“这不就是 O.J. Simpson 案的同人游戏吗？”** 不是。它不让你指认凶手，
  也不把任何审判结果当成现场自动给出的答案；它训练的是记录/证据链/不确定性。
- **“Reyes 是真实警员吗？”** 不是。A. Reyes 是合成人物；Tom Lange、
  Philip Vannatter、Mark Fuhrman 等真实人物不作为可对话角色。台词是模拟，
  不是引语。
- **“为什么没有真实现场照片？”** 真实的 Bundy 现场照片是血腥的、受版权
  保护的，也会对受害者家属造成二次伤害；模拟用示意图和文字，不用血腥图像。
- **“三篇文献够吗？”** 作业要求三篇；Daston & Galison、Chapman、Kapell &
  Elliott 是下一步线索，已标成未读，不假装引用。
