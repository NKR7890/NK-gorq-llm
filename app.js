/* =====================================================================
   REDLINE // LPU — Cinematic Groq LLM Pipeline, Studio & Battle Arena
   Author: Nakshatra Atish Meshram (Codename: MR. NK | URN: E26B07F0682)
   GitHub: https://github.com/NKR7890
   ===================================================================== */

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const MODELS = [
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B Versatile", ctx: "128k", tps: 295, inCost: 0.59, outCost: 0.79, reasoning: false },
  { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B Instant", ctx: "128k", tps: 760, inCost: 0.05, outCost: 0.08, reasoning: false },
  { id: "deepseek-r1-distill-llama-70b", name: "DeepSeek R1 Distill 70B", ctx: "128k", tps: 270, inCost: 0.75, outCost: 0.99, reasoning: true },
  { id: "qwen-qwq-32b", name: "Qwen QwQ 32B (Reasoning)", ctx: "128k", tps: 420, inCost: 0.29, outCost: 0.39, reasoning: true },
  { id: "gemma2-9b-it", name: "Gemma 2 9B IT", ctx: "8k", tps: 560, inCost: 0.20, outCost: 0.20, reasoning: false },
  { id: "mixtral-8x7b-32768", name: "Mixtral 8x7B 32k", ctx: "32k", tps: 510, inCost: 0.24, outCost: 0.24, reasoning: false },
];

const PIPELINE_PRESETS = {
  architecture: {
    prompt: "Design a low-latency distributed telemetry & rate-limiter service for a multiplayer game backend with Redis and Python FastAPI.",
    stages: [
      {
        title: "Spec Decomposer",
        model: "llama-3.1-8b-instant",
        instruction: "Extract functional requirements, latency SLAs, failure modes, and data contracts from the user mission prompt as crisp bullet points."
      },
      {
        title: "Systems Architect",
        model: "deepseek-r1-distill-llama-70b",
        instruction: "Using the decomposed spec, design the service architecture, Redis key schema, sliding-window rate limiter algorithm, and async ingestion flow."
      },
      {
        title: "Implementation Coder",
        model: "llama-3.3-70b-versatile",
        instruction: "Write clean, production-oriented Python FastAPI + Redis middleware code implementing the core rate-limiter and telemetry endpoint."
      },
      {
        title: "QA & Security Audit",
        model: "qwen-qwq-32b",
        instruction: "Audit the architecture and code for race conditions, Redis failover behavior, edge cases, and produce a final deployment checklist."
      }
    ]
  },
  research: {
    prompt: "Compare Groq LPU deterministic SRAM execution vs NVIDIA H100 HBM3 inference for real-time multi-agent LLM pipelines.",
    stages: [
      {
        title: "Question Breakdown",
        model: "llama-3.1-8b-instant",
        instruction: "Break down the research prompt into 4 technical dimensions: memory bandwidth, scheduling determinism, batching trade-offs, and pipeline latency."
      },
      {
        title: "Technical Deep Dive",
        model: "llama-3.3-70b-versatile",
        instruction: "Provide a rigorous hardware-level comparison across each dimension with concrete throughput and TTFT implications."
      },
      {
        title: "Devil's Advocate",
        model: "qwen-qwq-32b",
        instruction: "Challenge assumptions, highlight where high-batch GPU inference wins (cost per token at high concurrency, memory capacity), and identify bottlenecks."
      },
      {
        title: "Executive Brief",
        model: "llama-3.1-8b-instant",
        instruction: "Synthesize everything into an actionable engineering decision matrix for selecting LPU vs GPU per pipeline stage."
      }
    ]
  },
  gamedev: {
    prompt: "Architect a survival horror stalker AI system in Unreal Engine 5 (C++) with sound-reactive perception and dynamic ambush states.",
    stages: [
      {
        title: "Core Loop Designer",
        model: "llama-3.1-8b-instant",
        instruction: "Define the player tension loop, AI sensory triggers (footsteps, flashlight, heart-rate audio), and stalker behavioral states."
      },
      {
        title: "UE5 C++ State Machine",
        model: "deepseek-r1-distill-llama-70b",
        instruction: "Design the C++ UEnum state machine, AIController Perception component bindings, and EQS ambush node selection logic."
      },
      {
        title: "Prototype Snippet",
        model: "llama-3.3-70b-versatile",
        instruction: "Generate clean Unreal Engine 5 C++ header/source skeleton for the StalkerAIController perception callback and state transitions."
      },
      {
        title: "QA & Playtest Matrix",
        model: "gemma2-9b-it",
        instruction: "Create a QA test matrix covering navmesh edge cases, perception occlusion bugs, and frame-time budgets."
      }
    ]
  },
  json: {
    prompt: "Analyze: 'REDLINE LPU runs Llama 3.3 70B at 295 T/s and Llama 3.1 8B at 760 T/s for Nakshatra Atish Meshram (URN E26B07F0682) in Pune, India.'",
    stages: [
      {
        title: "Entity Extractor",
        model: "llama-3.1-8b-instant",
        instruction: "Extract all named entities, metrics, models, and identifiers from the raw input text."
      },
      {
        title: "Schema Normalizer",
        model: "gemma2-9b-it",
        instruction: "Normalize extracted entities into strict field names (operator, urn, location, models[], metrics)."
      },
      {
        title: "Integrity Validator",
        model: "qwen-qwq-32b",
        instruction: "Verify numeric types, units (T/s), and missing fields, flagging any ambiguities."
      },
      {
        title: "JSON Serializer",
        model: "llama-3.3-70b-versatile",
        instruction: "Output ONLY a clean, valid JSON object summarizing the validated pipeline payload."
      }
    ]
  }
};

const state = {
  apiKey: localStorage.getItem("redline_lpu_groq_key") || "",
  messages: [],
  busy: false,
  pipelineRunning: false,
  pipelineAbort: null,
  pipelineTrace: [],
  activePreset: "architecture",
  recorder: null,
  recStream: null,
  recChunks: [],
  micRaf: null,
};

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------------------------------------------------------------------
   CINEMATIC BOOT SEQUENCE, ATMOSPHERIC CANVAS & FX TOGGLE
   --------------------------------------------------------------------- */
function initBootSequence() {
  const overlay = $("#opening-sequence");
  const skipBtn = $("#skip-boot-btn");
  const enterBtn = $("#btn-enter-system");
  const lines = $$(".boot-line");
  const titleBox = $("#boot-title-container");
  if (!overlay) return;

  if (sessionStorage.getItem("redline_lpu_boot_skipped") === "true") {
    overlay.style.display = "none";
    return;
  }

  let idx = 0;
  const step = () => {
    if (idx < lines.length) {
      lines[idx].classList.add("visible");
      idx++;
      setTimeout(step, 280);
    } else if (titleBox) {
      setTimeout(() => titleBox.classList.add("visible"), 160);
    }
  };
  setTimeout(step, 140);

  const dismiss = () => {
    overlay.classList.add("dismissed");
    sessionStorage.setItem("redline_lpu_boot_skipped", "true");
    setTimeout(() => { overlay.style.display = "none"; }, 560);
  };

  skipBtn?.addEventListener("click", dismiss);
  enterBtn?.addEventListener("click", dismiss);
  document.addEventListener("keydown", (e) => {
    if (overlay.style.display !== "none" && !overlay.classList.contains("dismissed")) {
      if (e.key === "Escape" || e.key === "Enter") dismiss();
    }
  });
}

function initBackgroundCanvas() {
  const canvas = $("#bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const embers = Array.from({ length: 42 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.8 + Math.random() * 1.8,
    vy: -(0.18 + Math.random() * 0.45),
    vx: (Math.random() - 0.5) * 0.25,
    crimson: Math.random() > 0.22,
    alpha: 0.2 + Math.random() * 0.5,
  }));

  const tick = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of embers) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.crimson
        ? `rgba(255, 42, 75, ${p.alpha})`
        : `rgba(0, 240, 255, ${p.alpha * 0.7})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  tick();
}

function initFXToggle() {
  const btn = $("#btn-toggle-fx");
  btn?.addEventListener("click", () => {
    const off = document.body.classList.toggle("fx-off");
    btn.querySelector("span").textContent = off ? "FX: OFF" : "FX: ON";
  });
}

function setHaloSurge(active) {
  $("#ambient-halo")?.classList.toggle("surge", active);
}

/* ---------------------------------------------------------------------
   TABS & MODALS (API KEY + OPERATOR DOSSIER)
   --------------------------------------------------------------------- */
function initTabs() {
  $$(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".tab").forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
      $$(".workspace").forEach((w) => w.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      $("#tab-" + btn.dataset.tab).classList.add("active");
    });
  });
}

function syncModeBadge() {
  const live = Boolean(state.apiKey);
  $("#mode-led").classList.toggle("live", live);
  $("#mode-label").textContent = live ? "Groq Live API" : "Demo Mode";
}

function initModals() {
  const apiModal = $("#api-modal");
  $("#btn-api-modal").addEventListener("click", () => {
    $("#api-key-input").value = state.apiKey;
    apiModal.hidden = false;
  });
  $("#btn-close-modal").addEventListener("click", () => (apiModal.hidden = true));
  apiModal.addEventListener("click", (e) => { if (e.target === apiModal) apiModal.hidden = true; });
  $("#btn-save-key").addEventListener("click", () => {
    state.apiKey = $("#api-key-input").value.trim();
    if (state.apiKey) localStorage.setItem("redline_lpu_groq_key", state.apiKey);
    else localStorage.removeItem("redline_lpu_groq_key");
    syncModeBadge();
    apiModal.hidden = true;
  });
  $("#btn-clear-key").addEventListener("click", () => {
    state.apiKey = "";
    localStorage.removeItem("redline_lpu_groq_key");
    $("#api-key-input").value = "";
    syncModeBadge();
    apiModal.hidden = true;
  });

  const opModal = $("#operator-modal");
  $("#btn-operator-modal").addEventListener("click", () => (opModal.hidden = false));
  $("#btn-close-operator").addEventListener("click", () => (opModal.hidden = true));
  $("#btn-done-operator").addEventListener("click", () => (opModal.hidden = true));
  opModal.addEventListener("click", (e) => { if (e.target === opModal) opModal.hidden = true; });
}

/* ---------------------------------------------------------------------
   MODEL SELECTORS & HYPERPARAMETERS
   --------------------------------------------------------------------- */
function modelOptionsHtml(selectedId) {
  return MODELS.map(
    (m) => `<option value="${m.id}" ${m.id === selectedId ? "selected" : ""}>${esc(m.name)} (${m.tps} T/s)</option>`
  ).join("");
}

function populateModels() {
  const opts = modelOptionsHtml();
  $("#studio-model").innerHTML = opts;
  $("#arena-model-a").innerHTML = opts;
  $("#arena-model-b").innerHTML = opts;
  $("#arena-model-a").value = "llama-3.1-8b-instant";
  $("#arena-model-b").value = "llama-3.3-70b-versatile";
  updateModelMeta();
}

function updateModelMeta() {
  const m = MODELS.find((x) => x.id === $("#studio-model").value) || MODELS[0];
  $("#studio-model-meta").textContent = `Ctx: ${m.ctx} · ~$${m.inCost}/$${m.outCost} per 1M tok`;
}

function initParams() {
  $("#studio-model").addEventListener("change", updateModelMeta);
  const bind = (id, outId, fmt) => {
    const el = $("#" + id);
    el.addEventListener("input", () => ($("#" + outId).textContent = fmt(+el.value)));
  };
  bind("param-temp", "val-temp", (v) => v.toFixed(1));
  bind("param-max", "val-max", (v) => String(v));
  bind("param-topp", "val-topp", (v) => v.toFixed(2));
  $("#btn-reset-params").addEventListener("click", () => {
    $("#param-temp").value = 0.7; $("#val-temp").textContent = "0.7";
    $("#param-max").value = 1024; $("#val-max").textContent = "1024";
    $("#param-topp").value = 1; $("#val-topp").textContent = "1.00";
    $("#param-stop").value = "";
    $("#param-stream").checked = true;
    $("#param-json").checked = false;
  });
}

/* ---------------------------------------------------------------------
   TEXT FORMATTER (Markdown-lite + <think> inspector)
   --------------------------------------------------------------------- */
function formatOutput(raw) {
  let text = raw;
  let thinkHtml = "";
  const openIdx = text.indexOf("<think>");
  if (openIdx !== -1) {
    const closeIdx = text.indexOf("</think>");
    if (closeIdx !== -1) {
      const thought = text.slice(openIdx + 7, closeIdx).trim();
      text = (text.slice(0, openIdx) + text.slice(closeIdx + 8)).trim();
      thinkHtml = `<details class="think-box" open><summary>&#129504; Chain-of-Thought Reasoning</summary><div class="think-content">${esc(thought)}</div></details>`;
    } else {
      const thought = text.slice(openIdx + 7).trim();
      text = text.slice(0, openIdx).trim();
      thinkHtml = `<details class="think-box" open><summary>&#129504; Thinking on LPU...</summary><div class="think-content">${esc(thought)}</div></details>`;
    }
  }

  const html = esc(text)
    .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => `<pre><code>${code.trim()}</code></pre>`)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return thinkHtml + html;
}

