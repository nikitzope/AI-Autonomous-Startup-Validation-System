# StartAnalyze

**AI Autonomous Startup Validation & Intelligence System**

StartAnalyze checks whether a startup idea is worth pursuing. You describe your idea, and a team of AI "agents" researches the market, competitors, customers, finances, technology and risks, then produces a score out of 100 and a full report.

**Live demo:** https://startanalyze-ai-validation.netlify.app
(Click **"Explore Demo Mode"** on the dashboard to see a complete sample analysis.)

> New to the project? Read **[PROJECT_EXPLANATION.md](PROJECT_EXPLANATION.md)** for a plain-language walkthrough.

---

## Features

- **9-step AI pipeline:** web research plus 8 AI agents (market, competitors, customers, financial, technical, risk, investment committee, final report).
- **Live web evidence:** real search results from Tavily, with source links shown in the report.
- **Validation score (0–100):** calculated by a fixed formula in code, not invented by the AI.
- **Financial simulator:** sliders for costs, pricing, growth and churn, with 24-month projections in three scenarios (conservative, base, optimistic).
- **Risk heatmap:** 5×5 probability × impact grid across 7 risk categories.
- **Reports:** SWOT analysis, 30-day action plan, 90-day roadmap, validation experiments, and PDF export.
- **History:** save, rename, duplicate, delete, and import/export sessions as JSON.
- **Demo mode:** a complete pre-made example that works without any API keys.
- **No database needed:** everything is saved in the browser's `localStorage`.

## Tech stack

| Part | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| AI models | Google Gemini (default) or Groq |
| Web search | Tavily Search API |
| Data validation | Zod |
| PDF export | jsPDF + jspdf-autotable |
| Hosting | Netlify |

## Getting started

### Requirements

- Node.js 20.9 or newer
- npm

### 1. Install

```bash
git clone https://github.com/nikitzope/AI-Autonomous-Startup-Validation-System.git
cd AI-Autonomous-Startup-Validation-System
npm install
```

### 2. Add API keys (optional; demo mode works without them)

Copy `.env.local.example` to `.env.local` and fill in your keys:

```env
LLM_PROVIDER=gemini                 # or "groq"
GEMINI_API_KEY=your_gemini_key      # from https://aistudio.google.com
GEMINI_MODEL=gemini-3.5-flash
GROQ_API_KEY=your_groq_key          # only needed if LLM_PROVIDER=groq
GROQ_MODEL=openai/gpt-oss-120b
TAVILY_API_KEY=your_tavily_key      # from https://tavily.com
```

The keys are only used on the server and are never sent to the browser.

### 3. Run

```bash
npm run dev
```

Open http://localhost:3000.

### Other commands

| Command | What it does |
|---|---|
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | Check the code with ESLint |

## How to use it

| Goal | Steps |
|---|---|
| See a full example | Dashboard → **Explore Demo Mode** |
| Check your API keys | **API Configuration** (`/settings`) → **Test Live Connections** |
| Validate your own idea | **New Validation** (`/validation`) → fill the form → **Start Autonomous Validation** |
| Try "what if" numbers | **Financial Simulator** (`/financials`) → move the sliders |
| Download the report | **Reports & Insights** (`/reports`) → export PDF |

## How the pipeline works

```
Your idea
   │
   ▼
Stage 1  Web research ........ Tavily searches: market, competitors, customers
Stage 2  Research agents ..... Market · Competitor · Customer   (run in parallel)
Stage 3  Feasibility agents .. Financial · Technical · Risk     (run in parallel)
Stage 4  Score + committee ... Formula-based score, then an AI "investor panel" verdict
Stage 5  Final report ........ SWOT, 30-day plan, 90-day roadmap, experiments
   │
   ▼
Saved in your browser → shown on all dashboard pages
```

Progress is streamed live to the **Agent Activity** page. If one agent fails, the others continue, and that part of the score falls back to a neutral 50.

## Validation score

```
Score = Market×25% + Competitive×20% + Customer×20% + Financial×15% + Technical×10% + Risk×10%
```

| Score | Rating |
|---|---|
| 80–100 | Strong Potential |
| 65–79 | Promising |
| 50–64 | Needs Further Validation |
| 0–49 | High Risk |

Each agent gives 0–100 ratings for its own area (for example market size, growth and demand), and code combines them with the fixed weights above. The score is a decision-support guide, not a prediction of success.

## Financial model

All projections are calculated in code ([src/lib/financial/calculations.ts](src/lib/financial/calculations.ts)). The AI only suggests the starting assumptions.

| Revenue model | Monthly revenue |
|---|---|
| Subscription | price × active customers |
| Marketplace Commission | order value × orders per customer × commission % × active customers |
| Freemium + Pro | price × 25% (assumed paying share) × active customers |
| Hybrid | (price + marketplace commission) × active customers |
| One-Time | price × **new** customers that month |

Key results:
- **Monthly break-even:** the first month with revenue ≥ costs.
- **Investment payback:** the first month in which total profits have recovered the initial investment.
- **Cash runway:** the month the money runs out, or "Lasts 24+ months".

## Project structure

```
src/
├── app/                      Pages and API routes (Next.js App Router)
│   ├── dashboard/            Overview
│   ├── validation/           New validation form
│   ├── agents/               Live agent progress
│   ├── market/ competitors/ financials/ risks/ reports/   Result pages
│   ├── startups/             Saved sessions
│   ├── settings/ about/
│   └── api/
│       ├── validate/         Runs the full pipeline (streams progress)
│       ├── research/         Tavily search
│       ├── financials/       Financial projections
│       ├── score/            Score calculation
│       └── status/           API key and connection checks
├── components/               Layout, shared UI, and app state (app-provider.tsx)
├── lib/
│   ├── ai/                   AI client (groq.ts), orchestrator, prompts, Zod schemas
│   ├── research/             Tavily client
│   ├── financial/            Financial calculations
│   ├── scoring/              Score formula
│   ├── storage/              localStorage helpers
│   ├── export/               PDF generator
│   └── demo/                 Demo data (KhaanaSave, Indore)
└── types/                    TypeScript types
```

## Deployment (Netlify)

The project includes a [netlify.toml](netlify.toml). To deploy from your computer:

```bash
npx netlify-cli login
npx netlify-cli deploy --prod --site startanalyze-ai-validation
```

Stop any running `npm run dev` before deploying on Windows, because it locks the `.next` build folder.

Add the API keys under **Netlify → Site configuration → Environment variables**, then redeploy.

## Known limitations

- **Live validation on Netlify:** Netlify limits streaming responses to about 60 seconds, and a full validation takes several minutes, so live runs on the hosted site may be cut off. Run live validations locally (`npm run dev`), or host on a platform without this limit (for example Render).
- **No login or rate limiting:** anyone with the link can run validations using your API keys. Add protection and set spending caps before sharing a keyed deployment widely.
- **Browser storage only:** data stays in one browser and is limited to about 5 MB.
- **AI-based inputs:** the score uses a fixed formula, but its inputs are AI ratings, so running the same idea twice can give slightly different results.
- **No automated tests yet.**

## Disclaimer

StartAnalyze is a decision-support tool built for academic and demonstration purposes. Its scores and projections are estimates based on AI analysis and public web data. They are not financial, legal or investment advice.
