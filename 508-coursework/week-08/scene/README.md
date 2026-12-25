# Scene · 875 S Bundy

纯 HTML/CSS/JS/SVG + Python 标准库。不需要 `pip install`。

```sh
cd 508-coursework/week-08/scene
python3 server.py            # http://localhost:8000
PORT=8765 python3 server.py  # 端口被占用时
```

有 key 时：

```sh
export DEEPSEEK_API_KEY=sk-...
python3 server.py
```

或 OpenRouter：

```sh
export OPENROUTER_API_KEY=sk-or-...
export LLM_PROVIDER=openrouter
export OPENROUTER_MODEL=deepseek/deepseek-chat
python3 server.py
```

## 访客自带 key（公开演示）

页面右上角「模型设置」可以选 OpenAI / Gemini / DeepSeek / OpenRouter / 自定义 OpenAI 兼容接口，访客填自己的 key 和模型即可对话。

- key 只存在浏览器内存：刷新或关闭页面后清空，服务器不写入磁盘、不写进 `api_log.jsonl`。
- key 随每次 `/api/agent` 请求发到服务器，由服务器转发给所选服务；公开部署请用 HTTPS。
- 服务器环境变量里的 key 仍作兜底；两者都没有时，Reyes 使用离线 `fallback_agent()`。
- 费用估算按 DeepSeek 价格计算；其他服务商以各自账单为准。

## 文件

| 文件 | 作用 |
|---|---|
| `server.py` | 静态文件、`POST /api/agent`、DeepSeek/OpenRouter 调用、世界检查、JSONL 日志、费用估算 |
| `data/scene.json` | 地点、物证、推断、时间线、来源、NPC 事实 |
| `static/index.html` | 页面结构 |
| `static/style.css` | 样式 |
| `static/app.js` | 地图、状态、动作、证据清单、推断、报告、API 调用 |
| `../artifacts/api_log.jsonl` | 运行时日志（不提交） |

## 端点

- `GET /`、`/app.js`、`/style.css`、`/scene.json`
- `GET /api/health` → `{ok, provider, model, key, log}`
- `POST /api/agent` → 一个动作 + 世界检查 + usage + cost

## 设计要点

- 玩家用 WASD / 方向键在 SVG 平面图上走动（Canvas 画火柴人）；墙、围栏、建筑、Jeep 有碰撞。
- 靠近黄点按 E 调查；1–6 对应观察 / 比例尺 / 拍照 / 标记 / 测量 / 封存。
- Reyes 的 `visible_evidence` 由页面按他的 `place` 生成；他只知道自己位置能看到的东西。
- 模型返回的 `target` 由服务器检查是否可见/相邻/可采集；页面再检查顺序（观察→拍照→封存）。
- 没有 key 时走 `fallback_agent()`，页面/日志标 `fallback`，费用 $0；它不是 agentic 模型。
- 日志写 `../artifacts/api_log.jsonl`；API key 只在环境变量里。

## 测试

```sh
python3 -m py_compile server.py
python3 -m json.tool data/scene.json > /dev/null
sed 's/^boot();$//' static/app.js > /tmp/app-check.js && \
  /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc /tmp/app-check.js
curl -s http://127.0.0.1:8000/api/health
```

（macOS 自带的 JavaScriptCore 在 `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc`。）
