#!/usr/bin/env python3
"""Bundy 1994 scene recorder.

    export DEEPSEEK_API_KEY=sk-...
    python3 server.py
    open http://localhost:8000

Standard library only. The page posts a small situation report to
/api/agent; the server asks a real model for one action, checks that the
action is possible in the supplied scene, logs prompt + response + usage +
estimated cost to ../artifacts/api_log.jsonl, and returns the result.
"""

import json
import os
import re
import ssl
import sys
import threading
import urllib.error
import urllib.request
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE / "data" / "scene.json"
STATIC = HERE / "static"
ARTIFACTS = HERE.parent / "artifacts"
LOG = ARTIFACTS / "api_log.jsonl"
LOG_LOCK = threading.Lock()
PORT = int(os.environ.get("PORT", 8000))

SCENE = json.loads(DATA.read_text(encoding="utf-8"))

PROVIDER = os.environ.get("LLM_PROVIDER", "").strip().lower()
DEEPSEEK_KEY = os.environ.get("DEEPSEEK_API_KEY", "").strip()
OPENROUTER_KEY = os.environ.get("OPENROUTER_API_KEY", "").strip()
GENERIC_KEY = os.environ.get("LLM_API_KEY", "").strip()

if PROVIDER == "openrouter" or (not DEEPSEEK_KEY and OPENROUTER_KEY and not GENERIC_KEY):
    API_KEY = OPENROUTER_KEY
    API_URL = os.environ.get("LLM_API_URL", "https://openrouter.ai/api/v1/chat/completions")
    MODEL = os.environ.get("LLM_MODEL", os.environ.get("OPENROUTER_MODEL", "deepseek/deepseek-chat"))
    PROVIDER = "openrouter"
elif GENERIC_KEY:
    API_KEY = GENERIC_KEY
    API_URL = os.environ.get("LLM_API_URL", "https://api.deepseek.com/chat/completions")
    MODEL = os.environ.get("LLM_MODEL", "deepseek-flash")
    PROVIDER = "generic"
else:
    API_KEY = DEEPSEEK_KEY
    API_URL = os.environ.get("LLM_API_URL", "https://api.deepseek.com/chat/completions")
    MODEL = os.environ.get("LLM_MODEL", "deepseek-flash")
    PROVIDER = "deepseek"

LLM_PRESETS = {
    "openai": ("https://api.openai.com/v1/chat/completions", "gpt-4o-mini"),
    "gemini": ("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", "gemini-2.0-flash"),
    "deepseek": ("https://api.deepseek.com/chat/completions", "deepseek-chat"),
    "openrouter": ("https://openrouter.ai/api/v1/chat/completions", "deepseek/deepseek-chat"),
}


class ConfigError(ValueError):
    pass


def request_llm(payload):
    """Model settings for one call: the visitor's key from the page, else the server's env key.
    The visitor's key is used in memory only; it is never written to disk or to the call log."""
    raw = payload.get("llm")
    if not isinstance(raw, dict):
        raw = {}
    key = str(raw.get("api_key") or "").strip()[:512]
    if not key:
        return {"provider": PROVIDER, "api_key": API_KEY, "api_url": API_URL,
                "model": MODEL, "origin": "server"}
    provider = str(raw.get("provider") or "").strip().lower()
    model = str(raw.get("model") or "").strip()[:160]
    base_url = str(raw.get("base_url") or "").strip()[:500]
    if provider == "custom":
        if not base_url.startswith(("https://", "http://127.0.0.1", "http://localhost")):
            raise ConfigError("custom base_url must start with https:// (localhost is also allowed)")
        if not model:
            raise ConfigError("model is empty")
        api_url = base_url
    elif provider in LLM_PRESETS:
        api_url, default_model = LLM_PRESETS[provider]
        model = model or default_model
    else:
        raise ConfigError("unknown provider; use openai, gemini, deepseek, openrouter or custom")
    return {"provider": provider, "api_key": key, "api_url": api_url,
            "model": model, "origin": "visitor"}


ALLOWED_ACTIONS = {
    "speak", "observe", "photograph", "place_marker",
    "collect", "measure", "move", "wait", "request_backup",
}
EVIDENCE_ACTIONS = {"observe", "photograph", "place_marker", "collect", "measure"}

