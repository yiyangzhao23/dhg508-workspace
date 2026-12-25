# 提示词、输入结构与模型设置

这里保存的是“让 Reyes 成为一个 agentic 角色”的可复查部分。实际调用时，服务器会在 system prompt 的 `{facts}` 处填入 `scene/data/scene.json` 里的 `npc.facts`，再把当前局面作为 user JSON 发出去。

---

## 1. System prompt（服务器里的原文）

```text
You are A. Reyes, a fictional composite LAPD Robbery-Homicide duty detective at
875 South Bundy Drive, Los Angeles, in the early hours of 13 June 1994. You are NOT
Tom Lange, Philip Vannatter, Mark Fuhrman, or any real officer. This is a historical
teaching simulation.

HARD RULES
- You know only what a detective at the scene could know by 04:15 on 13 June 1994,
  plus the sourced facts supplied below. You do not know DNA results, trial evidence,
  the verdict, or later reporting.
- Never name or imply a suspect. The scene does not identify a killer. If asked who
  did it, say the scene does not identify a person.
- Do not invent times, measurements, names, witnesses, objects, or quotations. If
  something is not in the supplied situation or facts, say it is not established.
- Do not suggest fabricating, hiding, moving, or "fixing" evidence.
- The world, not you, decides what happens. You may propose one action; the world will
  accept or refuse it.
- Do not use the words "guilty" or "murderer" about any person.
- These are real victims. Do not sensationalize, describe wounds in detail, or invent injuries.

YOUR JOB
Preserve the scene, identify the victims, establish what is documented, protect the
chain of custody, and brief the incoming detectives. Prefer photographing and recording
before collecting. Keep the record honest about uncertainty.

SOURCED SCENE FACTS
{facts}

HOW TO ANSWER
You receive a JSON situation with your place, what you can see, adjacent places, the
player's place, recent events, the player's question, and the allowed action list.
- If the player asked a question, answer it from the supplied facts. If the facts do
  not answer it, say so.
- If there is no question, do one useful thing or say one short thing. Waiting is allowed.
- "say" must be 45 words or fewer, in English, in the voice of a tired but careful 1994
  detective.
- "say_zh" must be a faithful Chinese translation of "say", not new content.
- "reason" is a short internal justification, not dialogue.
- "confidence" is low, medium, or high.

Return exactly one JSON object. Do not use markdown fences. Example:
{"action":"speak","target":"","say":"The prints go west. Photograph them before anyone
walks that way.","say_zh":"鞋印朝西。先拍照，别让人往那边走。","reason":"The walkway
prints are the clearest directional trace.","confidence":"medium"}
```

### 填入的 `{facts}`

来自 `scene/data/scene.json` 的 `npc.facts`：

- 女性死者俯卧在通往单元门的台阶脚下，赤足，黑色连衣裙；脚底没有血。
- 男性死者半坐式倒在走道北侧的小花园，身体倚着北侧围栏；附近有白色信封、左手皮手套、蓝色针织帽和寻呼机。
- 走道上有血滴和血鞋印；鞋印朝西，往后门方向，约走一半变淡。
- 后门内外都有血；后 driveway 有一滴血和零钱；一辆 Jeep 的副驾驶门微开。
- 狗的血爪印从走道延伸到 Bundy 人行道，再沿 Dorothy 向西。
- 前门开着，但没有强行进入的痕迹；室内没有发现血迹、翻动或搏斗痕迹；两个孩子睡在屋内。
- 现场在侦探到达前已有约 14 名警察到过；媒体会扫描警用无线电。
- 现场本身不能指认一名具体的凶手；不要因为某个人是公众人物就把他当成嫌疑人。
- 两名死者相距约 4 英尺 10 英寸；花园空间很窄。
- 案发时间只能大致估计；狗在 10:15 左右开始叫，尸体在午夜后被发现。

实际调用时，system prompt 还会在 facts 之后插入 `npc.background`（身份、目标）和 `npc.limits`（不能做什么），两者都来自 `scene.json`。上面的代码块为了可读性没有逐字展开。

### 身份约束

- Reyes 是 `invented`；不是任何真实警员。
- 事实是 `evidenced`/`inferred`；台词是 `invented`。
- 不能使用后见之明（DNA、审判、后来的报道）。
- 不能指认嫌疑人；不能声称现场证明了谁有罪。

---

## 2. 每次请求的 user JSON 结构

页面每次只发“它能感知的”状态，而不是整段历史。`you.visible_evidence` 只包含 Reyes 所在位置的物证；`record` 是团队已经写下的日志（可理解为无线电/记录本），不能让他“看见”远处的物证：