/* ---------------------------------------------------------------------
   INFERENCE ENGINE (Groq Live SSE OR Built-in LPU Simulator)
   --------------------------------------------------------------------- */
function buildDemoStageReply(stageTitle, prompt, model) {
  const s = stageTitle.toLowerCase();
  const thought = model.reasoning
    ? `<think>Executing stage "${stageTitle}" on ${model.name}.\nAnalyzing upstream context (${prompt.length} chars) and synthesizing structured technical output...\n</think>\n\n`
    : "";

  if (s.includes("json") || s.includes("serializer")) {
    return thought + "```json\n" + JSON.stringify({
      pipeline: "REDLINE-LPU",
      operator: "Nakshatra Atish Meshram",
      alias: "MR. NK",
      urn: "E26B07F0682",
      location: "Pune, India",
      status: "VALIDATED",
      models: [
        { id: "llama-3.1-8b-instant", speed_tps: 760 },
        { id: "llama-3.3-70b-versatile", speed_tps: 295 }
      ]
    }, null, 2) + "\n```";
  }

  if (s.includes("decomposer") || s.includes("breakdown") || s.includes("loop") || s.includes("extractor")) {
    return thought + `**[STAGE 01 // ${stageTitle.toUpperCase()}]**\n\n` +
      `• **Objective:** Parse mission constraints into deterministic execution blocks.\n` +
      `• **Latency Target:** Sub-15ms internal processing, streaming token handoff at ${model.tps} T/s.\n` +
      `• **Core Entities:** Distributed pipeline state, error resilience, telemetry instrumentation.\n` +
      `• **Handoff Ready:** Passing structured specification to Stage 02.`;
  }

  if (s.includes("architect") || s.includes("deep dive") || s.includes("state machine") || s.includes("normalizer")) {
    return thought + `**[STAGE 02 // ${stageTitle.toUpperCase()}]**\n\n` +
      `1. **Deterministic Data Flow:** Stateless worker nodes communicate via bounded queues with backpressure guards.\n` +
      `2. **State Transitions:** \`IDLE → ANALYZING → STREAMING → VERIFIED\` with atomic rollback on fault.\n` +
      `3. **Throughput Optimization:** Keep hot keys/embeddings resident in SRAM/Redis to avoid cold-path stalls.`;
  }

  if (s.includes("coder") || s.includes("snippet") || s.includes("advocate") || s.includes("validator")) {
    return thought + `**[STAGE 03 // ${stageTitle.toUpperCase()}]**\n\n` +
      "```python\nasync def execute_stage(stage_id: str, payload: dict) -> dict:\n    start = time.perf_counter()\n    result = await lpu_client.infer(stage_id, payload)\n    return {\"stage\": stage_id, \"latency_ms\": round((time.perf_counter() - start) * 1000, 2), \"data\": result}\n```\n" +
      `Verified edge-case handling, bounded retries, and non-blocking async execution.`;
  }

  return thought + `**[STAGE 04 // ${stageTitle.toUpperCase()}]**\n\n` +
    `• **Verification Status:** PASSED — No circular dependencies or blocking calls detected.\n` +
    `• **Pipeline Summary:** All upstream artifacts validated and synthesized for production deployment by **MR. NK (Nakshatra Atish Meshram)**.\n` +
    `• **Mode Note:** Running in Demo LPU Simulator (~${model.tps} T/s). Add a \`gsk_...\` key in the header for live Groq hardware inference.`;
}

