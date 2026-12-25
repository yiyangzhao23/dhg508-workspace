const $ = (id) => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";

let SCENE;
let PLACES = {};
let EVIDENCE = {};
let SOURCES = {};
let CLAIMS = [];
let PIN_INDEX = {};

const state = {
  session: ((typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now())),
  time: 90,
  place: "front_gate",
  npcPlace: "garden",
  route: "safe",
  selected: null,
  player: { x: 286, y: 340, facing: 1, moving: false, phase: 0 },
  keys: new Set(),
  stepped: new Set(),
  canvas: null,
  ctx: null,
  observed: new Set(),
  photographed: new Set(),
  scaled: new Set(),
  missingScale: new Set(),
  marked: new Set(),
  collected: new Set(),
  measured: new Set(),
  contamination: [],
  claims: [],
  log: [],
  steps: 0,
  ended: false,
  apiCalls: [],
  chain: [],
};

const INTERACT_RADIUS = 56;
const LIST_RADIUS = 78;
const DANGER_RADIUS = 15;
const PLAYER_SPEED = 96;
const TRACE_EVIDENCE = new Set([
  "blood_drops", "shoeprints", "blood_drops_west", "shoeprints_west",
  "blood_pool", "gate_blood", "paw_prints",
]);

const LLM_PRESETS = {
  openai: { label: "OpenAI · GPT", model: "gpt-4o-mini" },
  gemini: { label: "Google Gemini", model: "gemini-2.0-flash" },
  deepseek: { label: "DeepSeek", model: "deepseek-chat" },
  openrouter: { label: "OpenRouter", model: "deepseek/deepseek-chat" },
  custom: { label: "自定义 OpenAI 兼容接口", model: "" },
};
const llm = { provider: "openai", key: "", model: "", baseUrl: "" };
let startPromptPending = false;
let modalKind = null;

function llmPayload() {
  if (!llm.key) return null;
  return { provider: llm.provider, api_key: llm.key, model: llm.model, base_url: llm.baseUrl };
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function evidenceDist(ev) {
  return dist(state.player.x, state.player.y, ev.x, ev.y);
}

function nearbyEvidence(radius = LIST_RADIUS) {
  return Object.values(EVIDENCE)
    .map((ev) => ({ ev, d: evidenceDist(ev) }))
    .filter((x) => x.d <= radius)
    .sort((a, b) => a.d - b.d)
    .map((x) => x.ev);
}

function nearestEvidence(radius = INTERACT_RADIUS) {
  const list = nearbyEvidence(radius);
  return list.length ? list[0] : null;
}

function canWalk(x, y) {
  if (x < 186 || x > 904 || y < 246 || y > 612) return false;
  const inSteps = x >= 440 && x <= 536 && y >= 382 && y <= 432;
  if (x >= 300 && x <= 828 && y >= 390 && y <= 606 && !inSteps) return false;
  if (y < 282 && !(x >= 480 && x <= 672)) return false;
  if (x >= 808 && x <= 878 && y >= 438 && y <= 482) return false;
  return true;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function escapeHtml(value) {
  const d = document.createElement("div");
  d.textContent = value == null ? "" : String(value);
  return d.innerHTML;
}

function fmtTime(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.round(minutes % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function fmtLeft(minutes) {
  const left = Math.max(0, SCENE.settings.end_minutes - minutes);
  const h = Math.floor(left / 60);
  const m = left % 60;
  if (h && m) return `剩余 ${h} 小时 ${m} 分`;
  if (h) return `剩余 ${h} 小时`;
  return `剩余 ${m} 分`;
}

function placeName(id) {
  return PLACES[id] ? PLACES[id].name : id;
}

function visibleEvidence(place = state.place) {
  return Object.values(EVIDENCE).filter((ev) => ev.place === place);
}

function tagBadge(tag) {
  return `<span class="tag ${escapeHtml(tag)}">${escapeHtml(tag)}</span>`;
}

function sourceLinks(ids) {
  return (ids || []).map((id) => {
    const s = SOURCES[id];
    if (!s) return escapeHtml(id);
    return `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener" title="${escapeHtml(s.title)}">${escapeHtml(id)}</a>`;
  }).join(" ");
}

function addLog(kind, place, text, tag) {
  state.log.push({
    t: state.time,
    kind,
    place,
    text,
    tag: tag || "",
  });
}

function advance(minutes) {
  if (state.ended) return false;
  state.steps += 1;
  state.time = Math.min(SCENE.settings.end_minutes, state.time + minutes);
  if (state.time >= SCENE.settings.end_minutes) {
    state.ended = true;
    addLog("system", state.place, "04:15。接班的人到了；你的记录班次结束。", "invented");
    window.setTimeout(() => {
      render();
      showReport();
    }, 350);
  }
  return true;
}

function statusOf(ev) {
  const bits = [];
  if (state.observed.has(ev.id)) bits.push("看");
  if (state.photographed.has(ev.id)) bits.push("拍");
  if (state.scaled.has(ev.id)) bits.push("尺");
  if (state.marked.has(ev.id)) bits.push("标");
  if (state.collected.has(ev.id)) bits.push("采");
  return bits.join(" · ");
}

function evalClaim(claim) {
  const has = (id) => state.observed.has(id) || state.collected.has(id);
  const support = (claim.support || []).filter(has);
  const req = (claim.requires || []).filter(has);
  const contra = (claim.contradicted || []).filter(has);
  if (claim.eval === "not_establishable") return "not-establishable";
  if (claim.eval === "contradicted" && contra.length) return "contradicted";
  if (claim.eval === "underdetermined" && req.length === (claim.requires || []).length) return "underdetermined";
  if (claim.eval === "contested" && req.length === (claim.requires || []).length) return "contested";
  if ((claim.requires || []).length > 0 && req.length === (claim.requires || []).length) return "supported";
  if (support.length > 0) return "partial";
  return "unsupported";
}

function statusLabel(status) {
  return {
    supported: "记录支持",
    partial: "部分支持",
    underdetermined: "无法确定",
    contested: "有争议",
    contradicted: "与记录冲突",
    "not-establishable": "不能由现场建立",
    unsupported: "没有支持",
  }[status] || status;
}

function buildMap() {
  const places = $("placeLayer");
  for (const p of Object.values(PLACES)) {
    const g = svgEl("g", { class: "place", "data-place": p.id, tabindex: "0", role: "button", "aria-label": p.name });
    g.appendChild(svgEl("circle", { class: "halo", cx: p.x, cy: p.y, r: 32 }));
    g.appendChild(svgEl("circle", { class: "core", cx: p.x, cy: p.y, r: 4 }));
    g.appendChild(svgEl("title")).textContent = p.name;
    g.addEventListener("click", (event) => {
      event.stopPropagation();
      if (p.id !== state.place) moveTo(p.id);
    });
    g.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (p.id !== state.place) moveTo(p.id);
      }
    });
    places.appendChild(g);
  }

  const evLayer = $("evidenceLayer");
  const ICONS = {
    clean_soles: "ev-soles", blood_pool: "ev-pool", glove_left: "ev-glove",
    knit_cap: "ev-cap", envelope: "ev-envelope", pager: "ev-pager",
    blood_drops: "ev-drops", shoeprints: "ev-prints",
    blood_drops_west: "ev-drops", shoeprints_west: "ev-prints",
    gate_blood: "ev-gate", paw_prints: "ev-paw", tape: "ev-tape",
    fourteen_officers: "ev-badge", media_scanner: "ev-radio",
    front_door: "ev-door", children: "ev-bed", jeep: "ev-jeep",
    driveway_blood: "ev-coin",
  };
  Object.values(EVIDENCE).forEach((ev, index) => {
    PIN_INDEX[ev.id] = index + 1;
    const g = svgEl("g", {
      class: "pin", "data-evidence": ev.id, tabindex: "0", role: "button",
      "aria-label": ev.name, transform: `translate(${ev.x},${ev.y})`,
    });
    g.appendChild(svgEl("circle", { class: "pin-ring", r: 23 }));
    g.appendChild(svgEl("circle", { class: "pin-hit", r: 21 }));
    if (ev.kind === "body") {
      g.appendChild(svgEl("circle", { class: "body-halo", r: 16 }));
      g.appendChild(svgEl("rect", { class: "body-plate", x: -18, y: -9, width: 36, height: 17, rx: 2.5 }));
      const label = svgEl("text", { class: "body-label", x: 0, y: 3.2, "text-anchor": "middle" });
      label.textContent = ev.label || "BODY";
      g.appendChild(label);
    } else {
      g.appendChild(svgEl("circle", { class: "pin-bg", r: 13.5 }));
      g.appendChild(svgEl("use", {
        href: `#${ICONS[ev.id] || "ev-marker"}`, x: -14, y: -14, width: 28, height: 28,
        class: "ev-icon",
      }));
    }
    g.appendChild(svgEl("circle", { class: "pin-badge", cx: 12, cy: -12, r: 7.5 }));
    const t = svgEl("text", { class: "pin-num", x: 12, y: -9, "text-anchor": "middle" });
    t.textContent = String(index + 1);
    g.appendChild(t);
    g.appendChild(svgEl("title")).textContent = `${ev.name} · ${ev.tag}`;
    g.addEventListener("click", (event) => {
      event.stopPropagation();
      selectEvidence(ev.id);
      showEvidenceModal(ev.id);
    });
    g.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectEvidence(ev.id);
        showEvidenceModal(ev.id);
      }
    });
    evLayer.appendChild(g);
  });

  const actors = $("actorLayer");
  const you = svgEl("g", { class: "actor", id: "actorYou" });
  you.appendChild(svgEl("circle", { class: "pulse", r: 12 }));
  you.appendChild(svgEl("circle", { class: "you", r: 7 }));
  const youText = svgEl("text", { y: -13 });
  youText.textContent = "YOU";
  you.appendChild(youText);
  actors.appendChild(you);

  const npc = svgEl("g", { class: "actor", id: "actorNpc" });
  npc.appendChild(svgEl("circle", { class: "npc", r: 7 }));
  const npcText = svgEl("text", { y: -13 });
  npcText.textContent = "REYES";
  npc.appendChild(npcText);
  actors.appendChild(npc);
}

