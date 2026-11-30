# REDLINE // LPU — Groq LLM Pipeline, Studio & Battle Arena

> *"I DON'T JUST EXPLORE WORLDS. I BUILD THE SYSTEMS THAT BRING THEM TO LIFE."*

A dark, cinematic **Groq LPU Multi-Stage LLM Pipeline**, **Studio Playground**, **Dual-Model Battle Arena**, and **Whisper Audio Transcription Lab** engineered by **Nakshatra Atish Meshram** (Codename: **MR. NK** | URN: `E26B07F0682`), styled with the **PROJECT REDLINE** visual identity.

---

## Key Features

- **4-Stage Chained LLM Pipeline (`LLM Pipeline` tab)**
  - Sequentially chains 4 specialized stages (`Spec Decomposer → Systems Architect → Implementation Coder → QA & Security Audit`) with preset workflows (`Code & Systems`, `Deep Research`, `Game Systems (UE5)`, `JSON ETL`).
  - Per-stage Groq model selection, editable instructions, stage enable/disable toggles, live per-stage `T/s` & latency telemetry, mid-run abort, and **Markdown Trace Export** (`redline-lpu-pipeline-trace.md`).
- **Studio Playground (`Studio` tab)**
  - Configurable System Prompt, quick prompt chips, full hyperparameter sidebar (`Temperature`, `Max Tokens`, `Top P`, `Stop Sequence`, `Stream Tokens`, `JSON Mode`), and collapsible `<think>` Chain-of-Thought reasoning inspector.
- **2× Battle Arena (`Battle Arena` tab)**
  - Races two Groq-hosted models simultaneously on the same prompt and crowns the fastest LPU finish with live `T/s`, `TTFT`, and latency metrics.
- **Whisper Audio Lab (`Whisper Lab` tab)**
  - Microphone recording with real-time crimson/cyan Web Audio spectrum visualizer, local audio upload, and sample clip transcription via `whisper-large-v3-turbo`.
- **Demo Simulator & Live Groq API**
  - Works immediately offline/without an account in **Demo Mode**, or connects directly to `https://api.groq.com/openai/v1` when you enter a `gsk_...` key (stored locally in `localStorage`).
- **PROJECT REDLINE Cinematic Aesthetic**
  - Void-black & blood-crimson (`#060608`, `#e50914`, `#ff2a4b`) palette, electric cyan (`#00f0ff`) telemetry accents, CRT scanlines, film grain, vignette, breathing ambient red perimeter halo, floating ember canvas, skippable boot sequence, and interactive Operator Dossier modal (toggleable via `FX: ON/OFF`).

---

## Running Locally

Pure static HTML5, CSS3, and Vanilla JavaScript — zero build tools required:

```bash
cd NK-gorq-llm
python3 -m http.server 8000
# Open http://localhost:8000
```

Or open `index.html` directly in your browser.

---

## Author

**Nakshatra Atish Meshram (MR. NK)**
- **URN:** `E26B07F0682`
- **Program:** B.Tech CSE (AI & ML), Ajeenkya D. Y. Patil University, Pune
- **GitHub:** [@NKR7890](https://github.com/NKR7890)
- **Email:** `nakshatrameshram23@gmail.com`