function buildDemoReply(prompt, model, jsonMode, stageTitle = "") {
  if (stageTitle) return buildDemoStageReply(stageTitle, prompt, model);

  const p = prompt.toLowerCase();
  let thought = "";
  if (model.reasoning) {
    thought = `<think>Analyzing prompt: "${prompt.slice(0, 80)}..."\n` +
      `1. Identify core intent and technical constraints.\n` +
      `2. Structure a concise, accurate response optimized for LPU streaming.\n` +
      `3. Verify formatting${jsonMode ? " (strict JSON requested)" : ""}.\n</think>\n\n`;
  }

  if (jsonMode || p.includes("json")) {
    return thought + "```json\n" + JSON.stringify({
      playground: "REDLINE // LPU",
      author: "Nakshatra Atish Meshram",
      alias: "MR. NK",
      urn: "E26B07F0682",
      github: "https://github.com/NKR7890",
      model: model.id,
      models_hosted: [
        { id: "llama-3.3-70b-versatile", context_window: 131072, speed_tps: 295 },
        { id: "llama-3.1-8b-instant", context_window: 131072, speed_tps: 760 },
        { id: "deepseek-r1-distill-llama-70b", context_window: 131072, speed_tps: 270 }
      ]
    }, null, 2) + "\n```";
  }

  if (p.includes("lpu") || p.includes("groq") || p.includes("gpu")) {
    return thought + `**How Groq's LPU™ Achieves Ultra-Low Latency**\n\n` +
      `1. **Deterministic Execution:** Unlike GPUs relying on dynamic thread scheduling, the Language Processing Unit (LPU) uses a software-scheduled, deterministic architecture.\n` +
      `2. **On-Chip SRAM:** Weights and activations stay in fast on-chip SRAM (~80 TB/s bandwidth) instead of external HBM, eliminating memory-bandwidth bottlenecks.\n` +
      `3. **Single-Core Streaming:** Tokens stream sequentially at **${model.tps}+ T/s** with sub-150ms Time-to-First-Token (TTFT).`;
  }

  if (p.includes("binary search") || p.includes("python")) {
    return thought + `Here is an iterative **Binary Search** implementation in Python:\n\n` +
      "```python\ndef binary_search(arr: list[int], target: int) -> int:\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = lo + (hi - lo) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n```\n" +
      `**Complexity:** Time is **O(log n)**; Space is **O(1)**.`;
  }

  if (p.includes("widget") || p.includes("machine")) {
    return thought + `It still takes **3 minutes**.\n\n` +
      `Each machine works independently at **1 widget per 3 minutes**. Running 100 machines in parallel produces 100 widgets in the exact same 3-minute window.`;
  }

  if (p.includes("ue5") || p.includes("unreal") || p.includes("state machine")) {
    return thought + `**UE5 Horror AI Perception State Machine (C++):**\n\n` +
      "```cpp\nUENUM(BlueprintType)\nenum class EStalkerState : uint8 { Patrol, InvestigateNoise, Stalk, Ambush, Cooldown };\n```\n" +
      `• Bind \`UAIPerceptionComponent::OnTargetPerceptionUpdated\` to route sight/hearing stimuli.\n` +
      `• Transition \`Patrol → InvestigateNoise\` on footsteps above threshold, escalating to \`Stalk\` when line-of-sight is broken.`;
  }

  if (p.includes("transformer") || p.includes("rnn") || p.includes("attention")) {
    return thought + `**Transformers (Self-Attention) vs. RNNs:**\n\n` +
      `• **Parallelism:** Transformers process all tokens in parallel during training; RNNs process step-by-step.\n` +
      `• **Long-Range Context:** Self-attention connects any two tokens in O(1) path length, avoiding RNN vanishing gradients.\n` +
      `• **Memory Footprint:** Transformers scale quadratically O(n²) with sequence length; RNNs keep fixed-size hidden state.\n` +
      `• **Inference Speed:** On Groq LPUs, Transformer KV-caching streams tokens deterministically at hundreds of T/s.`;
  }

  return thought + `Processed on **${model.name}** (${model.ctx} context).\n\n` +
    `Your prompt: *"${prompt}"*\n\n` +
    `In **Demo Mode**, **REDLINE // LPU** simulates deterministic LPU token streaming at ~${model.tps} T/s. Click **Demo Mode** in the top-right to paste a \`gsk_...\` Groq API key for live hardware inference.`;
}