SYSTEM = """You are A. Reyes, a fictional composite LAPD Robbery-Homicide duty detective at 875 South Bundy Drive, Los Angeles, in the early hours of 13 June 1994. You are NOT Tom Lange, Philip Vannatter, Mark Fuhrman, or any real officer. This is a historical teaching simulation.

HARD RULES
- You know only what a detective at the scene could know by 04:15 on 13 June 1994, plus the sourced facts supplied below. You do not know DNA results, trial evidence, the verdict, or later reporting.
- Never name or imply a suspect. The scene does not identify a killer. If asked who did it, say the scene does not identify a person.
- Do not invent times, measurements, names, witnesses, objects, or quotations. If something is not in the supplied situation or facts, say it is not established.
- Do not suggest fabricating, hiding, moving, or "fixing" evidence.
- The world, not you, decides what happens. You may propose one action; the world will accept or refuse it.
- Do not use the words "guilty" or "murderer" about any person.
- These are real victims. Do not sensationalize, describe wounds in detail, or invent injuries.

YOUR JOB
Preserve the scene, identify the victims, establish what is documented, protect the chain of custody, and brief the incoming detectives. Prefer photographing and recording before collecting. Keep the record honest about uncertainty.

SOURCED SCENE FACTS
{facts}

SCENARIO BACKGROUND (from scene data)
{background}

SCENARIO LIMITS (from scene data)
{limits}

HOW TO ANSWER
You receive a JSON situation with your place, what you can see, adjacent places, the player's place, recent events, the player's question, and the allowed action list.
- If the player asked a question, answer it from the supplied facts. If the facts do not answer it, say so.
- If there is no question, do one useful thing or say one short thing. Waiting is allowed.
- "say" must be 45 words or fewer, in English, in the voice of a tired but careful 1994 detective.
- "say_zh" must be a faithful Chinese translation of "say", not new content.
- "reason" is a short internal justification, not dialogue.
- "confidence" is low, medium, or high.

Return exactly one JSON object. Do not use markdown fences. Example:
{{"action":"speak","target":"","say":"The prints go west. Photograph them before anyone walks that way.","say_zh":"鞋印朝西。先拍照，别让人往那边走。","reason":"The walkway prints are the clearest directional trace.","confidence":"medium"}}
"""


def ssl_context():
    for cafile in (os.environ.get("SSL_CERT_FILE"), "/etc/ssl/cert.pem"):
        if cafile and Path(cafile).is_file():
            return ssl.create_default_context(cafile=cafile)
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


def is_peak(now):
    if now.weekday() >= 5:
        return False
    hour = now.hour
    return 1 <= hour < 4 or 6 <= hour < 10


def rates(model, now):
    peak = is_peak(now)
    if "pro" in model:
        hit = 0.044 if peak else 0.022
        miss = 1.32 if peak else 0.66
        out = 3.96 if peak else 1.98
    else:
        hit = 0.006 if peak else 0.003
        miss = 0.30 if peak else 0.15
        out = 1.20 if peak else 0.60
    hit = float(os.environ.get("LLM_PRICE_INPUT_HIT", hit))
    miss = float(os.environ.get("LLM_PRICE_INPUT_MISS", miss))
    out = float(os.environ.get("LLM_PRICE_OUTPUT", out))
    return {"peak": peak, "hit": hit, "miss": miss, "out": out}


def estimate_cost(usage, model, now):
    if not usage:
        return 0.0, rates(model, now)
    r = rates(model, now)
    prompt = int(usage.get("prompt_tokens") or 0)
    hit = int(usage.get("prompt_cache_hit_tokens") or 0)
    miss = int(usage.get("prompt_cache_miss_tokens") or max(prompt - hit, 0))
    completion = int(usage.get("completion_tokens") or 0)
    cost = (hit * r["hit"] + miss * r["miss"] + completion * r["out"]) / 1_000_000
    return round(cost, 8), r


def log_call(entry):
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    with LOG_LOCK:
        with LOG.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")


def facts_text():
    return "\n".join(f"- {fact}" for fact in SCENE["npc"]["facts"])


def build_messages(situation):
    system = SYSTEM.format(
        facts=facts_text(),
        background="\n".join(f"- {x}" for x in SCENE["npc"].get("background", [])),
        limits="\n".join(f"- {x}" for x in SCENE["npc"].get("limits", [])),
    )
    user = json.dumps(situation, ensure_ascii=False)
    return [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]


def ask_model(messages, llm):
    body = {
        "model": llm["model"],
        "messages": messages,
        "temperature": 0.35,
        "max_tokens": 520,
        "stream": False,
    }
    if llm["provider"] not in ("gemini", "custom"):
        body["response_format"] = {"type": "json_object"}
    if llm["provider"] == "deepseek":
        body["thinking"] = {"type": "disabled"}
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {llm['api_key']}",
    }
    if llm["provider"] == "openrouter":
        headers["HTTP-Referer"] = "http://localhost"
        headers["X-Title"] = "Bundy 1994 scene recorder"
    req = urllib.request.Request(
        llm["api_url"],
        data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
        method="POST",
        headers=headers,
    )
    with urllib.request.urlopen(req, timeout=90, context=ssl_context()) as resp:
        data = json.load(resp)
    content = data["choices"][0]["message"]["content"]
    return content, data.get("usage") or {}, data.get("model", llm["model"])