function renderActors() {
  const p = PLACES[state.place];
  const n = PLACES[state.npcPlace];
  const you = $("actorYou");
  const npc = $("actorNpc");
  if (!p || !n) return;
  const same = p.id === n.id;
  you.setAttribute("transform", `translate(${p.x - (same ? 24 : 16)},${p.y - (same ? 24 : 20)})`);
  npc.setAttribute("transform", `translate(${n.x + (same ? 24 : 16)},${n.y - (same ? 24 : 20)})`);
}

function renderPins() {
  document.querySelectorAll(".pin").forEach((pin) => {
    const id = pin.dataset.evidence;
    pin.classList.toggle("observed", state.observed.has(id));
    pin.classList.toggle("photographed", state.photographed.has(id));
    pin.classList.toggle("collected", state.collected.has(id));
    pin.classList.toggle("missing-scale", state.missingScale.has(id));
    pin.classList.toggle("active", state.selected === id);
  });
}

function renderStatus() {
  const p = PLACES[state.place];
  $("clock").textContent = fmtTime(state.time);
  $("placeName").textContent = p.name;
  $("placeDesc").innerHTML = `${escapeHtml(p.desc)} <span class="tiny">${tagBadge(p.tag)} 位置：${tagBadge(p.geometry_tag)}</span>`;
  $("timeLeft").textContent = state.ended ? "班次结束" : fmtLeft(state.time);
  $("stepCount").textContent = `${state.steps} 次动作`;
  const total = SCENE.settings.end_minutes - SCENE.settings.start_minutes;
  const done = Math.min(total, state.time - SCENE.settings.start_minutes);
  $("bar").style.width = `${Math.max(0, Math.min(100, (done / total) * 100))}%`;
  $("evCount").textContent = String(state.observed.size);
  $("logMeta").textContent = `${state.log.length} 条 · ${state.chain.length} 件封存`;
}

function renderVisible() {
  const list = $("visible");
  const items = nearbyEvidence(LIST_RADIUS);
  list.innerHTML = "";
  if (!items.length) {
    list.innerHTML = `<div class="empty">你旁边没有需要记录的物证。走到黄色编号标记旁（WASD / 方向键），按 E 调查。</div>`;
    return;
  }
  for (const ev of items) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vis-item" + (state.selected === ev.id ? " on" : "");
    btn.dataset.ev = ev.id;
    btn.innerHTML = `<span class="num">${PIN_INDEX[ev.id]}</span>
      <span class="name">${escapeHtml(ev.name)}<br><span class="tag ${escapeHtml(ev.tag)}">${escapeHtml(ev.tag)}</span> <span class="ev-place">${Math.round(evidenceDist(ev))} 步</span></span>
      <span class="state">${escapeHtml(statusOf(ev) || "未记录")}</span>`;
    btn.title = state.selected === ev.id ? "再点一次看详情" : `选择 ${ev.name}`;
    btn.addEventListener("click", () => {
      if (state.selected === ev.id) showEvidenceModal(ev.id);
      else selectEvidence(ev.id);
    });
    list.appendChild(btn);
  }
}

function renderActions() {
  const box = $("actions");
  const ev = state.selected ? EVIDENCE[state.selected] : null;
  const here = !!(ev && evidenceDist(ev) <= INTERACT_RADIUS);
  const observed = !!(ev && state.observed.has(ev.id));
  const collected = !!(ev && state.collected.has(ev.id));
  const photographed = !!(ev && state.photographed.has(ev.id));
  const scaled = !!(ev && state.scaled.has(ev.id));
  const marked = !!(ev && state.marked.has(ev.id));
  const measured = !!(ev && state.measured.has(ev.id));
  const canCollect = here && observed && photographed && ev.collectable && !collected;

  const btn = (act, num, label, done, disabled, title) =>
    `<button type="button" class="act${done ? " done" : ""}" data-act="${act}" ${disabled ? "disabled" : ""} title="${escapeHtml(title || "")}">${num} ${label}${done ? " ✓" : ""}</button>`;

  box.innerHTML = `
    <div class="tiny" style="grid-column:1/-1;margin:0 0 2px">
      ${ev ? `当前物证：<b>${escapeHtml(ev.name)}</b>${here ? "" : "（离得太远；走近一点）"}` : "先走近一个黄色标记。"}
    </div>
    ${btn("observe", "1", "观察", observed, (!here || state.ended), "第一步：把它写进记录（也可按 E）")}
    ${btn("scale", "2", "放比例尺", scaled, (!here || !observed || scaled || state.ended), "拍照前放好，照片才能证明大小和位置（按 2）")}
    ${btn("photograph", "3", "拍照", photographed, (!here || !observed || photographed || state.ended), "先观察；漏了比例尺会记为记录弱点（按 3）")}
    ${btn("mark", "4", "放标记", marked, (!here || !observed || marked || state.ended), "编号标记放在痕迹旁边，不压痕迹（按 4）")}
    ${btn("measure", "5", "测量 / 记录", measured, (!here || !observed || measured || state.ended), "只写来源支持的测量，不编数字（按 5）")}
    ${btn("collect", "6", "封存采集", collected, (!canCollect || state.ended), ev && ev.collectable ? "需要已观察 + 已拍照；装袋后原位就没了（按 6）" : "这件只能在原位记录，不能装袋")}
    ${btn("claims", "", "写下推断", false, state.ended, "写一句你敢负责的话，系统检查记录是否支持它")}
    ${btn("ask", "", "问 Reyes", false, state.ended, "问合成的值班侦探（按 T）")}
    ${btn("look", "", "环顾四周", false, state.ended, "快速看一眼当前位置有什么")}
  `;
}

const FLOW_STEPS = ["选物证", "观察", "放比例尺", "拍照", "封存 / 换下一件"];

function flowStage() {
  if (state.ended) return { step: 4, hint: "班次已结束；点「结束班次」可重看报告。" };
  const ev = state.selected ? EVIDENCE[state.selected] : null;
  if (!ev) {
    const near = nearestEvidence();
    if (near) return { step: 0, hint: `按 E 调查最近的「${near.name}」，或点右侧清单。` };
    return { step: 0, hint: "用 WASD / 方向键走到黄色编号标记旁，按 E 调查。" };
  }
  const d = evidenceDist(ev);
  if (d > INTERACT_RADIUS) return { step: 0, hint: `走近 ${ev.name}（还差 ${Math.round(d)} 步），再操作。` };
  if (!state.observed.has(ev.id)) return { step: 1, hint: `下一步：按 E 或「1 观察」，把 ${ev.name} 写进记录。` };
  if (!state.photographed.has(ev.id) && !state.scaled.has(ev.id)) return { step: 2, hint: `下一步：先「2 放比例尺」，再「3 拍照」。` };
  if (!state.photographed.has(ev.id)) return { step: 3, hint: `下一步：「3 拍照」（比例尺已放好）。` };
  if (state.photographed.has(ev.id) && !state.scaled.has(ev.id)) return { step: 3, hint: `${ev.name} 已拍照但没有比例尺——这张照片会留弱点；可放比例尺留档，或继续。` };
  if (ev.collectable && !state.collected.has(ev.id)) return { step: 4, hint: `可以「6 封存采集」${ev.name}，或换下一件。` };
  return { step: 4, hint: `${ev.name} 已记录${state.collected.has(ev.id) ? "并封存" : ""}；换下一件物证，或继续走动。` };
}

function renderHints() {
  const { step, hint } = flowStage();
  const pipe = $("pipeline");
  if (pipe) {
    pipe.innerHTML = FLOW_STEPS.map((s, i) =>
      `<span class="pstep${i === step ? " on" : ""}${i < step ? " past" : ""}">${s}</span>${i < FLOW_STEPS.length - 1 ? '<span class="psep">›</span>' : ""}`
    ).join("");
  }
  const t = $("hintText");
  if (t) t.textContent = hint;
}