async function runInference({ modelId, messages, temp, maxTokens, topP, stop, jsonMode, stream, signal, stageTitle }, onChunk) {
  const model = MODELS.find((m) => m.id === modelId) || MODELS[0];
  const t0 = performance.now();
  let ttft = null;
  let full = "";

  if (state.apiKey) {
    const body = {
      model: model.id,
      messages,
      temperature: temp,
      max_tokens: maxTokens,
      top_p: topP,
      stream,
    };
    if (stop) body.stop = stop;
    if (jsonMode) body.response_format = { type: "json_object" };

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${state.apiKey}`,
      },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Groq API ${res.status}: ${errText.slice(0, 180)}`);
    }

    if (!stream) {
      const data = await res.json();
      const elapsed = (performance.now() - t0) / 1000;
      full = data.choices?.[0]?.message?.content || "";
      const outTok = data.usage?.completion_tokens || Math.max(1, Math.round(full.length / 4));
      const inTok = data.usage?.prompt_tokens || 32;
      const stats = { ttft: elapsed, elapsed, outTok, inTok, tps: outTok / Math.max(0.01, elapsed), model };
      onChunk(full, stats);
      return { text: full, stats };
    }

    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    let lastStats = { ttft: 0.1, elapsed: 0.1, outTok: 1, inTok: 40, tps: model.tps, model };
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") break;
        try {
          const json = JSON.parse(payload);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            if (ttft === null) ttft = (performance.now() - t0) / 1000;
            full += delta;
            const elapsed = (performance.now() - t0) / 1000;
            const outTok = Math.max(1, Math.round(full.length / 4));
            const genTime = Math.max(0.01, elapsed - ttft);
            lastStats = { ttft, elapsed, outTok, inTok: 40, tps: outTok / genTime, model };
            onChunk(full, lastStats);
          }
        } catch (_) {}
      }
    }
    return { text: full, stats: lastStats };
  }

  // Built-in Deterministic LPU Simulator
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const target = buildDemoReply(lastUser, model, jsonMode, stageTitle);
  const chunks = target.match(/\S+\s*|\n/g) || [target];
  const ttftDelay = 65 + Math.random() * 50;
  await new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ttftDelay);
    signal?.addEventListener("abort", () => { clearTimeout(id); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
  });
  ttft = (performance.now() - t0) / 1000;

  if (!stream) {
    full = target;
    const elapsed = (performance.now() - t0) / 1000;
    const outTok = Math.max(1, Math.round(full.length / 4));
    const stats = { ttft, elapsed, outTok, inTok: 36, tps: model.tps, model };
    onChunk(full, stats);
    return { text: full, stats };
  }

  const msPerChunk = Math.max(4, Math.round(1000 / (model.tps / 1.4)));
  let lastStats = { ttft, elapsed: ttft, outTok: 1, inTok: 36, tps: model.tps, model };
  for (let i = 0; i < chunks.length; i++) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    full += chunks[i];
    const elapsed = (performance.now() - t0) / 1000;
    const outTok = Math.max(1, Math.round(full.length / 4));
    const genTime = Math.max(0.01, elapsed - ttft);
    lastStats = { ttft, elapsed, outTok, inTok: 36, tps: Math.min(model.tps * 1.15, outTok / genTime), model };
    onChunk(full, lastStats);
    await new Promise((resolve, reject) => {
      const id = setTimeout(resolve, msPerChunk);
      signal?.addEventListener("abort", () => { clearTimeout(id); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
    });
  }
  return { text: full, stats: lastStats };
}

