---
framework: react
theme: exhibit
title: "875 S Bundy：证据不是被发现的，是被做出来的"
routerMode: hash
layout: cover
kicker: DHG 508 · Week 9 · Situate and Explain Your AI Design
meta: 10-Minute Presentation
duration: 10min
timer: countdown
---

# 875 S Bundy

**证据不是被发现的，是被做出来的。**

一个关于犯罪现场记录的历史模拟。不是猜凶手。

::by::

Week 8 → Week 9 · 空间 · 物证 · 规则 · Reyes

<!--
000–030 · 30 秒

开场只给主张：这个项目不是“O.J. Simpson 案互动版”，而是一个关于证据如何被做出来的模拟。
Week 9 我要做三件事：展示设计、把它放进三篇文献的讨论、说清楚技术栈。
-->

---
kicker: 01 · What it is
---

# 你是 01:30–04:15 的记录员，不是侦探。

<div class="body col">
<div class="cols">
<div>
<div class="head">What you do</div>
<p><b>看</b> · <b>拍</b> · <b>量</b> · <b>封存</b> · <b>推断</b></p>
<p>你的工作不是猜出凶手，而是决定：看什么、拍什么、量什么、装什么、留下什么。</p>
</div>
<div class="red">
<div class="head">What changes</div>
<p>位置改变视野；时间改变顺序；顺序改变后来者能知道的。</p>
<p>你写下的记录，会变成证据——也会变成被攻击的缺口。</p>
</div>
</div>
<div class="frame" style="flex:1; padding:18px 18px 12px;">
<span class="label red">Live simulation · http://localhost:8000</span>
<iframe src="http://localhost:8000/?embed=1" title="875 S Bundy simulation" style="width:100%; height:430px; border:0; background:#fff;"></iframe>
<div class="cap">若端口未启动：切到下一页的截图 <code>assets/bundy-scene.png</code>。</div>
</div>
</div>

::foot::

Week 8 project · `508-coursework/week-08/scene/` · Python stdlib server + HTML/CSS/JS/SVG.

<!--
030–140 · 1 分 10 秒

现场演示：打开 http://localhost:8000，让观众看到“记录员”的动作。
只讲“用户能做什么”，不讲模型。强调：没有关卡，没有输赢；这不是侦探游戏。
如果页面/端口失败，切到下一页的截图。
-->

---
kicker: 02 · Space
---

# 空间不是背景，是第一个约束。

<div class="body col">
<div class="cols">
<div>
<div class="head">What you see</div>
<p>2D 平面图：Bundy 人行道、前门、前走道东/西段、台阶、北侧花园、后门、后巷、Jeep、树。</p>
<p>点击虚线圆点移动；只能去相邻位置。</p>
</div>
<div class="red">
<div class="head">Why it matters</div>
<p>站在走道上，你看不见花园的另一侧；站在花园里，你看不见后门。</p>
<p>路线不是装饰：<b>绕草地边缘</b>（安全，+2 分钟）或 <b>沿走道</b>（快，可能扰动痕迹）。</p>
</div>
</div>
<div class="frame" style="flex:1; padding:14px;">
<span class="label">Plan · not to scale</span>
<img src="./assets/bundy-map.png" alt="875 S Bundy 现场平面图" style="width:100%; height:420px; object-fit:contain; background:#1a2426;" />
</div>
</div>

::foot::

地点关系：S2 Riske 证词、S3 Rossi 证词、S5 LA Times 1994-06-14；墙线/距离/角度为 inferred 或 invented。

<!--
140–250 · 1 分 10 秒

展示平面图；点两个相邻位置，说明“只能去相邻”。
关键句：位置决定你能看见什么，也决定你看不见什么。
提醒：平面图是示意，不按比例；这不是“还原现场照片”，是设计过的抽象。
-->

---
kicker: 03 · Objects
---

# 证据不是物品本身，而是物品加上一串记录动作。

