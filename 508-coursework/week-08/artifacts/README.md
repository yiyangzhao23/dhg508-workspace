# Artifacts

本目录存放运行时生成的东西，**不提交到 Git**（除本 README 与 `.gitignore`）。

## `api_log.jsonl`

每次 `/api/agent` 调用追加一行 JSON，包含：

- `ts`、`session`、`mode`（`live` / `fallback` / `fallback-error`）
- `provider`、`model`
- `messages`：完整 system + user prompt
- `raw_response`：模型原始返回（若有）
- `parsed`：解析后的动作
- `usage`：provider 返回的 token 用量
- `cost_usd`：按当前价格估算的费用
- `rate_usd_per_million`：本次使用的价格与峰谷
- `world_ok` / `world_note`：世界检查结果
- `error`：错误信息（若有）

### 注意

- 日志里有完整 prompt 和玩家问题；如果玩家输入了个人信息，日志也会保存。
- 日志**不包含 API key**；key 只从环境变量读取。
- `artifacts/` 被本地 `.gitignore` 排除；如果要分享日志，请先检查/脱敏。
- 课堂演示前可以清空：

```sh
: > artifacts/api_log.jsonl
```

- 没有 key 时，日志里会有 `mode:"fallback"`、`cost_usd:0` 的记录；这是正常的。
- 用 mock API 测试时，日志里的 `provider:"generic"`、`model:"test-model"` 不是真实模型。

## 其他

如果以后加入截图、录屏、OCR 或大 JSON，也放在这里，不要放进 `scene/static/`。