function renderMoves() {
  const box = $("moves");
  if (!box) return;
  const p = PLACES[state.place];
  box.innerHTML = "";
  if (!p || state.ended) {
    box.innerHTML = `<div class="empty">班次结束，不能再移动。</div>`;
    return;
  }
  for (const id of p.adjacent) {
    const target = PLACES[id];
    if (!target) continue;
    const trace = !!target.trace_zone;
    const safe = state.route === "safe";
    const risk = trace
      ? `<span class="risk ${safe ? "safe" : ""}">${safe ? "绕边缘 · +2 分" : "沿走道 · 有风险"}</span>`
      : `<span class="risk safe">直接前往</span>`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "move-btn";
    btn.innerHTML = `<span>前往 ${escapeHtml(target.name)}</span>${risk}`;
    btn.addEventListener("click", () => moveTo(id));
    box.appendChild(btn);
  }
}

function renderEvidenceTab() {
  const box = $("evidenceList");
  box.innerHTML = "";
  const all = Object.values(EVIDENCE);
  for (const ev of all) {
    const far = evidenceDist(ev) > INTERACT_RADIUS;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ev-item" + (far ? " far" : "");
    btn.innerHTML = `<div class="ev-top"><strong>${escapeHtml(ev.name)}</strong><span class="ev-place">${escapeHtml(PLACES[ev.place].short)}</span></div>
      <div class="ev-status">
        <span class="${state.observed.has(ev.id) ? "on" : "off"}">看 ${state.observed.has(ev.id) ? "✓" : "—"}</span>
        <span class="${state.photographed.has(ev.id) ? "on" : "off"}">拍 ${state.photographed.has(ev.id) ? "✓" : "—"}</span>
        <span class="${state.scaled.has(ev.id) ? "on" : "off"}">尺 ${state.scaled.has(ev.id) ? "✓" : "—"}</span>
        <span class="${state.collected.has(ev.id) ? "on" : "off"}">采 ${state.collected.has(ev.id) ? "✓" : "—"}</span>
        ${state.missingScale.has(ev.id) ? `<span style="color:#8c312c">缺比例尺</span>` : ""}
      </div>`;
    btn.addEventListener("click", () => {
      selectEvidence(ev.id);
      showEvidenceModal(ev.id);
    });
    box.appendChild(btn);
  }
}

function renderClaims() {
  const box = $("claimList");
  box.innerHTML = "";
  for (const claim of CLAIMS) {
    const added = state.claims.includes(claim.id);
    const status = evalClaim(claim);
    const card = document.createElement("div");
    card.className = "claim" + (added ? " added" : "");
    card.innerHTML = `<div class="claim-top"><strong>${escapeHtml(claim.text)}</strong>
      <span class="status ${status}">${added ? statusLabel(status) : "未写入"}</span></div>
      <p>${escapeHtml(claim.note)} ${tagBadge(claim.tag)} ${sourceLinks(claim.source)}</p>`;
    card.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      toggleClaim(claim.id);
    });
    box.appendChild(card);
  }
}

function renderSources() {
  const box = $("sourceList");
  box.innerHTML = "";
  for (const s of Object.values(SOURCES)) {
    const div = document.createElement("div");
    div.className = "source";
    div.innerHTML = `<div class="src-id">${escapeHtml(s.id)} · ${escapeHtml(s.kind)}</div>
      <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener">${escapeHtml(s.title)}</a>
      <p>${escapeHtml(s.used_for)}</p>
      <p>可靠性：${escapeHtml(s.reliability)}</p>`;
    box.appendChild(div);
  }
}

function renderLog() {
  const box = $("log");
  box.innerHTML = "";
  if (!state.log.length) {
    box.innerHTML = `<div class="empty">还没有记录。</div>`;
    return;
  }
  for (const entry of state.log) {
    const div = document.createElement("div");
    div.className = "log-entry" + (entry.kind === "npc" ? " npc" : "") + (entry.kind === "alert" ? " alert" : "");
    div.innerHTML = `<span class="lt">${fmtTime(entry.t)}</span>
      <span class="lp">${escapeHtml(placeName(entry.place))}</span>
      <span class="lx">${escapeHtml(entry.text)} ${entry.tag ? tagBadge(entry.tag) : ""}</span>`;
    box.appendChild(div);
  }
  box.scrollTop = box.scrollHeight;
}

function render() {
  renderStatus();
  renderHints();
  renderPins();
  renderActors();
  renderVisible();
  renderActions();
  renderMoves();
  renderEvidenceTab();
  renderClaims();
  renderLog();
}

function selectEvidence(id) {
  state.selected = id;
  const ev = EVIDENCE[id];
  if (ev && evidenceDist(ev) > INTERACT_RADIUS) {
    addLog("alert", state.place, `${ev.name} 离你还有 ${Math.round(evidenceDist(ev))} 步；走近一点再操作。`, "invented");
  }
  render();
}

function moveTo(id) {
  if (state.ended) return;
  const from = PLACES[state.place];
  if (!from || !PLACES[id]) return;
  if (!from.adjacent.includes(id)) {
    addLog("alert", state.place, `${PLACES[id].name} 不与当前位置相邻；先走到相邻的位置。`, "invented");
    render();
    return;
  }
  const target = PLACES[id];
  const trace = !!target.trace_zone;
  const safe = state.route === "safe";
  const extra = trace && safe ? SCENE.settings.safe_move_extra : 0;
  const minutes = SCENE.settings.move_minutes + extra;
  if (trace && !safe) {
    state.contamination.push({ place: id, time: state.time });
    addLog("alert", id, `你沿走道直接走过，进入 ${target.name}。血滴、鞋印或门上的痕迹可能因此被扰动。`, "invented");
  } else if (trace && safe) {
    addLog("you", id, `你从草地边缘绕行到 ${target.name}，多花了 2 分钟。`, "invented");
  } else {
    addLog("you", id, `你移动到 ${target.name}。`, "invented");
  }
  state.place = id;
  state.selected = null;
  advance(minutes);
  render();
}

function doAction(action) {
  const ev = state.selected ? EVIDENCE[state.selected] : null;
  if (state.ended) return;
  if (action === "claims") {
    switchTab("claims");
    return;
  }
  if (action === "ask") {
    $("askInput").focus();
    return;
  }
  if (action === "look") {
    advance(1);
    const items = nearbyEvidence(LIST_RADIUS).map((e) => e.name).join("、") || "没有新东西";
    addLog("you", state.place, `你环顾 ${placeName(state.place)}：${items}。`, "invented");
    render();
    return;
  }
  if (!ev) {
    addLog("alert", state.place, "先走到一件物证旁，按 E 调查。", "invented");
    render();
    return;
  }
  if (evidenceDist(ev) > INTERACT_RADIUS) {
    addLog("alert", state.place, `${ev.name} 离你还有 ${Math.round(evidenceDist(ev))} 步；走近一点再操作。`, "invented");
    render();
    return;
  }

  if (action === "observe") {
    if (state.observed.has(ev.id)) {
      showEvidenceModal(ev.id);
      return;
    }
    advance(SCENE.settings.observe_minutes);
    state.observed.add(ev.id);
    addLog("you", state.place, `观察 ${ev.name}：${ev.inspect}`, ev.tag);
    render();
    return;
  }

  if (action === "scale") {
    if (!state.observed.has(ev.id)) {
      addLog("alert", state.place, "先观察，再放比例尺。", "invented");
      render();
      return;
    }
    if (state.scaled.has(ev.id)) return;
    advance(2);
    state.scaled.add(ev.id);
    addLog("you", state.place, `你在 ${ev.name} 旁放好比例尺。没有比例尺的照片，位置很难在法庭上被证明。`, "invented");
    render();
    return;
  }

  if (action === "photograph") {
    if (!state.observed.has(ev.id)) {
      addLog("alert", state.place, "先观察。不知道自己拍的是什么，照片也很难说明什么。", "invented");
      render();
      return;
    }
    if (state.photographed.has(ev.id)) {
      addLog("you", state.place, `你已经拍过 ${ev.name}。`, "invented");
      render();
      return;
    }
    advance(SCENE.settings.photograph_minutes);
    state.photographed.add(ev.id);
    if (!state.scaled.has(ev.id)) {
      state.missingScale.add(ev.id);
      addLog("alert", state.place, `拍摄 ${ev.name}。没有比例尺；这张照片以后很难证明大小和位置。`, "invented");
    } else {
      addLog("you", state.place, `拍摄 ${ev.name}，画面里有比例尺。`, "invented");
    }
    render();
    return;
  }

  if (action === "mark") {
    if (!state.observed.has(ev.id)) {
      addLog("alert", state.place, "先观察，再放标记。", "invented");
      render();
      return;
    }
    if (state.marked.has(ev.id)) {
      addLog("you", state.place, `${ev.name} 已经有标记。`, "invented");
      render();
      return;
    }
    advance(SCENE.settings.mark_minutes);
    state.marked.add(ev.id);
    addLog("you", state.place, `你在 ${ev.name} 旁边放上编号标记，没有压到痕迹本身。`, "invented");
    render();
    return;
  }

  if (action === "measure") {
    if (!state.observed.has(ev.id)) {
      addLog("alert", state.place, "先观察，再测量。", "invented");
      render();
      return;
    }
    advance(SCENE.settings.measure_minutes);
    state.measured.add(ev.id);
    addLog("you", state.place, `测量 / 记录 ${ev.name}：${ev.measure}`, ev.tag);
    render();
    return;
  }

  if (action === "collect") {
    if (!ev.collectable) {
      addLog("alert", state.place, `${ev.name} 不能作为一件普通物证被装袋；它只能在原位被记录。`, "invented");
      render();
      return;
    }
    if (!state.observed.has(ev.id) || !state.photographed.has(ev.id)) {
      addLog("alert", state.place, `先观察并拍照，再封存 ${ev.name}。否则以后无法证明它原来在哪里。`, "invented");
      render();
      return;
    }
    if (state.collected.has(ev.id)) return;
    advance(SCENE.settings.collect_minutes);
    state.collected.add(ev.id);
    state.chain.push({ id: ev.id, time: state.time, by: "you" });
    addLog("you", state.place, `封存 ${ev.name}；你写下位置、时间、经手人和封条编号。`, "invented");
    if (!state.scaled.has(ev.id)) {
      addLog("alert", state.place, `注意：${ev.name} 的照片没有比例尺。样本有了，但“在哪里、多大”仍然弱。`, "invented");
    }
    if (state.contamination.length) {
      addLog("alert", state.place, `注意：现场已经被扰动 ${state.contamination.length} 次；记录的诚实比“干净的故事”重要。`, "invented");
    }
    render();
    return;
  }
}