<div class="body col">
<div class="cols">
<div>
<div class="head">21 个物证点</div>
<p>手套 · 帽子 · 信封 · 寻呼机 · 血滴 · 鞋印 · 后门血迹 · 狗爪印 · Jeep · 警戒带 · 14 名警察到过现场……</p>
<p>每一件都带 <code>evidenced</code> / <code>inferred</code> / <code>invented</code> 标记和来源编号。</p>
</div>
<div class="red">
<div class="head">Four states</div>
<p><b>未记录 → 已观察 → 已拍照 → 已放比例尺 → 已封存</b></p>
<p>先观察，再拍照；先拍照，再封存。顺序错了，记录就出现缺口。</p>
</div>
</div>
<div class="frame hot">
<span class="label">The move</span>
<div class="text" style="font-size:30px">证据不是“拿到即赢”；它是一个需要定位、说明和辩护的物件。</div>
</div>
</div>

::foot::

完整部件—标记—来源表：`week-08/evidence-table.md`。`evidenced` 只表示“有来源这样说”，不表示来源无冲突。

<!--
250–400 · 1 分 30 秒

展示一个物证：先观察，再拍照；可以先放比例尺，也可以不放。
关键句：证据不是物品本身，而是物品加上一串记录动作。
过渡：这些顺序不是 UI 装饰，它们就是模拟的论点。
-->

---
kicker: 04 · Rules
---

# 规则就是论点。

<div class="body col">
<div class="route">
<div class="step"><span class="yr">01</span><p class="what">位置</p><p class="how">只能去相邻地点</p></div><div class="arrow">→</div>
<div class="step"><span class="yr">02</span><p class="what">时间</p><p class="how">每个动作 2–6 分钟</p></div><div class="arrow">→</div>
<div class="step"><span class="yr">03</span><p class="what">顺序</p><p class="how">观察 → 拍照 → 封存</p></div><div class="arrow">→</div>
<div class="step red"><span class="yr">04</span><p class="what">后果</p><p class="how">污染/缺口被记录</p></div>
</div>
<div class="frame hot">
<span class="label">Frasca 2003 · preprint pp. 3, 5–6</span>
<div class="text" style="font-size:27px">“to simulate is to model a (source) system through a different system which maintains to somebody some of the behaviors of the original system.”<br/><br/><mark>模拟的修辞在规则和难度里，不在固定的故事里。</mark></div>
</div>
<div class="cols">
<div><div class="head">Film</div><p>固定镜头、固定剪辑；几小时压成几分钟；告诉你哪条线索重要。</p></div>
<div class="red"><div class="head">This simulation</div><p>你只有一个位置、一支手电、有限时间；你必须选择，并承担记录后果。</p></div>
</div>
</div>

::foot::

Frasca, “Simulation versus Narrative,” in *The Video Game Theory Reader* (Routledge, 2003), DOI 10.4324/9780203700457-17; locators from author preprint PDF, pp. 1–8.

<!--
400–520 · 1 分 20 秒

这是“为什么不是电影”的核心页。
Frasca：模拟不是固定叙事，它建模行为/规则；作者可以通过规则/难度表达论点。
我的设计：没有“指认凶手”的 win condition；成功是一个诚实的记录。
这也是对 Frasca 的一点修正：不是所有模拟都要 ludus 的输赢结构。
-->

---
kicker: 05 · Photography
---

# 照片不是自动的真相，它是被做出来的证据。

<div class="body col">
<div class="cols">
<div>
<div class="head">What you do</div>
<p>先观察，才允许拍照。</p>
<p>可以先放比例尺，也可以不放；没有比例尺的照片会被标成记录弱点。</p>
<p>报告会列出“几张照片没有比例尺”。</p>
</div>
<div class="red">
<div class="head">Mnookin 1998 · pp. 47, 56, 65</div>
<p>照片可能“do more than illustrate; it might persuade”（p. 47）；它不能像证人一样被交叉询问，“may testify falsely with impunity”（p. 56）。</p>
<p>“Evidence was something to be constructed as well as collected.”（p. 65）</p>
</div>
</div>
<div class="frame hot">
<span class="label">The design move</span>
<div class="text" style="font-size:30px">把“illustration vs proof”的争论，变成“这张照片能不能在报告里站住”的具体选择。</div>
</div>
</div>

::foot::