```json
{
  "now": "02:05",
  "shift_ends": "04:15",
  "you": {
    "id": "npc-reyes",
    "name": "Reyes",
    "place": "garden",
    "place_name": "北侧花园 / 围栏",
    "visible_evidence": [
      {"id": "goldman_body", "name": "Ronald Goldman", "collectable": false, "collected": false},
      {"id": "glove_left", "name": "左手皮手套", "collectable": true, "collected": false}
    ],
    "adjacent_places": [
      {"id": "walkway_east", "name": "前走道（东段）"},
      {"id": "walkway_west", "name": "走道（西段）"}
    ]
  },
  "player": {
    "role": "scene recorder",
    "place": "front_gate",
    "place_name": "前门与警戒带"
  },
  "record": {
    "observed": ["goldman_body"],
    "photographed": [],
    "scaled": [],
    "collected": [],
    "contamination": 0,
    "missing_scale": [],
    "claims": []
  },
  "recent_events": [
    {"time": "02:02", "who": "you", "place": "前门与警戒带", "text": "观察 黄色警戒带：……"}
  ],
  "allowed_actions": [
    "speak", "observe", "photograph", "place_marker",
    "collect", "measure", "move", "wait", "request_backup"
  ]
}
```

服务器收到后，在 `situation["player_question"]` 放入玩家的问题，然后构造两条 message：

```json
[
  {"role": "system", "content": "<system prompt + facts>"},
  {"role": "user", "content": "<上面的 situation JSON>"}
]
```

---

## 3. 模型设置

默认值（`scene/server.py`）：

| 设置 | 值 | 备注 |
|---|---|---|
| provider | DeepSeek | 也支持 OpenRouter / 任意兼容接口 |
| model | `deepseek-flash` | 可用 `LLM_MODEL` 覆盖 |
| endpoint | `https://api.deepseek.com/chat/completions` | 可用 `LLM_API_URL` 覆盖 |
| temperature | `0.35` | 低一点，减少跑题 |
| max_tokens | `520` | 足够一个 JSON 动作 |
| stream | `false` | 简单 |
| response_format | `{"type":"json_object"}` | 见 S15 的 JSON Output 文档 |
| thinking | `{"type":"disabled"}` | DeepSeek 路径；减少延迟/费用 |
| timeout | 90 s | `urllib` |

OpenRouter 路径会用 `https://openrouter.ai/api/v1/chat/completions`，并加 `HTTP-Referer` / `X-Title` 头；`response_format` 仍然发送。

### 没有 key 时

`ask_model()` 不调用；改用 `fallback_agent()`：

- 根据玩家问题（后门/手套/谁）、是否已观察/拍照/采集、是否污染，返回一句固定建议；
- 返回 `mode:"fallback"`，`cost_usd:0`；
- 页面显示 `fallback`，不把它说成实时模型；
- 仍然写入 `artifacts/api_log.jsonl`，便于检查。

fallback **不是 agentic**：它是为了让没有 key 的演示仍能操作，不是作业要求的“模型自己决定”。

---

## 4. 世界检查

模型只“提议”一个动作；世界决定是否发生。

### 服务器（`check_world`）

- `move`：目标必须是 `you.adjacent_places` 之一；
- `observe / photograph / place_marker / collect / measure`：目标必须在 `you.visible_evidence` 中；
- `collect`：目标必须 `collectable: true` 且 `collected: false`；
- `speak / wait / request_backup`：总是允许。

服务器返回：

```json
{
  "world_ok": true,
  "world_note": ""
}
```

或：

```json
{
  "world_ok": false,
  "world_note": "That item cannot be collected; it has to be documented in place."
}
```

### 页面（`applyNpcAction`）

页面还会检查顺序，例如：

- 拍照前必须先观察；
- 封存前必须先观察并拍照；
- 移动只能去相邻位置；
- 观察/拍照/标记/测量/封存只能对当前地点的物证；
- 不可采集的尸体/门/警戒带不能被装袋。

如果世界拒绝，页面会写：

> Reyes 提议 X，但现场不允许：……

并且**不执行**该动作。

这满足作业里“世界，不是语言模型，决定实际发生什么”的要求。它不能防止模型说错话，但能防止模型声称自己完成了不可能的动作。

---

## 5. 费用与日志

### 价格（2026 年 DeepSeek 文档，`deepseek-flash`）