function updateTelemetry({ ttft, elapsed, outTok, inTok, tps, model, stageLabel }) {
  $("#tel-tps").textContent = tps.toFixed(1);
  $("#tel-ttft").textContent = `${Math.round(ttft * 1000)} ms`;
  $("#tel-latency").textContent = `${elapsed.toFixed(2)} s`;
  $("#tel-tokens").textContent = `${inTok + outTok} (${inTok}→${outTok})`;
  const cost = (inTok * model.inCost + outTok * model.outCost) / 1e6;
  $("#tel-cost").textContent = `$${cost.toFixed(6)}`;
  if (stageLabel) $("#tel-stage").textContent = stageLabel;
}

/* ---------------------------------------------------------------------
   TAB 1: MULTI-STAGE LLM PIPELINE
   --------------------------------------------------------------------- */
function renderPipelinePreset(presetKey) {
  state.activePreset = presetKey;
  const preset = PIPELINE_PRESETS[presetKey] || PIPELINE_PRESETS.architecture;
  $("#pipeline-input").value = preset.prompt;

  $$("[data-pipeline-preset]").forEach((btn) => {
    btn.classList.toggle("active-preset", btn.dataset.pipelinePreset === presetKey);
  });

  const container = $("#pipeline-stages");
  container.innerHTML = preset.stages
    .map(
      (st, i) => `
      <div class="stage-card tactical-box" id="stage-card-${i}">
        <div class="stage-top">
          <div class="stage-title-wrap">
            <span class="stage-num">STAGE 0${i + 1}</span>
            <span class="stage-title">${esc(st.title)}</span>
          </div>
          <span class="stage-status" id="stage-status-${i}">IDLE</span>
        </div>

        <div class="stage-controls">
          <select class="stage-model-select" id="stage-model-${i}">
            ${modelOptionsHtml(st.model)}
          </select>
          <label class="stage-enable-label">
            <input type="checkbox" id="stage-enable-${i}" checked />
            <span>Enabled</span>
          </label>
        </div>

        <textarea class="stage-prompt-input" id="stage-inst-${i}" rows="2">${esc(st.instruction)}</textarea>

        <div class="stage-output" id="stage-out-${i}">
          <span class="muted small">Awaiting pipeline execution...</span>
        </div>

        <div class="stage-metrics">
          <span id="stage-tps-${i}">0.0 T/s</span>
          <span id="stage-lat-${i}">--</span>
          <span id="stage-tok-${i}">-- tok</span>
        </div>
      </div>`
    )
    .join("");

  preset.stages.forEach((_, i) => {
    const chk = $(`#stage-enable-${i}`);
    chk.addEventListener("change", () => {
      $(`#stage-card-${i}`).classList.toggle("disabled", !chk.checked);
    });
  });
}