Mnookin, “The Image of Truth,” *Yale Journal of Law & the Humanities* 10.1 (1998): 1–74. 另见 p. 2（机械客观性；O.J. Simpson 民事案的 Bruno Magli 鞋照片）。

<!--
520–630 · 1 分 10 秒

展示拍照/比例尺。Mnookin 讲的是法庭事后如何争论照片的地位；模拟把这件事提前到现场。
关键句：照片不是“拿到一张图”，而是“在什么位置、有没有比例尺、先拍还是先装袋”的一系列选择。
-->

---
kicker: 06 · DNA / chain of custody
---

# DNA 的意义，在实验室之前就被决定了。

<div class="body col">
<div class="cols">
<div>
<div class="head">What the simulation does</div>
<p>“先观察、再拍照、再封存”是硬顺序；直接走过痕迹区会被记为扰动。</p>
<p>04:15 报告新增 <b>“保管链（模拟）”</b>：按时间列出每次封存。</p>
<p>Reyes 不能用 DNA/审判结果——1994 年凌晨的侦探也不该知道。</p>
</div>
<div class="red">
<div class="head">Thompson 1996 · pp. 827–828, 834–837, 847</div>
<p>陪审团完全可以合理地认为 DNA 证据“deserved little or no weight”（p. 827）。</p>
<p>真正的问题是采集/处理的交叉污染、缺少 initials、血样保管与数量争议；统计没有反映错误率（pp. 827–828, 847）。</p>
</div>
</div>
<div class="frame hot">
<span class="label">The change I made after reading Thompson</span>
<div class="text" style="font-size:30px">报告从“封存了几件”，变成“谁在什么时候封存了什么”。</div>
</div>
</div>

::foot::

Thompson, “DNA Evidence in the O.J. Simpson Trial,” *University of Colorado Law Review* 67.4 (1996): 827–858；本文引用 pp. 827–828, 834–837, 847, 857.

<!--
630–740 · 1 分 10 秒

这是研究改变设计的地方：读完 Thompson 后，我在报告里加了“保管链（模拟）”。
Thompson 讨论的是实验室之前的决定；模拟让玩家在实验室之前就做出这些决定。
不要说“DNA 证明了什么”；说“DNA 为什么会被争论”。
-->

---
kicker: 07 · Reyes
---

# 模型只提议；世界决定发生什么。

<div class="body col">
<div class="route">
<div class="step"><span class="yr">01</span><p class="what">Situation</p><p class="how">位置 · 可见物证 · 相邻地点 · 最近事件</p></div><div class="arrow">→</div>
<div class="step"><span class="yr">02</span><p class="what">Model</p><p class="how">返回一个 JSON 动作</p></div><div class="arrow">→</div>
<div class="step"><span class="yr">03</span><p class="what">World check</p><p class="how">可见？相邻？可采集？</p></div><div class="arrow">→</div>
<div class="step red"><span class="yr">04</span><p class="what">Page</p><p class="how">执行或拒绝；写入日志</p></div>
</div>
<div class="cols">
<div>
<div class="head">Reyes is synthetic</div>
<p>A. Reyes 是合成的值班侦探（invented），不是任何真实警员；台词是模拟，不是引语。</p>
<p>只知道 1994-06-13 04:15 前的事；不能指认嫌疑人；不能编造事实/引语。</p>
</div>
<div class="red">
<div class="head">No key</div>
<p>走离线 fallback；页面/日志明确标成 <code>fallback</code>，费用 $0。</p>
<p>fallback 不是 agentic 模型；不把 fallback 当成模型行为。</p>
</div>
</div>
</div>

::foot::

`week-08/prompts.md`（system prompt、动作 schema、world check）；`scene/server.py`（`check_world`、`parse_action`、JSONL 日志、费用估算）。

<!--
740–830 · 50 秒

不要背代码。讲清楚“模型只提议，世界检查”这个循环。
强调：Reyes 是合成的、受限的；没有 key 时是 fallback，不冒充 agentic。
-->

---
kicker: 08 · Technical stack
---

# 零依赖的本地模拟，加一个受限的真实模型调用。