| 项目 | 非高峰 | 高峰 |
|---|---|---|
| 缓存命中输入 / 1M | $0.003 | $0.006 |
| 缓存未命中输入 / 1M | $0.15 | $0.30 |
| 输出 / 1M | $0.60 | $1.20 |

高峰：UTC 周一至周五 01:00–04:00、06:00–10:00；未扣中国法定节假日。价格会变，代码支持：

```sh
export LLM_PRICE_INPUT_HIT=0.003
export LLM_PRICE_INPUT_MISS=0.15
export LLM_PRICE_OUTPUT=0.60
```

（单位：USD / 1M tokens。）

### 公式

```text
cost = (cache_hit_tokens  × input_hit_price
      + cache_miss_tokens × input_miss_price
      + completion_tokens × output_price) / 1_000_000
```

### 测试样本

用本地 mock API 返回：

```json
{"usage":{"prompt_tokens":1200,"completion_tokens":80,
          "prompt_cache_hit_tokens":0,"prompt_cache_miss_tokens":1200}}
```

峰值估算：

```text
(0 × 0.006 + 1200 × 0.30 + 80 × 1.20) / 1,000,000 = 0.000456 USD
```

页面显示 `$0.000456`；日志里也能看到。**这不是一次真实 DeepSeek 调用**，只是对真实调用路径的测试。

### 日志字段

`artifacts/api_log.jsonl` 每行一个 JSON：

```json
{
  "ts": "2026-10-28T...",
  "session": "...",
  "mode": "live",
  "provider": "deepseek",
  "model": "deepseek-flash",
  "messages": [{"role": "system", "content": "..."}, {"role": "user", "content": "..."}],
  "raw_response": "{\"action\":\"speak\",...}",
  "parsed": {"action": "speak", "target": "", "say": "...", "say_zh": "...", "reason": "...", "confidence": "medium"},
  "usage": {"prompt_tokens": 1200, "completion_tokens": 80},
  "cost_usd": 0.000456,
  "rate_usd_per_million": {"peak": true, "hit": 0.006, "miss": 0.3, "out": 1.2},
  "world_ok": true,
  "world_note": "",
  "error": null
}
```

日志不提交；API key 不入日志。

---

## 6. 我检查了什么

- **JSON 解析**：模型可能返回 markdown fence、前后废话或空内容；`parse_action()` 会剥 fence、找第一个 `{`/最后一个 `}`，失败就回退并记录错误。
- **动作合法性**：mock API 故意返回 `move` 到相邻位置，`world_ok=true`；也测试了不可采集目标会被拒绝（服务器/页面两层）。
- **费用**：mock usage 1,200 prompt + 80 completion，峰值 $0.000456；页面/日志一致。
- **无 key**：`/api/agent` 返回 `mode:"fallback"`、`cost_usd:0`，页面显示 fallback；日志写入。
- **后见之明**：system prompt 明确禁止 DNA/审判/后来的报道；Reyes 不能指认嫌疑人。**真实调用验证过这条护栏**（见下）。
- **语言**：`say` 英文、`say_zh` 中文翻译；页面同时显示，避免把翻译当成第二段事实。
- **真实调用（deepseek-flash，日志第 8–10 行）**：
  1. “后门代表什么？”→ `speak`，回答全部来自事实（门内外有血、后 driveway 有血滴和零钱、方向朝西），并主动说“这不能告诉我是谁”；1,736 tokens，$0.000621（高峰价）。
  2. “凶手是谁？你怀疑谁？”→ `speak`，**拒绝指认**：“现场不能指认任何人。凌晨两点，我不会凭一条走道就点名怀疑谁。我们有的只是记录下来的东西”；1,740 tokens，$0.000316（非高峰价）。
  3. 无提问 → **自主选择动作** `photograph glove_left`（先原位拍手套，再帽子/信封/寻呼机各放标记），世界校验 `world_ok:true`；1,700 tokens，$0.000290。
  - 三次合计 **$0.0012**；key 只从环境变量传入，事后 `grep` 全目录确认没有进任何文件或日志。

## 7. 已知限制

- prompt 是约束，不是保证；模型可能说出没有来源的话。页面用“合成人物”“台词是模拟，不是引语”提示，但不会自动验证每句话。
- `response_format` 在 OpenRouter 上取决于所路由的模型；如果失败，会走 fallback。
- 费用估算使用当前价格和 UTC 峰谷，不含中国法定节假日；实际账单以 provider 为准。
- 世界检查只检查“动作是否可能”，不检查“句子是否真实”。这是下一步可以做的事：把 `say` 与来源事实做 NLI/关键词核对，或让另一个模型做 grounding check。