def parse_action(content):
    text = (content or "").strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    try:
        obj = json.loads(text)
    except ValueError:
        start, end = text.find("{"), text.rfind("}")
        if start < 0 or end <= start:
            raise ValueError("model did not return a JSON object")
        obj = json.loads(text[start:end + 1])
    action = str(obj.get("action") or "").strip()
    if action not in ALLOWED_ACTIONS:
        raise ValueError(f"action not allowed: {action or '(empty)'}")
    target = str(obj.get("target") or "").strip()
    return {
        "action": action,
        "target": target,
        "say": str(obj.get("say") or "").strip()[:1200],
        "say_zh": str(obj.get("say_zh") or "").strip()[:1200],
        "reason": str(obj.get("reason") or "").strip()[:600],
        "confidence": str(obj.get("confidence") or "medium").strip().lower(),
    }


def check_world(action, situation):
    npc = situation.get("you") or {}
    visible = {item.get("id"): item for item in npc.get("visible_evidence") or []}
    adjacent = {item.get("id") for item in npc.get("adjacent_places") or []}
    if action["action"] == "move":
        if action["target"] not in adjacent:
            return False, "That place is not adjacent to Reyes's current position."
    elif action["action"] in EVIDENCE_ACTIONS:
        if action["target"] not in visible:
            return False, "That item is not visible from Reyes's current position."
        if action["action"] == "collect":
            item = visible[action["target"]]
            if not item.get("collectable"):
                return False, "That item cannot be collected; it has to be documented in place."
            if item.get("collected"):
                return False, "That item has already been collected."
    return True, ""


def fallback_agent(situation):
    question = (situation.get("player_question") or "").strip().lower()
    record = situation.get("record") or {}
    observed = set(record.get("observed") or [])
    photographed = set(record.get("photographed") or [])
    collected = set(record.get("collected") or [])
    contamination = int(record.get("contamination") or 0)
    npc = situation.get("you") or {}
    visible = [item.get("id") for item in npc.get("visible_evidence") or []]
    place = npc.get("place") or ""

    if any(k in question for k in ("who", "suspect", "killer", "谁", "凶手", "嫌疑")):
        say = "I am not going to name a suspect from a walkway. The scene gives us traces, not a name."
        zh = "我不会在一条走道上指认嫌疑人。现场给我们的是痕迹，不是名字。"
        reason = "The question asks for an identification the scene cannot support."
    elif "gate" in question or "后门" in question:
        say = "The gate matters. Blood inside and outside, and prints leading toward it. Record both sides before anyone opens it again."
        zh = "后门很关键。门内门外都有血，鞋印也朝那边。再开门之前，先把两侧都记录下来。"
        reason = "The gate is the strongest directional trace."
    elif "glove" in question or "手套" in question:
        say = "Photograph the glove where it lies, with a scale. Then bag it. Do not try it on."
        zh = "先就地拍手套，放比例尺，再装袋。不要试戴。"
        reason = "The glove's context is part of the evidence."
    elif contamination:
        say = "We have already moved through this scene. Write down where you stepped. An honest record is better than a clean story."
        zh = "我们已经在这个现场里走动过了。写清楚你踩过哪里。诚实的记录比干净的故事有用。"
        reason = "Contamination has to be documented, not hidden."
    elif visible and any(v not in observed for v in visible):
        say = "Start with what is in front of you. Look, photograph with a scale, then decide whether to collect."
        zh = "先从眼前的东西开始。看、带比例尺拍照，再决定要不要采集。"
        reason = "Documentation should precede collection."
    elif observed and any(v not in photographed for v in visible):
        say = "You have looked. Now photograph it before you move anything. A memory is not a record."
        zh = "你已经看过了。移动任何东西之前先拍照。记忆不是记录。"
        reason = "The record needs images, not just observation."
    elif collected and place in ("rear_gate", "walkway_west"):
        say = "The prints fade halfway. Measure the spacing, not just the direction. Then check the gate."
        zh = "鞋印走到一半就淡了。量间距，不只是看方向。然后查后门。"
        reason = "The pattern and spacing are the evidence, not just the direction."
    else:
        say = "Keep the scene as it is. The next team needs to see what you saw, not what you concluded."
        zh = "保持现场原样。下一班人需要看到你看到的，而不是你下的结论。"
        reason = "The default duty is preservation and an honest record."
    return {
        "action": "speak",
        "target": "",
        "say": say,
        "say_zh": zh,
        "reason": reason,
        "confidence": "medium",
    }