<div class="body col">
<div class="cols">
<div>
<div class="head">Stack</div>
<p><b>Python 3 stdlib</b> · HTTP server / <code>/api/agent</code> / JSONL / 费用估算</p>
<p><b>HTML/CSS/JS/SVG</b> · 无框架、无 CDN、离线可用</p>
<p><b>scene.json</b> · 地点/物证/来源/NPC facts</p>
<p><b>DeepSeek / OpenRouter</b> · JSON mode；无 key 时 fallback</p>
</div>
<div class="red">
<div class="head">Why</div>
<p>课堂能跑；代码可读、可审查；数据/代码分离；模型可换；无 key 也能演示。</p>
</div>
</div>
<div class="frame hot">
<span class="label">Limits</span>
<div class="text" style="font-size:27px">2D 示意、不按比例；无真实照片；fallback 不是 agentic；模型仍可能幻觉；不是完整 LAPD 程序；单机、无鉴权/TLS；费用是估算。</div>
</div>
</div>

::foot::

`week-08/README.md` §3–§8；`scene/server.py`；`scene/static/app.js`；`scene/data/scene.json`。

<!--
830–910 · 40 秒

讲三层：浏览器（原生 DOM/SVG）→ 本地 Python（静态 + agent check + log）→ 外部模型。
挑 2 个“为什么”和 3 个“限制”。重点：这是可演示、可审查的课堂原型，不是产品。
-->

---
kicker: 09 · Contribution
---

# 把事后的证据争论，提前成可玩的记录实践。

<div class="body col">
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;align-items:stretch">
<div class="frame hot"><span class="label">Thompson 1996</span><div class="text" style="font-size:24px">DNA 的意义取决于采集/处理/保管。<br/><br/><em>→ 保管链（模拟）</em></div></div>
<div class="frame hot"><span class="label">Mnookin 1998</span><div class="text" style="font-size:24px">照片在 illustration 和 proof 之间摇摆；证据是做出来的。<br/><br/><em>→ 比例尺/顺序/记录弱点</em></div></div>
<div class="frame hot"><span class="label">Frasca 2003</span><div class="text" style="font-size:24px">模拟的修辞在规则里，不在固定故事里。<br/><br/><em>→ 位置/时间/顺序/污染</em></div></div>
</div>
<div class="frame hot">
<span class="label">The contribution</span>
<div class="text" style="font-size:28px">把庭审事后关于“证据是否可靠”的争论，提前变成现场中可玩的、可审计的记录实践；并且拒绝侦探类型的“指认凶手” payoff。</div>
</div>
</div>

::foot::

3 点：可审计的记录（来源标签/记录弱点/保管链/JSONL 日志）；规则作为历史论证；对“AI 侦探”的克制。

<!--
910–940 · 30 秒

这是全场最重要的一页。三篇文献分别对应三个设计决定；贡献不是新模型，而是一个可复用的互动模式。
可以现场点开报告，让观众看到“记录弱点”和“保管链（模拟）”。
-->

---
kicker: 10 · Limits and close
---

# 它不能替代历史学；它让你看见记录的选择。

<div class="body col">
<div class="cols">
<div>
<div class="head">Still unresolved</div>
<p>后门血迹的准确数量/形状；两名死者的精确位置；14 名警察/狗/媒体/家属各自留下什么痕迹。</p>
<p>“记录支持”只是教学启发式；不是历史学或法庭标准。</p>
</div>
<div class="red">
<div class="head">Limits</div>
<p>2D 示意图；无真实照片/血腥图像（伦理选择）；fallback 不是 agentic；模型仍可能幻觉；单机/无鉴权。</p>
</div>
</div>
<div class="frame hot">
<span class="label">One sentence</span>
<div class="text" style="font-size:31px">这个模拟不要求你相信某个结论；它要求你说清楚：我看见了什么，我推断了什么，我为了让它运转虚构了什么，以及我的记录不能支持什么。</div>
</div>
</div>

::foot::

Thank you · questions welcome · live simulation: `http://localhost:8000`

<!--
940–1000 · 20 秒

收束：不要承诺“还原真相”；承诺“看见记录的选择”。
留 20–30 秒给问题。Q&A 预案在 research/outline.md。
-->