function toggleClaim(id) {
  if (state.ended) return;
  const i = state.claims.indexOf(id);
  if (i >= 0) {
    state.claims.splice(i, 1);
    addLog("you", state.place, `你把一条推断从报告里撤回：${CLAIMS.find((c) => c.id === id).text}`, "invented");
  } else {
    state.claims.push(id);
    const claim = CLAIMS.find((c) => c.id === id);
    advance(SCENE.settings.claim_minutes);
    addLog("you", state.place, `你写下一句推断：${claim.text}（${claim.tag}）。`, claim.tag);
  }
  render();
}

function buildSituation() {
  const npcVisible = visibleEvidence(state.npcPlace).map((ev) => ({
    id: ev.id,
    name: ev.name,
    collectable: !!ev.collectable,
    collected: state.collected.has(ev.id),
  }));
  const npcAdjacent = (PLACES[state.npcPlace].adjacent || []).map((id) => ({ id, name: PLACES[id].name }));
  const recent = state.log.slice(-8).map((e) => ({
    time: fmtTime(e.t),
    who: e.kind,
    place: placeName(e.place),
    text: e.text,
  }));
  return {
    now: fmtTime(state.time),
    shift_ends: fmtTime(SCENE.settings.end_minutes),
    you: {
      id: "npc-reyes",
      name: "Reyes",
      place: state.npcPlace,
      place_name: placeName(state.npcPlace),
      visible_evidence: npcVisible,
      adjacent_places: npcAdjacent,
    },
    player: {
      role: "scene recorder",
      place: state.place,
      place_name: placeName(state.place),
    },
    record: {
      observed: [...state.observed],
      photographed: [...state.photographed],
      scaled: [...state.scaled],
      collected: [...state.collected],
      contamination: state.contamination.length,
      missing_scale: [...state.missingScale],
      claims: state.claims,
    },
    recent_events: recent,
    allowed_actions: ["speak", "observe", "photograph", "place_marker", "collect", "measure", "move", "wait", "request_backup"],
  };
}

async function askReyes(question) {
  if (state.ended) return;
  const q = (question || "").trim() || "现在最该做什么？";
  const situation = buildSituation();
  advance(SCENE.settings.ask_minutes);
  addLog("you", state.place, `你问 Reyes：${q}`, "invented");
  render();
  $("askBtn").disabled = true;
  $("askInput").disabled = true;
  $("npcSaid").innerHTML = `<p class="npc-en">…</p><p class="npc-zh">Reyes 在听，也在想。</p>`;
  $("npcMeta").textContent = "等待模型 / fallback…";

  let data;
  try {
    const res = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session: state.session, question: q, situation, llm: llmPayload() }),
    });
    data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  } catch (err) {
    $("npcSaid").innerHTML = `<p class="npc-en">The link is down.</p><p class="npc-zh">通讯断了：${escapeHtml(err.message)}</p>`;
    $("npcMeta").textContent = "API 调用失败；没有产生费用。";
    addLog("alert", state.place, `问 Reyes 失败：${err.message}`, "invented");
    $("askBtn").disabled = false;
    $("askInput").disabled = false;
    render();
    return;
  }

  const call = {
    mode: data.mode,
    model: data.model,
    cost: Number(data.cost_usd || 0),
    usage: data.usage || {},
  };
  state.apiCalls.push(call);
  updateApiMeta(data);

  if (!data.world_ok) {
    const a = data.action || {};
    $("npcSaid").innerHTML = `<p class="npc-en">“${escapeHtml(a.say || "I cannot do that.")}”</p>
      <p class="npc-zh">“${escapeHtml(a.say_zh || "我不能那么做。")}”</p>
      <p class="npc-think">世界检查：不允许 ${escapeHtml(a.action || "")} ${escapeHtml(a.target || "")} — ${escapeHtml(data.world_note || "")}</p>`;
    addLog("alert", state.place, `Reyes 提议 ${a.action || "动作"} ${a.target || ""}，但现场不允许：${data.world_note || "无效动作"}`, "invented");
  } else {
    applyNpcAction(data.action, data);
  }

  $("askBtn").disabled = false;
  $("askInput").disabled = false;
  $("askInput").value = "";
  $("askInput").focus();
  render();
}

function applyNpcAction(a, data) {
  if (!a) return;
  const say = a.say || "";
  const zh = a.say_zh || "";
  if (say || zh) {
    $("npcSaid").innerHTML = `<p class="npc-en">“${escapeHtml(say || "…")}”</p>
      <p class="npc-zh">“${escapeHtml(zh || "（无译文）")}”</p>
      ${a.reason ? `<p class="npc-think">理由：${escapeHtml(a.reason)} · 置信：${escapeHtml(a.confidence || "medium")}</p>` : ""}`;
    addLog("npc", state.npcPlace, `Reyes：${zh || say}`, "invented");
  } else {
    $("npcSaid").innerHTML = `<p class="npc-en">Reyes says nothing.</p><p class="npc-zh">Reyes 没有说话。</p>`;
  }

  if (state.ended) {
    addLog("npc", state.npcPlace, "班次已结束；Reyes 的话只被记下，不再改变现场。", "invented");
    return;
  }

  if (a.action === "move" && a.target && PLACES[a.target]) {
    const from = PLACES[state.npcPlace];
    if (from.adjacent.includes(a.target)) {
      state.npcPlace = a.target;
      addLog("npc", a.target, `Reyes 从 ${from.name} 走到 ${PLACES[a.target].name}，走的是边缘。`, "invented");
    } else {
      addLog("alert", state.npcPlace, `Reyes 想走到 ${PLACES[a.target].name}，但那里不相邻；世界没有执行。`, "invented");
    }
  } else if (a.action === "observe" && EVIDENCE[a.target]) {
    const ev = EVIDENCE[a.target];
    if (ev.place !== state.npcPlace) {
      addLog("alert", state.npcPlace, `Reyes 想观察 ${ev.name}，但看不见；世界没有执行。`, "invented");
    } else if (state.observed.has(ev.id)) {
      addLog("npc", state.npcPlace, `Reyes 已经看过 ${ev.name}。`, "invented");
    } else {
      state.observed.add(ev.id);
      addLog("npc", state.npcPlace, `Reyes 观察 ${ev.name}：${ev.inspect}`, ev.tag);
    }
  } else if (a.action === "photograph" && EVIDENCE[a.target]) {
    const ev = EVIDENCE[a.target];
    if (ev.place !== state.npcPlace) {
      addLog("alert", state.npcPlace, `Reyes 想拍 ${ev.name}，但看不见；世界没有执行。`, "invented");
    } else if (!state.observed.has(ev.id)) {
      addLog("alert", state.npcPlace, `Reyes 想拍 ${ev.name}，但还没观察；世界没有执行。`, "invented");
    } else if (state.photographed.has(ev.id)) {
      addLog("npc", state.npcPlace, `Reyes 已经拍过 ${ev.name}。`, "invented");
    } else {
      state.photographed.add(ev.id);
      if (!state.scaled.has(ev.id)) state.missingScale.add(ev.id);
      addLog("npc", state.npcPlace, `Reyes 拍摄 ${ev.name}${state.scaled.has(ev.id) ? "，带比例尺" : "；照片没有比例尺"}。`, "invented");
    }
  } else if (a.action === "place_marker" && EVIDENCE[a.target]) {
    const ev = EVIDENCE[a.target];
    if (ev.place !== state.npcPlace) {
      addLog("alert", state.npcPlace, `Reyes 想给 ${ev.name} 放标记，但看不见；世界没有执行。`, "invented");
    } else if (!state.observed.has(ev.id)) {
      addLog("alert", state.npcPlace, `Reyes 想给 ${ev.name} 放标记，但还没观察；世界没有执行。`, "invented");
    } else {
      state.marked.add(ev.id);
      addLog("npc", state.npcPlace, `Reyes 在 ${ev.name} 旁放上编号标记。`, "invented");
    }
  } else if (a.action === "measure" && EVIDENCE[a.target]) {
    const ev = EVIDENCE[a.target];
    if (ev.place !== state.npcPlace) {
      addLog("alert", state.npcPlace, `Reyes 想测量 ${ev.name}，但看不见；世界没有执行。`, "invented");
    } else if (!state.observed.has(ev.id)) {
      addLog("alert", state.npcPlace, `Reyes 想测量 ${ev.name}，但还没观察；世界没有执行。`, "invented");
    } else {
      state.measured.add(ev.id);
      addLog("npc", state.npcPlace, `Reyes 记录 ${ev.name}：${ev.measure}`, ev.tag);
    }
  } else if (a.action === "collect" && EVIDENCE[a.target]) {
    const ev = EVIDENCE[a.target];
    if (ev.place !== state.npcPlace) {
      addLog("alert", state.npcPlace, `Reyes 想封存 ${ev.name}，但看不见；世界没有执行。`, "invented");
    } else if (!ev.collectable) {
      addLog("alert", state.npcPlace, `Reyes 想封存 ${ev.name}，但这不是可装袋的物证；世界没有执行。`, "invented");
    } else if (!state.observed.has(ev.id) || !state.photographed.has(ev.id)) {
      addLog("alert", state.npcPlace, `Reyes 想封存 ${ev.name}，但还没观察/拍照；世界没有执行。`, "invented");
    } else if (state.collected.has(ev.id)) {
      addLog("npc", state.npcPlace, `${ev.name} 已经封存。`, "invented");
    } else {
      state.collected.add(ev.id);
      state.chain.push({ id: ev.id, time: state.time, by: "Reyes" });
      addLog("npc", state.npcPlace, `Reyes 封存 ${ev.name}。`, "invented");
    }
  }
  if (a.action === "wait") {
    addLog("npc", state.npcPlace, "Reyes 选择等待，没有动作。", "invented");
  }
  if (a.action === "request_backup") {
    addLog("npc", state.npcPlace, "Reyes 请求增援 / 让现场保持封锁。", "invented");
  }
  if (data && data.mode && data.mode !== "live") {
    addLog("alert", state.npcPlace, `本次回答来自 ${data.mode}，不是实时模型（${data.error || "无 key"}）。`, "invented");
  }
}