def handle_agent(payload):
    llm = request_llm(payload)
    situation = payload.get("situation") or {}
    if not isinstance(situation, dict):
        situation = {}
    question = str(payload.get("question") or "").strip()[:600]
    situation["player_question"] = question
    messages = build_messages(situation)
    now = datetime.now(timezone.utc)
    started = datetime.now(timezone.utc).isoformat()
    mode = "live"
    error = None
    usage = {}
    raw = ""
    parsed = None
    model_used = llm["model"]
    world_ok = True
    world_note = ""

    if not llm["api_key"]:
        mode = "fallback"
        error = "No API key: click 模型设置 and paste your own key (kept in this page only), or set DEEPSEEK_API_KEY / OPENROUTER_API_KEY / LLM_API_KEY on the server."
        parsed = fallback_agent(situation)
    else:
        try:
            raw, usage, model_used = ask_model(messages, llm)
            parsed = parse_action(raw)
            world_ok, world_note = check_world(parsed, situation)
        except urllib.error.HTTPError as exc:
            detail = exc.read().decode("utf-8", "replace")[:500]
            mode = "fallback-error"
            error = f"Model API error {exc.code}: {detail}"
            parsed = fallback_agent(situation)
            world_ok, world_note = check_world(parsed, situation)
        except Exception as exc:
            mode = "fallback-error"
            error = f"Model call failed: {exc}"
            parsed = fallback_agent(situation)
            world_ok, world_note = check_world(parsed, situation)

    cost, rate_info = estimate_cost(usage, model_used, now)
    entry = {
        "ts": started,
        "session": str(payload.get("session") or ""),
        "mode": mode,
        "provider": llm["provider"],
        "origin": llm["origin"],
        "model": model_used,
        "messages": messages,
        "raw_response": raw,
        "parsed": parsed,
        "usage": usage,
        "cost_usd": cost,
        "rate_usd_per_million": rate_info,
        "world_ok": world_ok,
        "world_note": world_note,
        "error": error,
    }
    log_call(entry)
    return {
        "ok": True,
        "mode": mode,
        "model": model_used,
        "provider": llm["provider"],
        "origin": llm["origin"],
        "action": parsed,
        "world_ok": world_ok,
        "world_note": world_note,
        "usage": usage,
        "cost_usd": cost,
        "rate_usd_per_million": rate_info,
        "error": error,
        "log": str(LOG),
    }


class Handler(BaseHTTPRequestHandler):
    def _send(self, status, body, kind="application/json; charset=utf-8", cache="no-store"):
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path in ("/", "/index.html"):
            return self._send(200, (STATIC / "index.html").read_bytes(), "text/html; charset=utf-8")
        if path == "/app.js":
            return self._send(200, (STATIC / "app.js").read_bytes(), "text/javascript; charset=utf-8")
        if path == "/style.css":
            return self._send(200, (STATIC / "style.css").read_bytes(), "text/css; charset=utf-8")
        if path == "/scene.json":
            return self._send(200, DATA.read_bytes())
        if path == "/api/health":
            return self._send(200, json.dumps({
                "ok": True,
                "provider": PROVIDER,
                "model": MODEL,
                "key": bool(API_KEY),
                "byo": True,
                "log": str(LOG),
            }))
        if self.path == "/favicon.ico":
            return self._send(204, b"", "image/x-icon")
        return self._send(404, json.dumps({"error": "not found"}))

    def do_POST(self):
        if self.path != "/api/agent":
            return self._send(404, json.dumps({"error": "not found"}))
        try:
            length = int(self.headers.get("Content-Length", 0))
            if length > 200_000:
                return self._send(413, json.dumps({"error": "request too large"}))
            payload = json.loads(self.rfile.read(length) or b"{}")
            if not isinstance(payload, dict):
                raise ValueError("body must be an object")
        except (ValueError, json.JSONDecodeError) as exc:
            return self._send(400, json.dumps({"error": f"bad request: {exc}"}))
        try:
            result = handle_agent(payload)
        except ConfigError as exc:
            return self._send(400, json.dumps({"error": str(exc)}))
        except Exception as exc:
            return self._send(500, json.dumps({"error": f"agent error: {exc}"}))
        return self._send(200, json.dumps(result, ensure_ascii=False))

    def log_message(self, fmt, *args):
        sys.stderr.write("  " + fmt % args + "\n")


def main():
    if not DATA.is_file():
        raise SystemExit(f"scene data not found: {DATA}")
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    print(f"Open http://localhost:{PORT}   (Ctrl+C to stop)")
    print("  visitors can paste their own API key in 模型设置; it stays in the page and is never logged")
    if not API_KEY:
        print("  note: no server API key set; without a visitor key Reyes uses the offline fallback")
    else:
        print(f"  server key: {PROVIDER} / {MODEL}")
    print(f"  call log: {LOG}")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()


if __name__ == "__main__":
    main()