async function runPipeline() {
  if (state.pipelineRunning) return;
  const missionPrompt = $("#pipeline-input").value.trim();
  if (!missionPrompt) return;

  state.pipelineRunning = true;
  state.pipelineAbort = new AbortController();
  state.pipelineTrace = [];
  $("#btn-run-pipeline").disabled = true;
  $("#btn-stop-pipeline").disabled = false;
  setHaloSurge(true);

  const preset = PIPELINE_PRESETS[state.activePreset] || PIPELINE_PRESETS.architecture;
  let runningContext = missionPrompt;
  let totalLatency = 0;
  let totalIn = 0;
  let totalOut = 0;
  let totalCost = 0;

  for (let i = 0; i < preset.stages.length; i++) {
    const enabled = $(`#stage-enable-${i}`).checked;
    const card = $(`#stage-card-${i}`);
    const statusEl = $(`#stage-status-${i}`);
    const outEl = $(`#stage-out-${i}`);

    card.classList.remove("running", "done");
    statusEl.className = "stage-status";

    if (!enabled) {
      statusEl.textContent = "SKIPPED";
      outEl.innerHTML = `<span class="muted small">Stage skipped by operator.</span>`;
      continue;
    }

    const stageTitle = preset.stages[i].title;
    const modelId = $(`#stage-model-${i}`).value;
    const instruction = $(`#stage-inst-${i}`).value.trim();

    card.classList.add("running");
    statusEl.classList.add("running");
    statusEl.textContent = "RUNNING";
    outEl.innerHTML = `<span class="muted small">Streaming from Groq LPU...</span>`;
    $("#tel-stage").textContent = `STAGE 0${i + 1}: ${stageTitle.toUpperCase()}`;

    const messages = [
      {
        role: "system",
        content: `You are Stage ${i + 1} (${stageTitle}) of REDLINE // LPU, an AI pipeline engineered by Nakshatra Atish Meshram (MR. NK). Instruction: ${instruction}`
      },
      {
        role: "user",
        content: i === 0
          ? `Mission Prompt:\n${missionPrompt}`
          : `Original Mission Prompt:\n${missionPrompt}\n\nUpstream Stage Output:\n${runningContext}`
      }
    ];

    try {
      const res = await runInference(
        {
          modelId,
          messages,
          temp: 0.5,
          maxTokens: 1024,
          topP: 1,
          stop: "",
          jsonMode: false,
          stream: true,
          signal: state.pipelineAbort.signal,
          stageTitle,
        },
        (partial, stats) => {
          outEl.innerHTML = formatOutput(partial);
          outEl.scrollTop = outEl.scrollHeight;
          $(`#stage-tps-${i}`).textContent = `${stats.tps.toFixed(1)} T/s`;
          $(`#stage-lat-${i}`).textContent = `${stats.elapsed.toFixed(2)} s`;
          $(`#stage-tok-${i}`).textContent = `${stats.outTok} tok`;
          updateTelemetry({ ...stats, stageLabel: `STAGE 0${i + 1}: ${stageTitle.toUpperCase()}` });
        }
      );

      card.classList.remove("running");
      card.classList.add("done");
      statusEl.className = "stage-status done";
      statusEl.textContent = "DONE";

      runningContext = res.text;
      totalLatency += res.stats.elapsed;
      totalIn += res.stats.inTok;
      totalOut += res.stats.outTok;
      totalCost += (res.stats.inTok * res.stats.model.inCost + res.stats.outTok * res.stats.model.outCost) / 1e6;

      state.pipelineTrace.push({
        stage: `Stage 0${i + 1}: ${stageTitle}`,
        model: modelId,
        tps: res.stats.tps.toFixed(1),
        latency: `${res.stats.elapsed.toFixed(2)}s`,
        output: res.text,
      });
    } catch (err) {
      card.classList.remove("running");
      statusEl.textContent = err.name === "AbortError" ? "ABORTED" : "ERROR";
      outEl.innerHTML = `<span class="crimson">${esc(err.message || "Pipeline aborted")}</span>`;
      break;
    }
  }

  if (state.pipelineTrace.length > 0) {
    $("#tel-latency").textContent = `${totalLatency.toFixed(2)} s (Σ)`;
    $("#tel-tokens").textContent = `${totalIn + totalOut} (${totalIn}→${totalOut})`;
    $("#tel-cost").textContent = `$${totalCost.toFixed(6)}`;
    $("#tel-stage").textContent = "PIPELINE COMPLETE";
  }

  state.pipelineRunning = false;
  state.pipelineAbort = null;
  $("#btn-run-pipeline").disabled = false;
  $("#btn-stop-pipeline").disabled = true;
  setHaloSurge(false);
}