function updateApiMeta(data) {
  const cost = Number(data.cost_usd || 0);
  const total = state.apiCalls.reduce((sum, c) => sum + Number(c.cost || 0), 0);
  const tokens = data.usage && (data.usage.total_tokens || (Number(data.usage.prompt_tokens || 0) + Number(data.usage.completion_tokens || 0)));
  if (data.mode === "live") {
    const priceNote = data.provider && data.provider !== "deepseek" ? "（按 DeepSeek 价估算，仅参考）" : "";
    $("apiState").textContent = `live · ${data.provider ? data.provider + "/" : ""}${data.model || "model"} · $${total.toFixed(6)}`;
    $("npcMode").textContent = "live model";
    $("npcMeta").textContent = `本次：${tokens || "?"} tokens · 估计 $${cost.toFixed(6)}${priceNote} · 累计 $${total.toFixed(6)} · 日志：artifacts/api_log.jsonl`;
  } else {
    $("apiState").textContent = `fallback · $${total.toFixed(6)}`;
    $("npcMode").textContent = data.mode || "fallback";
    $("npcMeta").textContent = `本次：${data.mode === "fallback-error" ? "API 出错后回退" : "未调用模型"} · $0 · 累计 $${total.toFixed(6)} · ${data.error || "没有 API key"}`;
  }
}

async function checkHealth() {
  try {
    const res = await fetch("/api/health");
    const h = await res.json();
    if (llm.key) {
      $("apiState").textContent = `key 在本页 · ${llm.model || h.model}`;
      $("npcMode").textContent = llm.provider;
    } else if (h.key) {
      $("apiState").textContent = `live · ${h.model} (server key)`;
      $("npcMode").textContent = "live model";
    } else {
      $("apiState").textContent = "未填 key · 离线 fallback";
      $("npcMode").textContent = "fallback";
    }
  } catch (err) {
    $("apiState").textContent = "server offline?";
    $("npcMode").textContent = "offline";
  }
}

function updateKeyStatus() {
  if (llm.key) {
    $("apiState").textContent = `key 已设置 · ${llm.model || "model"}`;
    $("npcMode").textContent = llm.provider;
    $("npcMeta").textContent = "key 只保存在本页内存；刷新或关闭页面后需要重新输入。";
  } else {
    $("npcMeta").textContent = "点右上角「模型设置」填入你自己的 API key；未填时使用离线 fallback。";
    checkHealth();
  }
}

function showReport() {
  const core = SCENE.debrief.core_evidence || [];
  const coreSeen = core.filter((id) => state.observed.has(id)).length;
  const claims = state.claims.map((id) => CLAIMS.find((c) => c.id === id)).filter(Boolean);
  const totalCost = state.apiCalls.reduce((s, c) => s + Number(c.cost || 0), 0);
  const weak = [];
  if (state.contamination.length) weak.push(`你在 ${state.contamination.length} 个痕迹区直接走过；记录里应写明。`);
  const noScale = [...state.missingScale];
  if (noScale.length) weak.push(`${noScale.length} 张照片没有比例尺：${noScale.map((id) => EVIDENCE[id].name).join("、")}。`);
  const noPhoto = [...state.observed].filter((id) => !state.photographed.has(id));
  if (noPhoto.length) weak.push(`${noPhoto.length} 件观察过的物证没有拍照：${noPhoto.map((id) => EVIDENCE[id].name).join("、")}。`);
  if (!state.chain.length) weak.push("你没有封存任何一件物证；记录只有观察和照片。");
  if (!weak.length) weak.push("你的记录在形式上很完整；但“完整”仍不等于“证明”。");

  const claimHtml = claims.length
    ? claims.map((c) => {
        const status = evalClaim(c);
        return `<div class="report-claim ${status}"><b>${statusLabel(status)}</b> ${escapeHtml(c.text)}
          <p>${escapeHtml(c.note)}</p></div>`;
      }).join("")
    : `<p class="empty">你没有把任何推断写进报告。记录可以只包含观察；这也是一种选择。</p>`;

  const apiHtml = state.apiCalls.length
    ? state.apiCalls.map((c, i) => `<li>${i + 1}. ${escapeHtml(c.mode)} · ${escapeHtml(c.model || "model")} · $${Number(c.cost || 0).toFixed(6)}</li>`).join("")
    : `<li>没有调用模型（离线 fallback 不计费）。</li>`;

  const chainHtml = state.chain.length
    ? state.chain.map((c, i) => `<li>${i + 1}. ${fmtTime(c.time)} · ${escapeHtml(EVIDENCE[c.id]?.name || c.id)} · ${escapeHtml(c.by || "记录员")}</li>`).join("")
    : `<li class="empty">没有封存记录。观察和照片也是记录，但不构成保管链。</li>`;

  const epilogue = (SCENE.epilogue || []).map((e) => `<h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.text)} ${sourceLinks(e.source)}</p>`).join("");
  const questions = (SCENE.debrief.questions || []).map((q) => `<li>${escapeHtml(q)}</li>`).join("");

  openModal("你的现场记录 · 04:15", `
    <div class="report-grid">
      <div class="report-stat"><b>${coreSeen}/${core.length}</b><span>核心物证已观察</span></div>
      <div class="report-stat"><b>${state.photographed.size}</b><span>件已拍照</span></div>
      <div class="report-stat"><b>${state.chain.length}</b><span>件已封存</span></div>
      <div class="report-stat"><b>${state.contamination.length}</b><span>次直接走过痕迹区</span></div>
      <div class="report-stat"><b>${state.apiCalls.length}</b><span>次模型调用</span></div>
      <div class="report-stat"><b>$${totalCost.toFixed(6)}</b><span>估计模型成本</span></div>
    </div>
    <h3>你的推断</h3>
    <div class="report-list">${claimHtml}</div>
    <p class="tiny">“记录支持”只表示你的笔记里包含支持它的痕迹；它不等于“已证明”，更不等于“历史罪责”。</p>
    <h3>记录弱点</h3>
    <ul>${weak.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>
    <h3>保管链（模拟）</h3>
    <ul>${chainHtml}</ul>
    <p class="tiny">保管链只记录“谁在什么时候封存了什么”；它不证明物证没有被污染，也不等于法庭认可的完整 LAPD 程序。</p>
    <h3>模型调用</h3>
    <ul>${apiHtml}</ul>
    <p class="tiny">完整 prompt、response、usage 和费用在 <code>artifacts/api_log.jsonl</code>；该文件不提交。</p>
    ${epilogue}
    <h3>留给课堂的问题</h3>
    <ul>${questions}</ul>
    <div class="report-note">${escapeHtml(SCENE.meta.why_not_film)}</div>
    <div class="report-actions">
      <button class="ghost" type="button" data-restart>重新开始</button>
      <button class="ghost" type="button" data-close>关闭</button>
    </div>
  `);
  const body = $("modalBody");
  body.querySelectorAll("[data-restart]").forEach((b) => b.addEventListener("click", () => location.reload()));
  body.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
}

