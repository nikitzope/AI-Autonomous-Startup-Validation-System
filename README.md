# StartAnalyze

> **AI Autonomous Startup Validation & Intelligence System**  
> An institutional-grade multi-agent platform that conducts autonomous market research, competitor discovery, financial modeling, risk analysis, and investment committee evaluation.

[![Next.js](https://img.shields.io/badge/Next.js-16.4-11110F?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Gemini API](https://img.shields.io/badge/Google_Gemini-3.5_Flash-D99A45?style=flat&logo=google)](https://aistudio.google.com/)
[![Tavily Search](https://img.shields.io/badge/Tavily_Search-Live_Evidence-8EAD83?style=flat)](https://tavily.com/)

---

## Executive Summary

StartAnalyze acts as a virtual startup research, consulting, and investment committee team. Given any business concept and target market, the system orchestrates 8 specialized AI agents with live web evidence to produce a deterministic feasibility score, financial scenarios, and an executive validation report.

- **Theme:** Obsidian & Warm Amber (`#11110F` / `#D99A45`) — Institutional analytics aesthetic.
- **Architecture:** 100% Database-Free (client-side `localStorage` persistence with JSON/PDF export).
- **Core AI Providers:** Google Gemini (`gemini-3.5-flash` with 1M TPM quota) and Groq API.
- **Web Intelligence:** Tavily Search API for verified citations, sources, and real-time market data.

---

## 8-Agent Autonomous Pipeline

```
[User Submission] 
       │
       ▼
[Stage 1: Web Research] ───────► Tavily Search API (Market, Competitors, Customer Data)
       │
       ▼
[Stage 2: Opportunity]   ───────► Market Agent (TAM/SAM/SOM) + Competitor Agent + Customer Agent
       │
       ▼
[Stage 3: Feasibility]   ───────► Financial Agent (Scenarios) + Technical Agent + Risk Agent (5x5 Heatmap)
       │
       ▼
[Stage 4: Deliberation]  ───────► Investment Committee Agent (Challenges assumptions & issues verdict)
       │
       ▼
[Stage 5: Consolidation] ───────► Deterministic Scoring Engine (0-100) + Final Report & PDF Export
```

| Agent | Purpose | Primary Output |
| :--- | :--- | :--- |
| **1. Web Researcher** | Real-time web evidence gathering | Verified source URLs, domain excerpts, search dates |
| **2. Market Research** | Opportunity & market sizing | TAM, SAM, SOM (with methodology), CAGR, demand signals |
| **3. Competitor Analysis** | Landscape & differentiation | Direct/indirect matrix, verified pricing, 2D positioning map |
| **4. Customer Research** | Target segment profiling | 3 detailed hypothetical personas, pain points, WTP, interview guide |
| **5. Financial Analysis** | Mathematical feasibility | 24-month Conservative, Base, and Optimistic projections |
| **6. Technical Feasibility** | Build effort & architecture | Stack recommendation, 1–10 complexity score, MVP timeline |
| **7. Risk Assessment** | Exposure & safety scoring | 5×5 Probability × Impact heatmap across 7 risk categories |
| **8. Investment Committee** | Critical evaluation | Verdict (*Strong Potential*, *Promising*, *High Risk*), arguments |

---

## Deterministic Scoring Engine

Unlike generative bots that fabricate a score, StartAnalyze implements a **pure deterministic TypeScript scoring engine**:

$$\text{Validation Score} = \sum (\text{Dimension Score} \times \text{Weight})$$

| Dimension | Weight | Criteria Measured |
| :--- | :---: | :--- |
| **Market Opportunity** | **25%** | TAM/SAM size, sector growth momentum, demand urgency |
| **Competitive Advantage** | **20%** | Differentiation depth, barrier to entry, competitive headroom |
| **Customer Demand** | **20%** | Pain severity, willingness-to-pay validation, customer acquisition ease |
| **Financial Feasibility** | **15%** | Unit economics, capital efficiency, margin potential, break-even month |
| **Technical Feasibility** | **10%** | MVP buildability, stack scalability, external dependency resilience |
| **Risk Profile (Safety)** | **10%** | Average severity, count of critical hazards, mitigation robustness |

---

## Key Modules & Features

- **Interactive Financial Simulator:** Sliders for initial capital, CAC, OPEX, churn, and price, with real-time recalculation of gross margins, break-even customer count, and cash runway.
- **Live Agent Monitor:** Server-Sent Events (SSE) streaming real-time stage updates, execution timers, and per-agent activity logs.
- **Export & Reports:** Multi-tab executive report with 4-quadrant SWOT matrix, 30-day action plan, 90-day roadmap, and one-click PDF download (`jsPDF`).
- **My Startups History:** Search, filter, duplicate, rename, delete, and import/export sessions as JSON.
- **Zero-Setup Demo Mode:** Includes a complete pre-generated validation for *KhaanaSave: AI-Powered Food Waste Marketplace in Indore, India* (clearly labeled `DEMO DATA`).

---

## Quick Start

### 1. Installation

```bash
git clone <repo-url>
cd StartAnalyze
npm install
```

### 2. Configure Environment

Create `.env.local` in the project root:

```env
# Google Gemini API (Recommended: 1M TPM quota, zero rate limits)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash
LLM_PROVIDER=gemini

# Tavily Web Search API (Live web evidence)
TAVILY_API_KEY=your_tavily_api_key_here
```

*(Note: Groq API with `openai/gpt-oss-120b` or `llama-3.3-70b-versatile` is also supported as an alternate LLM provider).*

### 3. Launch Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## How to Test

| Mode | What to Do | What Happens |
| :--- | :--- | :--- |
| **Demo Mode (No Keys)** | Click **"Explore Demo Mode"** on the Dashboard | Loads the complete pre-evaluated Indore pilot session across all dashboards, charts, and PDF generator. |
| **API Diagnostic** | Go to **Settings** (`/settings`) & click **"Test Live Connections"** | Tests server-to-server connectivity with Gemini and Tavily without exposing keys to the browser. |
| **Live Autonomous Validation** | Go to **New Validation** (`/validation`) & click **"Start Autonomous Validation"** | Streams the live 5-stage orchestration pipeline, gathering web research and compiling the validation score. |

---

## Project Structure

```
src/
├── app/                  # Next.js App Router (Dashboard, Validation, Agents, Reports, APIs)
├── components/           # Institutional dark UI components & state providers
├── lib/
│   ├── ai/               # Multi-agent orchestrator, prompts, Zod schemas, LLM client
│   ├── research/         # Tavily live search client & content sanitizer
│   ├── financial/        # Deterministic 24-month calculation engine
│   ├── scoring/          # Deterministic 0-100 scoring algorithm
│   ├── storage/          # LocalStorage persistence & session management
│   ├── export/           # High-fidelity PDF report generator (jsPDF)
│   └── demo/             # Pre-generated Indore pilot dataset
└── types/                # TypeScript interfaces and domain schemas
```

---

## License

Built for major project demonstration and academic evaluation.