function exportPipelineTrace() {
  if (!state.pipelineTrace.length) {
    alert("Execute the pipeline first to generate a trace report.");
    return;
  }
  const md = [
    `# REDLINE // LPU — Pipeline Execution Trace`,
    `- **Operator:** Nakshatra Atish Meshram (MR. NK // URN: E26B07F0682)`,
    `- **Mission Prompt:** ${$("#pipeline-input").value.trim()}`,
    `- **Timestamp:** ${new Date().toISOString()}`,
    "",
    ...state.pipelineTrace.flatMap((t) => [
      `## ${t.stage}`,
      `- **Model:** \`${t.model}\` | **Throughput:** ${t.tps} T/s | **Latency:** ${t.latency}`,
      "",
      t.output,
      ""
    ])
  ].join("\n");

  const blob = new Blob([md], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "redline-lpu-pipeline-trace.md";
  a.click();
  URL.revokeObjectURL(url);
}

function initPipeline() {
  renderPipelinePreset("architecture");
  $$("[data-pipeline-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!state.pipelineRunning) renderPipelinePreset(btn.dataset.pipelinePreset);
    });
  });
  $("#btn-run-pipeline").addEventListener("click", runPipeline);
  $("#btn-stop-pipeline").addEventListener("click", () => state.pipelineAbort?.abort());
  $("#btn-export-pipeline").addEventListener("click", exportPipelineTrace);
}

/* ---------------------------------------------------------------------
   TAB 2: STUDIO CHAT
   --------------------------------------------------------------------- */
function appendMessageCard(role, htmlContent, subtitle = "") {
  const card = document.createElement("div");
  card.className = `msg-card tactical-box ${role === "user" ? "user-card" : "asst-card"}`;
  card.innerHTML = `
    <div class="msg-head">
      <span class="role-pill ${role === "user" ? "role-user" : "role-asst"}">${role === "user" ? "Operator" : "REDLINE LPU"}</span>
      <span class="muted small mono">${esc(subtitle)}</span>
    </div>
    <div class="msg-body">${htmlContent}</div>`;
  $("#chat-history").appendChild(card);
  const scroller = $("#studio-messages");
  scroller.scrollTop = scroller.scrollHeight;
  return card.querySelector(".msg-body");
}

async function handleStudioRun() {
  if (state.busy) return;
  const promptEl = $("#user-prompt");
  const text = promptEl.value.trim();
  if (!text) return;

  state.busy = true;
  $("#btn-run-studio").disabled = true;
  setHaloSurge(true);
  promptEl.value = "";

  appendMessageCard("user", esc(text), "MR. NK");
  state.messages.push({ role: "user", content: text });

  const modelId = $("#studio-model").value;
  const model = MODELS.find((m) => m.id === modelId) || MODELS[0];
  const bodyEl = appendMessageCard("assistant", `<span class="muted">Streaming on ${esc(model.name)}...</span>`, model.id);

  const reqMessages = [
    { role: "system", content: $("#system-prompt").value.trim() },
    ...state.messages,
  ];

  try {
    const res = await runInference(
      {
        modelId,
        messages: reqMessages,
        temp: +$("#param-temp").value,
        maxTokens: +$("#param-max").value,
        topP: +$("#param-topp").value,
        stop: $("#param-stop").value.trim(),
        jsonMode: $("#param-json").checked,
        stream: $("#param-stream").checked,
      },
      (partial, stats) => {
        bodyEl.innerHTML = formatOutput(partial);
        updateTelemetry({ ...stats, stageLabel: "STUDIO" });
        const scroller = $("#studio-messages");
        scroller.scrollTop = scroller.scrollHeight;
      }
    );
    state.messages.push({ role: "assistant", content: res.text });
  } catch (err) {
    bodyEl.innerHTML = `<span class="crimson">Error: ${esc(err.message)}</span>`;
  } finally {
    state.busy = false;
    $("#btn-run-studio").disabled = false;
    setHaloSurge(false);
  }
}

function initStudio() {
  $("#btn-run-studio").addEventListener("click", handleStudioRun);
  $("#user-prompt").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleStudioRun(); }
  });
  $("#btn-clear-chat").addEventListener("click", () => {
    state.messages = [];
    $("#chat-history").innerHTML = "";
    $("#tel-tps").textContent = "0.0";
    $("#tel-stage").textContent = "IDLE";
    $("#tel-ttft").textContent = "--";
    $("#tel-latency").textContent = "--";
    $("#tel-tokens").textContent = "--";
    $("#tel-cost").textContent = "$0.000000";
  });
  $$(".chip[data-prompt]").forEach((c) => {
    c.addEventListener("click", () => {
      $("#user-prompt").value = c.dataset.prompt;
      handleStudioRun();
    });
  });
}

/* ---------------------------------------------------------------------
   TAB 3: BATTLE ARENA
   --------------------------------------------------------------------- */