function showEvidenceModal(id) {
  const ev = EVIDENCE[id];
  if (!ev) return;
  const here = evidenceDist(ev) <= INTERACT_RADIUS;
  openModal(`${PIN_INDEX[id]} · ${ev.name}`, `
    <p>${escapeHtml(ev.desc)}</p>
    <p><strong>检查时注意：</strong>${escapeHtml(ev.inspect)}</p>
    <p><strong>测量 / 记录：</strong>${escapeHtml(ev.measure || "记录相对位置；没有来源的精确数字不要写。")}</p>
    <p><strong>标记：</strong>${tagBadge(ev.tag)} <strong>来源：</strong>${sourceLinks(ev.source)}</p>
    <p><strong>位置：</strong>${escapeHtml(placeName(ev.place))} · <strong>状态：</strong>${escapeHtml(statusOf(ev) || "未记录")}${here ? "" : " · 不在当前视野"}</p>
    ${here ? `<button class="ghost" type="button" data-select-ev="${escapeHtml(ev.id)}">选为当前物证</button>` : ""}
  `);
  $("modalBody").querySelectorAll("[data-select-ev]").forEach((b) => {
    b.addEventListener("click", () => {
      state.selected = b.dataset.selectEv;
      closeModal();
      render();
    });
  });
}

function showWhy() {
  openModal("为什么不是电影？", `
    <p>${escapeHtml(SCENE.meta.lesson)}</p>
    <p>${escapeHtml(SCENE.meta.why_not_film)}</p>
    <h3>电影给你什么</h3>
    <ul>
      <li>全知视角：镜头可以同时看见前门、后门、走道和花园。</li>
      <li>压缩的时间：几小时变成几分钟，观众不必选择“先看哪里”。</li>
      <li>已经剪好的因果：画面告诉你哪条线索重要。</li>
    </ul>
    <h3>模拟逼你做什么</h3>
    <ul>
      <li>站到一个位置：你只能看见从这里能看见的。</li>
      <li>选择动作：观察、拍照、放比例尺、封存、还是先救人。</li>
      <li>承担后果：你的记录会成为后来者能用的证据，也会成为辩方攻击的缺口。</li>
      <li>区分类别：哪些是来源里的，哪些是你推出来的，哪些是为了让模拟运转而虚构的。</li>
    </ul>
    <h3>这堂课的历史问题</h3>
    <p>本案的刑事审判以无罪告终，民事审判认定责任；但这不是一个“猜凶手”的游戏。现场本身不能指认一个人。它只能给出一组痕迹，以及一组关于如何保存、采集和解释它们的选择。你在模拟里学到的，是这些选择如何变成历史知识，又如何在法庭上被检验。</p>
    <p class="tiny">来源与标记见页面“来源”面板；完整表格见 <code>week-08/evidence-table.md</code>。</p>
  `);
}

function showHow() {
  openModal("怎么玩 / 方法", `
    <h3>你的角色</h3>
    <p>你是 1994 年 6 月 13 日凌晨被派到现场的一名“记录员”。这是<b>虚构角色</b>：历史档案里没有这个人。真实的第一响应者、侦探和犯罪学家的行动不会被你改写；这个模拟只改写“你的记录”。</p>
    <h3>一班 2 小时 45 分</h3>
    <p>从 01:30 到 04:15。每个动作花几分钟；走动本身不耗时间，踩到痕迹会被记录。到 04:15 自动结束，也可以点“结束班次”提前生成报告。</p>
    <h3>走动与调查</h3>
    <ul>
      <li><b>WASD / 方向键</b>：在院子里走动。黄色编号标记是物证；走近后按 <b>E</b> 调查。</li>
      <li><b>1–6</b>：分别对应观察、放比例尺、拍照、放标记、测量、封存。</li>
      <li><b>T</b>：直接问 Reyes。</li>
      <li>走道中间更快，但会踩到血滴/鞋印（记一次扰动）；绕开草地边缘更安全。墙、围栏、建筑和 Jeep 会挡住你。</li>
    </ul>
    <h3>动作</h3>
    <ul>
      <li><b>观察</b>：把物证写进记录，看到“检查时注意”。</li>
      <li><b>拍照 / 比例尺</b>：先观察；没有比例尺的照片，日后很难证明大小和位置。</li>
      <li><b>标记</b>：放在痕迹旁边，不压在上面。</li>
      <li><b>测量 / 记录</b>：只写来源支持的测量；没有来源的精确数字不要编。</li>
      <li><b>封存采集</b>：必须先观察并拍照；装袋后，原位就不在了。</li>
      <li><b>推断</b>：写进报告；系统检查你的记录是否支持它。</li>
      <li><b>问 Reyes</b>：一名合成的值班侦探。模型只收到它能感知的现场状态；世界会检查它的动作是否可能。</li>
    </ul>
    <h3>Reyes 是 agentic 吗？</h3>
    <p>是的，但只在实时模型模式下。它有自己的身份、目标和记忆（来自来源的事实）；每次只收到“它能感知的”状态和动作清单；它自己选择一个动作；世界（页面 / 服务器）检查动作是否可能，再报告结果。没有 API key 时，页面使用离线 fallback，并明确标注“不是实时模型”。</p>
    <h3>标记</h3>
    <p><span class="tag evidenced">evidenced</span> 来自来源；<span class="tag inferred">inferred</span> 由来源推理；<span class="tag invented">invented</span> 没有来源，为模拟而设。</p>
    <p class="tiny">完整来源和“部件—标记—来源”表见 <code>week-08/sources.md</code> 与 <code>week-08/evidence-table.md</code>。</p>
  `);
}

function showTable() {
  const rows = [
    ["地点：875 S Bundy 前走道 / 花园 / 台阶", "evidenced", "S2, S3, S5；墙体与距离为 inferred（据证词与照片重绘）"],
    ["Bundy / Dorothy / 后巷", "evidenced", "S1, S2, S3；位置与尺度为 inferred"],
    ["前门 / 后门 / 北侧围栏 / 花园", "evidenced", "S2, S3, S5；具体形状与角度为 inferred"],
    ["Nicole Brown Simpson 的位置与姿态", "evidenced", "S2, S4, S5；平面位置为 inferred"],
    ["Ronald Goldman 的位置与姿态", "evidenced", "S2, S3, S5；平面位置为 inferred"],
    ["左手手套 / 蓝帽 / 信封 / 寻呼机", "evidenced", "S2, S8；彼此距离为 inferred"],
    ["血滴 / 血鞋印 / 后门血", "evidenced", "S2, S3, S8；图案简化为 inferred；后门血数量有争议（S9）"],
    ["狗爪血印", "evidenced", "S3；路径简化为 inferred"],
    ["前门开着 / 室内无翻动 / 孩子", "evidenced", "S2, S5"],
    ["后 driveway 血滴 / 零钱 / Jeep", "evidenced", "S2, S3"],
    ["约 14 名警察 / 媒体扫描", "evidenced", "S2"],
    ["01:30–04:15 时间线", "evidenced", "S1, S2, S3；见证时间有误差，标为 approximate"],
    ["Reyes（值班侦探）", "invented", "合成人物；不是任何真实警员"],
    ["玩家（记录员）", "invented", "为模拟设置；不替代任何真实第一响应者"],
    ["Reyes 的对话", "invented", "由模型生成；受来源事实约束，但不是引语"],
    ["推断评价 / 记录分数", "invented", "教学用的启发式，不是历史学或法庭标准"],
    ["平面图的线条、颜色、图例", "invented", "表现方式；地理关系来自来源"],
    ["物证小图标 / 死者位置牌", "invented", "图标外形为示意；物证存在来自 S2/S3/S8；不画尸体轮廓"],
    ["血腥图像 / 尸体轮廓 / 现场照片", "invented", "刻意不使用；避免猎奇与二次伤害"],
  ];
  openModal("部件 — 标记 — 来源", `
    <p>这张表是简表；带完整说明的版本在 <code>week-08/evidence-table.md</code>。</p>
    <table><thead><tr><th>部件</th><th>标记</th><th>来源 / 说明</th></tr></thead>
    <tbody>${rows.map((r) => `<tr><td>${escapeHtml(r[0])}</td><td>${tagBadge(r[1])}</td><td>${escapeHtml(r[2])}</td></tr>`).join("")}</tbody></table>
    <p class="tiny">“evidenced”只表示“有来源这样说”，不表示来源之间没有冲突。冲突本身在 <code>questions.md</code> 和 README 的“困难”里。</p>
  `);
}

function openModal(title, html) {
  modalKind = null;
  $("modalTitle").textContent = title;
  $("modalBody").innerHTML = html;
  $("modal").classList.add("on");
  $("modalClose").focus();
}

function closeModal() {
  $("modal").classList.remove("on");
  const kind = modalKind;
  modalKind = null;
  if (kind === "key") afterKeyModal();
}

function afterKeyModal() {
  if (!startPromptPending) return;
  startPromptPending = false;
  window.setTimeout(showStart, 120);
}

function showModelSettings() {
  const preset = LLM_PRESETS[llm.provider] || LLM_PRESETS.openai;
  const options = Object.entries(LLM_PRESETS)
    .map(([id, p]) => `<option value="${id}" ${id === llm.provider ? "selected" : ""}>${escapeHtml(p.label)}</option>`)
    .join("");
  openModal("模型设置 · 使用你自己的 API key", `
    <p>Reyes 的对话需要一个模型。你可以用自己的 OpenAI / Gemini / DeepSeek / OpenRouter key。key <b>只保存在这个页面的内存里</b>：刷新、关闭页面或点「清除本页 key」后就会消失，服务器不会把它写入磁盘或调用日志。</p>
    <form id="llmForm" class="llm-form" autocomplete="off">
      <label>服务
        <select id="llmProvider">${options}</select>
      </label>
      <label>模型
        <input id="llmModel" value="${escapeHtml(llm.model || preset.model)}" placeholder="${escapeHtml(preset.model || "model-name")}" spellcheck="false">
      </label>
      <label>API key
        <input id="llmKey" type="password" value="${escapeHtml(llm.key)}" placeholder="粘贴你的 key" autocomplete="off" spellcheck="false">
      </label>
      <label id="llmBaseRow" class="hidden">接口地址
        <input id="llmBase" value="${escapeHtml(llm.baseUrl)}" placeholder="https://…/v1/chat/completions" spellcheck="false">
      </label>
      <p class="tiny" id="llmHint"></p>
      <div class="report-actions">
        <button class="ghost" type="submit">保存 key</button>
        <button class="ghost" type="button" data-skip>先用离线 fallback</button>
        <button class="ghost" type="button" data-clear>清除本页 key</button>
      </div>
    </form>
    <p class="tiny">费用估算按 DeepSeek 价格计算，仅供演示；OpenAI / Gemini / OpenRouter 以你自己的账单为准。公开部署时请使用 HTTPS。</p>
  `);
  modalKind = "key";

  const form = $("llmForm");
  const provider = $("llmProvider");
  const model = $("llmModel");
  const key = $("llmKey");
  const base = $("llmBase");
  const hint = $("llmHint");
  const hints = {
    openai: "key 来自 platform.openai.com/api-keys；模型如 gpt-4o-mini。",
    gemini: "key 来自 Google AI Studio（aistudio.google.com/apikey）；模型如 gemini-2.0-flash。",
    deepseek: "key 来自 platform.deepseek.com；模型如 deepseek-chat。",
    openrouter: "key 来自 openrouter.ai/keys，形如 sk-or-…；模型如 deepseek/deepseek-chat。",
    custom: "任何 OpenAI 兼容接口；填完整的 /chat/completions 地址。",
  };
  const sync = () => {
    $("llmBaseRow").classList.toggle("hidden", provider.value !== "custom");
    model.placeholder = LLM_PRESETS[provider.value].model || "model-name";
    hint.textContent = hints[provider.value] || "";
  };
  provider.addEventListener("change", () => {
    model.value = LLM_PRESETS[provider.value].model;
    sync();
  });
  sync();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const k = key.value.trim();
    if (!k) { hint.textContent = "先粘贴 API key。"; key.focus(); return; }
    const p = provider.value;
    const m = model.value.trim() || LLM_PRESETS[p].model;
    const b = base.value.trim();
    if (p === "custom" && !/^https?:\/\//.test(b)) {
      hint.textContent = "自定义接口需要 http(s) 地址。";
      base.focus();
      return;
    }
    llm.provider = p;
    llm.key = k;
    llm.model = m;
    llm.baseUrl = b;
    updateKeyStatus();
    closeModal();
  });

  form.querySelector("[data-clear]").addEventListener("click", () => {
    llm.provider = provider.value;
    llm.key = "";
    llm.model = "";
    llm.baseUrl = "";
    key.value = "";
    hint.textContent = "已清除本页 key。";
    updateKeyStatus();
  });
  form.querySelector("[data-skip]").addEventListener("click", () => closeModal());
}