function initArena() {
  $("#btn-battle").addEventListener("click", async () => {
    const prompt = $("#arena-prompt").value.trim();
    if (!prompt) return;
    $("#btn-battle").disabled = true;
    setHaloSurge(true);
    $("#fighter-a").classList.remove("winner");
    $("#fighter-b").classList.remove("winner");
    $("#arena-out-a").textContent = "Racing on Groq LPU...";
    $("#arena-out-b").textContent = "Racing on Groq LPU...";
    $("#tel-stage").textContent = "BATTLE ARENA";

    let firstWinner = null;
    const runSide = async (side, modelId) => {
      const outEl = $("#arena-out-" + side);
      const tpsEl = $(`#${side}-tps`);
      const ttftEl = $(`#${side}-ttft`);
      const latEl = $(`#${side}-lat`);
      try {
        await runInference(
          {
            modelId,
            messages: [{ role: "user", content: prompt }],
            temp: 0.7, maxTokens: 1024, topP: 1, stop: "", jsonMode: false, stream: true,
          },
          (partial, stats) => {
            outEl.innerHTML = formatOutput(partial);
            tpsEl.textContent = `${stats.tps.toFixed(1)} T/s`;
            ttftEl.textContent = `${Math.round(stats.ttft * 1000)} ms`;
            latEl.textContent = `${stats.elapsed.toFixed(2)} s`;
          }
        );
        if (!firstWinner) {
          firstWinner = side;
          $("#fighter-" + side).classList.add("winner");
        }
      } catch (err) {
        outEl.innerHTML = `<span class="crimson">Error: ${esc(err.message)}</span>`;
      }
    };

    await Promise.all([
      runSide("a", $("#arena-model-a").value),
      runSide("b", $("#arena-model-b").value),
    ]);
    $("#btn-battle").disabled = false;
    setHaloSurge(false);
  });
}

/* ---------------------------------------------------------------------
   TAB 4: WHISPER LAB
   --------------------------------------------------------------------- */
function drawIdleMic() {
  const c = $("#mic-canvas"), ctx = c.getContext("2d");
  c.width = c.clientWidth || 600;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "rgba(229, 9, 20, 0.35)";
  ctx.beginPath(); ctx.moveTo(0, c.height / 2); ctx.lineTo(c.width, c.height / 2); ctx.stroke();
}

async function transcribeAudio(blob, label) {
  const model = $("#whisper-model").value;
  $("#whisper-status").textContent = `Transcribing (${label}) via ${model}...`;
  $("#tel-stage").textContent = "WHISPER LAB";
  const t0 = performance.now();

  if (state.apiKey && blob) {
    try {
      const fd = new FormData();
      fd.append("file", blob, "audio.webm");
      fd.append("model", model);
      const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${state.apiKey}` },
        body: fd,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const dt = ((performance.now() - t0) / 1000).toFixed(2);
      $("#whisper-output").textContent = data.text || "(empty transcript)";
      $("#whisper-meta").textContent = `${model} · ${dt}s`;
      $("#whisper-status").textContent = "Transcription complete.";
      return;
    } catch (err) {
      $("#whisper-status").textContent = `API error (${err.message}) — falling back to demo preview.`;
    }
  }

  await new Promise((r) => setTimeout(r, 360));
  const dt = ((performance.now() - t0) / 1000).toFixed(2);
  $("#whisper-output").textContent =
    `[00:00.00 -> 00:03.40] Welcome to REDLINE // LPU Whisper Audio Lab by Nakshatra Atish Meshram (MR. NK).\n` +
    `[00:03.40 -> 00:06.10] Audio source: ${label}. Running ${model} at 216x real-time speed.`;
  $("#whisper-meta").textContent = `${model} · ${dt}s (Demo)`;
  $("#whisper-status").textContent = "Transcription complete (Demo Mode — add a Groq API key for live Whisper).";
}

function initWhisper() {
  drawIdleMic();
  $("#btn-sample-audio").addEventListener("click", () => transcribeAudio(null, "Sample Speech Clip (6.1s)"));
  $("#audio-upload").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) transcribeAudio(file, file.name);
  });

  $("#btn-mic").addEventListener("click", async () => {
    if (state.recorder && state.recorder.state === "recording") {
      state.recorder.stop();
      cancelAnimationFrame(state.micRaf);
      state.recStream.getTracks().forEach((t) => t.stop());
      $("#btn-mic").textContent = "🎙️ Record Microphone";
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.recStream = stream;
      state.recChunks = [];
      const rec = new MediaRecorder(stream);
      state.recorder = rec;
      rec.ondataavailable = (e) => { if (e.data.size > 0) state.recChunks.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(state.recChunks, { type: "audio/webm" });
        drawIdleMic();
        transcribeAudio(blob, "Microphone Recording");
      };
      rec.start();
      $("#btn-mic").textContent = "■ Stop Recording";
      $("#whisper-status").textContent = "Recording live audio...";

      const actx = new (window.AudioContext || window.webkitAudioContext)();
      const src = actx.createMediaStreamSource(stream);
      const analyser = actx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const c = $("#mic-canvas"), ctx = c.getContext("2d");

      const draw = () => {
        if (!state.recorder || state.recorder.state !== "recording") return;
        c.width = c.clientWidth || 600;
        analyser.getByteFrequencyData(data);
        ctx.clearRect(0, 0, c.width, c.height);
        const bw = c.width / data.length;
        for (let i = 0; i < data.length; i++) {
          const h = (data[i] / 255) * (c.height - 8);
          ctx.fillStyle = i % 2 === 0 ? "#ff2a4b" : "#00f0ff";
          ctx.fillRect(i * bw, c.height - h, Math.max(2, bw - 2), h);
        }
        state.micRaf = requestAnimationFrame(draw);
      };
      draw();
    } catch (err) {
      $("#whisper-status").textContent = "Microphone access denied or unavailable: " + err.message;
    }
  });
}

/* ---------------------------------------------------------------------
   BOOT
   --------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initBootSequence();
  initBackgroundCanvas();
  initFXToggle();
  initTabs();
  initModals();
  syncModeBadge();
  populateModels();
  initParams();
  initPipeline();
  initStudio();
  initArena();
  initWhisper();
});