function switchTab(name) {
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === name));
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${name}`));
}

function bindEvents() {
  document.querySelectorAll(".tabs button").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });

  const routeToggle = $("routeToggle");
  if (routeToggle) {
    routeToggle.addEventListener("click", (event) => {
      const b = event.target.closest("button[data-route]");
      if (!b) return;
      state.route = b.dataset.route;
      document.querySelectorAll("#routeToggle button").forEach((x) => x.classList.toggle("on", x === b));
      const hint = $("routeHint");
      if (hint) hint.textContent = state.route === "safe"
        ? "安全路线多花 2 分钟；直接走可能扰动血滴和鞋印。"
        : "直接走更快；如果你进入痕迹区，日志会记录一次扰动。";
      renderMoves();
    });
  }

  $("actions").addEventListener("click", (event) => {
    const b = event.target.closest("button[data-act]");
    if (b) doAction(b.dataset.act);
  });

  $("visible").addEventListener("click", (event) => {
    const b = event.target.closest("button[data-ev]");
    if (!b) return;
    if (state.selected === b.dataset.ev) showEvidenceModal(b.dataset.ev);
    else selectEvidence(b.dataset.ev);
  });

  $("askForm").addEventListener("submit", (event) => {
    event.preventDefault();
    askReyes($("askInput").value);
  });

  $("whyBtn").addEventListener("click", showWhy);
  $("howBtn").addEventListener("click", showHow);
  $("keyBtn").addEventListener("click", showModelSettings);
  $("sourcesBtn").addEventListener("click", () => {
    switchTab("sources");
    document.querySelector(".side").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("tableBtn").addEventListener("click", showTable);
  $("endBtn").addEventListener("click", () => {
    if (state.ended) {
      showReport();
      return;
    }
    if (window.confirm("结束当前班次并生成记录报告？")) {
      state.time = SCENE.settings.end_minutes;
      state.ended = true;
      addLog("system", state.place, "你提前结束班次；接班的人到了。", "invented");
      render();
      showReport();
    }
  });
  $("resetBtn").addEventListener("click", () => {
    if (window.confirm("重新开始？当前记录会丢失。")) location.reload();
  });
  $("modalClose").addEventListener("click", closeModal);
  $("modal").addEventListener("click", (event) => {
    if (event.target === $("modal")) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
}


function setupGame() {
  const c = $("game");
  if (!c) return;
  state.canvas = c;
  state.ctx = c.getContext("2d");
  c.width = 2200;
  c.height = 1400;
  state.ctx.setTransform(2, 0, 0, 2, 0, 0);
  window.requestAnimationFrame(gameLoop);
}

let lastFrame = 0;

function gameLoop(t) {
  const dt = Math.min(0.05, (t - lastFrame) / 1000 || 0);
  lastFrame = t;
  if (!state.ended) movePlayer(dt);
  drawGame(t);
  window.requestAnimationFrame(gameLoop);
}

function movePlayer(dt) {
  const k = state.keys;
  let dx = 0, dy = 0;
  if (k.has("w") || k.has("arrowup")) dy -= 1;
  if (k.has("s") || k.has("arrowdown")) dy += 1;
  if (k.has("a") || k.has("arrowleft")) dx -= 1;
  if (k.has("d") || k.has("arrowright")) dx += 1;
  if (!dx && !dy) {
    state.player.moving = false;
    return;
  }
  const len = Math.hypot(dx, dy) || 1;
  dx /= len;
  dy /= len;
  const step = PLAYER_SPEED * dt;
  const nx = state.player.x + dx * step;
  if (canWalk(nx, state.player.y)) state.player.x = nx;
  const ny = state.player.y + dy * step;
  if (canWalk(state.player.x, ny)) state.player.y = ny;
  state.player.moving = true;
  state.player.phase += dt * 11;
  if (dx < -0.01) state.player.facing = -1;
  else if (dx > 0.01) state.player.facing = 1;
  updatePlaceFromPlayer();
  checkTraceStep();
}

function updatePlaceFromPlayer() {
  let best = null, bd = Infinity;
  for (const p of Object.values(PLACES)) {
    const d = dist(state.player.x, state.player.y, p.x, p.y);
    if (d < bd) { bd = d; best = p; }
  }
  if (best && best.id !== state.place) {
    state.place = best.id;
    render();
  }
}

function checkTraceStep() {
  for (const id of TRACE_EVIDENCE) {
    if (state.stepped.has(id)) continue;
    const ev = EVIDENCE[id];
    if (!ev) continue;
    if (evidenceDist(ev) <= DANGER_RADIUS) {
      state.stepped.add(id);
      state.contamination.push({ place: ev.place, time: state.time });
      addLog("alert", ev.place, `你的脚进入了 ${ev.name} 的痕迹区；这一步会记进报告。`, "invented");
      render();
    }
  }
}

function drawGame(t) {
  const ctx = state.ctx;
  if (!ctx) return;
  ctx.clearRect(0, 0, 1100, 700);
  const rp = PLACES[state.npcPlace];
  if (rp) drawStick(rp.x + 16, rp.y - 8, 0, false, "#5f8ea6", "#102024", "REYES", 1);
  const near = nearestEvidence(INTERACT_RADIUS);
  if (near && !state.ended) {
    const pulse = 1 + Math.sin(t / 260) * 0.08;
    ctx.save();
    ctx.strokeStyle = "rgba(217,180,74,.85)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(near.x, near.y, 19 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    drawKeyCap(near.x, near.y - 31, "E");
  }
  drawStick(state.player.x, state.player.y, state.player.phase, state.player.moving, "#efe3c8", "#10181a", "YOU", state.player.facing);
}

function drawKeyCap(x, y, label) {
  const ctx = state.ctx;
  ctx.save();
  ctx.fillStyle = "#1a2426";
  ctx.strokeStyle = "#d9b44a";
  ctx.lineWidth = 1.2;
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x - 9, y - 9, 18, 14, 3);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillRect(x - 9, y - 9, 18, 14);
    ctx.strokeRect(x - 9, y - 9, 18, 14);
  }
  ctx.fillStyle = "#d9b44a";
  ctx.font = 'bold 9px "SFMono-Regular",Menlo,monospace';
  ctx.textAlign = "center";
  ctx.fillText(label, x, y + 2);
  ctx.restore();
}

function drawStick(x, y, phase, moving, color, outline, label, facing) {
  const ctx = state.ctx;
  if (!ctx) return;
  const swing = moving ? Math.sin(phase) * 7 : 0;
  const bob = moving ? Math.abs(Math.sin(phase)) * 1.5 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath();
  ctx.ellipse(0, 6, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const limbs = [
    [0, -9, 0, 2],
    [0, -7, -8 - swing, 2],
    [0, -7, 8 + swing, 2],
    [0, 2, -6 - swing * 0.8, 15],
    [0, 2, 6 + swing * 0.8, 15],
  ];
  ctx.strokeStyle = outline;
  ctx.lineWidth = 6;
  for (const l of limbs) {
    ctx.beginPath();
    ctx.moveTo(l[0], l[1]);
    ctx.lineTo(l[2], l[3]);
    ctx.stroke();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (const l of limbs) {
    ctx.beginPath();
    ctx.moveTo(l[0], l[1]);
    ctx.lineTo(l[2], l[3]);
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -15, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  const fx = (facing || 1) >= 0 ? 1.6 : -1.6;
  ctx.fillStyle = outline;
  ctx.beginPath();
  ctx.arc(fx - 1, -16, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(fx + 2, -16, 0.9, 0, Math.PI * 2);
  ctx.fill();
  if (label) {
    ctx.font = '7px "SFMono-Regular",Menlo,monospace';
    ctx.textAlign = "center";
    ctx.lineWidth = 3;
    ctx.strokeStyle = outline;
    ctx.strokeText(label, 0, -26);
    ctx.fillStyle = color;
    ctx.fillText(label, 0, -26);
  }
  ctx.restore();
}

function interactNearby() {
  const ev = nearestEvidence(INTERACT_RADIUS);
  if (ev) {
    selectEvidence(ev.id);
    if (!state.observed.has(ev.id)) doAction("observe");
    else showEvidenceModal(ev.id);
    return;
  }
  const rp = PLACES[state.npcPlace];
  if (rp && dist(state.player.x, state.player.y, rp.x, rp.y) <= 70) {
    switchTab("scene");
    $("askInput").focus();
    return;
  }
  addLog("alert", state.place, "附近没有可调查的东西。走到黄色编号标记旁再按 E。", "invented");
  render();
}

function bindGame() {
  window.addEventListener("keydown", (event) => {
    const tag = (event.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;
    if ($("modal").classList.contains("on")) return;
    const k = event.key.toLowerCase();
    if (k === "escape") return;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) event.preventDefault();
    if (k === "e" && !event.repeat) {
      event.preventDefault();
      interactNearby();
      return;
    }
    if (k === "t" && !event.repeat) {
      event.preventDefault();
      switchTab("scene");
      $("askInput").focus();
      return;
    }
    const actionKeys = { "1": "observe", "2": "scale", "3": "photograph", "4": "mark", "5": "measure", "6": "collect" };
    if (!event.repeat && actionKeys[k]) {
      event.preventDefault();
      doAction(actionKeys[k]);
      return;
    }
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      state.keys.add(k);
    }
  });
  window.addEventListener("keyup", (event) => {
    state.keys.delete(event.key.toLowerCase());
  });
  window.addEventListener("blur", () => state.keys.clear());
}

function showStart() {
  openModal("01:30 · 你是现场记录员", `
    <p>两名死者仍在原处。你的工作<b>不是猜凶手</b>，而是决定后来的调查能看见什么：看什么、拍什么、量什么、封存什么、留下什么。</p>
    <div class="start-flow">选物证 <span>›</span> 观察 <span>›</span> 放比例尺 <span>›</span> 拍照 <span>›</span> 封存 / 换下一件</div>
    <h3>三条规则</h3>
    <ul>
      <li><b>先观察，再拍照。</b>漏了比例尺的照片，日后很难证明大小和位置。</li>
      <li><b>先拍照，再封存。</b>装袋之后，"原来在哪里"就只能靠照片说话。</li>
      <li><b>走哪条路都会被记下来。</b>走道中间更快，但踩到血滴/鞋印会记一次扰动；绕开草地边缘更安全。</li>
    </ul>
    <h3>然后</h3>
    <ul>
      <li><b>WASD / 方向键</b>走动，走近黄色编号标记按 <b>E</b>；<b>1–6</b> 做动作，<b>T</b> 问 Reyes。右侧「下一步」提示会一直告诉你该做什么。</li>
      <li>在「推断」标签写一句你敢负责的话——系统只检查你的记录是否支持它，不判断谁有罪。</li>
      <li>Reyes 是合成的值班侦探，可以问他；他只知道自己位置能看到的东西。</li>
      <li><b>要用真实模型，先点右上角「模型设置」</b>：填入你自己的 OpenAI / Gemini / DeepSeek / OpenRouter key。key 只保存在本页内存，刷新后要重填。</li>
      <li>04:15 自动结束，生成报告：哪些推断有据、记录哪里有缺口。</li>
    </ul>
    <div class="report-actions">
      <button class="ghost" type="button" data-start>开始记录</button>
      <button class="ghost" type="button" data-how>先看完整方法</button>
    </div>
  `);
  const body = $("modalBody");
  body.querySelector("[data-start]").addEventListener("click", () => {
    try { sessionStorage.setItem("bundy_start", "1"); } catch (e) {}
    closeModal();
  });
  body.querySelector("[data-how]").addEventListener("click", () => {
    try { sessionStorage.setItem("bundy_start", "1"); } catch (e) {}
    closeModal();
    showHow();
  });
}

async function boot() {
  try {
    const res = await fetch("/scene.json");
    if (!res.ok) throw new Error(`scene.json: HTTP ${res.status}`);
    SCENE = await res.json();
  } catch (err) {
    document.body.innerHTML = `<main style="max-width:760px;margin:60px auto;font-family:serif;line-height:1.6"><h1>场景数据没有加载</h1><p>${escapeHtml(err.message)}</p><p>请通过 <code>python3 server.py</code> 打开，而不是直接双击 HTML。</p></main>`;
    return;
  }
  PLACES = Object.fromEntries(SCENE.places.map((p) => [p.id, p]));
  EVIDENCE = Object.fromEntries(SCENE.evidence.map((e) => [e.id, e]));
  SOURCES = Object.fromEntries(SCENE.sources.map((s) => [s.id, s]));
  CLAIMS = SCENE.claims;
  state.time = SCENE.settings.start_minutes;
  state.place = SCENE.settings.player_start;
  state.npcPlace = SCENE.settings.npc_start;
  const spawn = PLACES[state.place];
  state.player.x = spawn.x;
  state.player.y = spawn.y;

  buildMap();
  renderSources();
  bindEvents();
  setupGame();
  bindGame();
  addLog("system", state.place, "01:30。你到达 875 South Bundy；现场已被警戒带围起，两名死者仍在原处。", "invented");
  addLog("system", state.place, "用 WASD / 方向键走动，走近黄色编号标记按 E 调查。", "invented");
  render();
  checkHealth();
  const embed = new URLSearchParams(location.search).has("embed");
  let seen = false;
  try { seen = !!sessionStorage.getItem("bundy_start"); } catch (e) {}
  startPromptPending = !seen && !embed;
  if (!llm.key) window.setTimeout(showModelSettings, 350);
  else if (startPromptPending) {
    startPromptPending = false;
    window.setTimeout(showStart, 350);
  }
}

boot();
