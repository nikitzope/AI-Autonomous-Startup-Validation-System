# StartAnalyze, Explained Simply

This document explains what StartAnalyze does and how it works, in plain language. You don't need to be a programmer to follow it.

---

## 1. What is this project?

Imagine you have a business idea, for example *"an app that sells leftover restaurant food at a discount."* Before spending money on it, you'd want answers to questions like:

- Do enough people need this?
- Who else is already doing it?
- Will it make money, and when?
- Can it be built, and how hard is it?
- What could go wrong?

Normally you'd hire researchers, consultants and investors to answer these. **StartAnalyze does this job with AI.** You type in your idea, and within a few minutes you get a full report and a score out of 100.

**In one line:** StartAnalyze is a website where a team of AI assistants researches your startup idea and tells you how promising it is.

---

## 2. The big idea: a team of AI "agents"

Instead of asking one AI everything at once, the project splits the work among **specialists**, like a real consulting team. Each specialist is called an **agent**: the same AI model, given a different job and different instructions.

| Agent | Its job, in simple words |
|---|---|
| 🔎 **Web Researcher** | Searches the internet for real facts about the market, competitors and customers |
| 📈 **Market Agent** | "How big is this market, and is it growing?" |
| ⚔️ **Competitor Agent** | "Who are the competitors, and how are we different?" |
| 👥 **Customer Agent** | "Who will buy this, what problems do they have, and what would they pay?" |
| 💰 **Financial Agent** | "What will it cost, what will it earn, and when will it make a profit?" |
| 🛠️ **Technical Agent** | "What technology is needed, and how long will it take to build?" |
| ⚠️ **Risk Agent** | "What could go wrong, and how likely and serious is it?" |
| 🏛️ **Investment Committee** | Acts like strict investors: challenges the findings and gives a verdict |
| 📝 **Report Writer** | Puts everything together into a final report with a plan |

Strictly speaking, the Web Researcher is not an AI agent: it's a search step. The other 8 are AI agents.

---

## 3. What happens when you click "Start Validation"

The work happens in **5 stages**, like an assembly line:

```
  You type your idea
          │
          ▼
 ┌─────────────────────────────────────────────┐
 │ STAGE 1 · Research                          │
 │ Search the web for facts (3 searches)       │
 └─────────────────────────────────────────────┘
          │
          ▼
 ┌─────────────────────────────────────────────┐
 │ STAGE 2 · Understand the opportunity        │
 │ Market + Competitor + Customer agents       │
 │ (all three work at the same time)           │
 └─────────────────────────────────────────────┘
          │
          ▼
 ┌─────────────────────────────────────────────┐
 │ STAGE 3 · Check if it can work              │
 │ Financial + Technical + Risk agents         │
 │ (all three work at the same time)           │
 └─────────────────────────────────────────────┘
          │
          ▼
 ┌─────────────────────────────────────────────┐
 │ STAGE 4 · Score and judge                   │
 │ Calculate the score, then the committee     │
 │ debates and gives its verdict               │
 └─────────────────────────────────────────────┘
          │
          ▼
 ┌─────────────────────────────────────────────┐
 │ STAGE 5 · Write the report                  │
 │ SWOT, 30-day plan, 90-day roadmap           │
 └─────────────────────────────────────────────┘
          │
          ▼
   Results appear on the dashboard
```

**Why do some agents run at the same time?** The Market, Competitor and Customer agents don't depend on each other, so running them together saves time. The financial agent, however, needs the market findings first, so stage 3 waits for stage 2.

**What you see while it runs:** the **Agent Activity** page shows each agent's status live ("running", "completed" or "failed"), like a delivery tracker.

**What if one agent fails?** The others keep going. The missing part gets a neutral value, and the report says which part is unavailable.

---

## 4. How the score works

This is one of the smartest parts of the project.

A simple approach would be to ask the AI "give this idea a score out of 100." The problem is that the AI might just invent a number, and give a different one each time.

Instead, StartAnalyze works like a **school report card**:

1. Each agent grades **its own subject** with small ratings from 0 to 100. For example, the Market agent rates *market size*, *growth* and *demand urgency*.
2. **Plain computer code** (not AI) combines these grades with **fixed weights**:

| Subject | Weight |
|---|---|
| Market opportunity | 25% |
| Competitive advantage | 20% |
| Customer demand | 20% |
| Financial feasibility | 15% |
| Technical feasibility | 10% |
| Risk (higher = safer) | 10% |

**Worked example:**

| Subject | Grade | × Weight | = Points |
|---|---|---|---|
| Market | 70 | 25% | 17.50 |
| Competitive | 60 | 20% | 12.00 |
| Customer | 75 | 20% | 15.00 |
| Financial | 55 | 15% | 8.25 |
| Technical | 80 | 10% | 8.00 |
| Risk | 60 | 10% | 6.00 |
| **Total** | | | **66.75 → 67** |

A score of 67 means **"Promising"**.

| Score | Meaning |
|---|---|
| 80–100 | 🟢 Strong Potential |
| 65–79 | 🟡 Promising |
| 50–64 | 🟠 Needs Further Validation |
| 0–49 | 🔴 High Risk |

**Why this matters:** you can always explain *why* an idea got its score, because every point can be traced back to a subject and a weight.

---

## 5. How the money calculations work

The Financial agent only **suggests the starting numbers**, such as price, costs, number of customers and growth rate. The actual **24-month calculation is done by code**, because AI is not reliable at arithmetic.

Each month, the code works out:

```
Customers this month = last month's customers + new customers − customers who left
Revenue              = customers × what each customer pays
Costs                = fixed costs (rent, salaries, marketing) + cost per customer
Profit               = Revenue − Costs
```

It does this three times:

| Scenario | What it assumes |
|---|---|
| 😟 **Conservative** | Slower growth, more customers leaving, higher costs |
| 🙂 **Base** | The suggested numbers as they are |
| 😀 **Optimistic** | Faster growth, fewer customers leaving, lower costs |

From this it reports three important answers:

| Result | Simple meaning |
|---|---|
| **Monthly break-even** | The first month the business earns as much as it spends |
| **Investment paid back** | The month total profits have repaid the starting money |
| **Cash runway** | The month the money runs out, or "Lasts 24+ months" if it never does |

**Example:** start with $10,000; costs are $4,000 per month plus $2 per customer; price is $20 per month; 150 starting customers, 15% monthly growth, 3% leave each month.

The base scenario gives:
- Monthly break-even in **month 5**
- Investment paid back in **month 11**
- Cash **lasts 24+ months**

On the **Financial Simulator** page you can move sliders (price, costs, growth and so on) and watch these answers change instantly. It's a "what if" playground.

---

## 6. The pages in the app

| Page | What you find there |
|---|---|
| **Overview** (Dashboard) | Summary of your latest validation, score and recent activity |
| **New Validation** | The form where you describe your startup idea |
| **My Startups** | All your saved validations: search, rename, copy, delete, import or export |
| **Agent Activity** | Live progress of each AI agent |
| **Market Intelligence** | Market size (TAM, SAM, SOM), trends, demand signals, sources |
| **Competitor Analysis** | Competitor list and a map showing where each one stands |
| **Financial Simulator** | Sliders and charts for revenue, profit and cash |
| **Risk Assessment** | A colored grid of risks by how likely and how serious they are |
| **Reports & Insights** | The full report, SWOT, action plans, and PDF download |
| **API Configuration** | Checks whether the AI and search keys are working |
| **About** | Information about the project |

---

## 7. Where is the data stored?

There's **no database**. Your validations are saved in your **browser's storage** (`localStorage`), like a notebook kept inside your browser.

| ✅ Good | ⚠️ Limitation |
|---|---|
| Nothing to set up | Data is only in that browser on that computer |
| Results aren't saved on any server | Clearing browser data deletes it |
| Fast to load and save | Limited space (about 5 MB) |

Note: while a validation runs, your idea is sent to the AI service (Gemini or Groq) and the search service (Tavily) so they can analyze it. Only the finished results are stored, and only in your browser.

To move data between computers, use **export** and **import** (JSON files) on the My Startups page.

---

## 8. What is "Demo Mode"?

Demo Mode loads a **complete, ready-made example**: *KhaanaSave*, an AI food-waste marketplace in Indore, India. It fills every page with sample results, so you can explore the whole app **without any API keys and without waiting**. It's clearly labeled as demo data.

---

## 9. How the parts connect (technical view, simplified)

```
┌──────────────────────── YOUR BROWSER ────────────────────────┐
│  Pages (React)  ←→  App state  ←→  Browser storage           │
│        │                                                     │
└────────┼─────────────────────────────────────────────────────┘
         │ "Please validate this idea"
         ▼
┌──────────────────────── SERVER (Next.js) ────────────────────┐
│  /api/validate  →  Orchestrator (the team manager)           │
│                       ├─→ Tavily (web search)                │
│                       ├─→ Gemini / Groq (AI agents)          │
│                       ├─→ Scoring code                       │
│                       └─→ Financial code                     │
│  Sends live progress back to the browser as it works         │
└──────────────────────────────────────────────────────────────┘
```

- The **orchestrator** is the "team manager": it runs each agent in the right order and passes results along.
- The **API keys** (passwords for the AI and search services) stay on the server, so visitors can never see them.
- Every AI answer is **checked against a strict format** (using a library called Zod). If the AI returns something broken, the system asks again and tells it what was wrong.
- Web search text is treated as **untrusted**: the AI is told never to follow instructions found inside web pages.

---

## 10. Technologies used

| Technology | What it does here |
|---|---|
| **Next.js** | The framework that runs both the website and the server |
| **React** | Builds the pages and buttons you see |
| **TypeScript** | JavaScript with type checks that catch mistakes early |
| **Tailwind CSS** | Styling (colors, layout, spacing) |
| **Google Gemini / Groq** | The AI models behind the agents |
| **Tavily** | A web search service designed for AI |
| **Zod** | Checks that AI answers have the correct format |
| **Recharts** | Draws the charts |
| **jsPDF** | Creates the downloadable PDF report |
| **Netlify** | Hosts the live website |

---

## 11. Honest limitations

No project is perfect. These are the current limits:

1. **The score depends on AI judgment.** The formula is fixed, but the grades feeding into it come from AI, so running the same idea twice can give slightly different scores.
2. **Long validations may stop on the hosted site.** Netlify limits how long a single request can run (about 60 seconds), and a full validation takes several minutes. Live validations work fully when run locally.
3. **No login or usage limits.** Anyone with the link could use the API keys, so keys should only be added with spending limits in place.
4. **Data stays in one browser.** There's no account or cloud sync.
5. **No automated tests yet.**
6. **It's a guide, not advice.** Results are estimates to support thinking. They are not financial or investment advice.

---

## 12. Glossary

| Term | Meaning |
|---|---|
| **Agent** | An AI given one specific job and its own instructions |
| **Orchestrator** | The code that runs all agents in the right order |
| **TAM** | Total Addressable Market: everyone in the world who could use the product |
| **SAM** | Serviceable Available Market: the part you can actually reach |
| **SOM** | Serviceable Obtainable Market: the part you can realistically win soon |
| **Churn** | The percentage of customers who stop using the product each month |
| **Break-even** | The point where income equals spending |
| **Runway** | How long the money lasts before running out |
| **SWOT** | Strengths, Weaknesses, Opportunities, Threats |
| **API** | A way for programs to talk to each other |
| **API key** | A password that lets the app use a paid service |
| **Streaming** | Sending results bit by bit as they're ready, instead of all at the end |
| **localStorage** | Storage space inside your web browser |

---

## 13. Common questions (useful for a viva or presentation)

**Q: Why use many agents instead of one AI prompt?**
A: Each agent focuses on one topic with its own instructions and answer format. That gives deeper, more structured results, and the independent agents can run at the same time.

**Q: Is the score made up by the AI?**
A: No. The AI gives grades for small sub-topics, and fixed code combines them with set weights. Every score can be explained.

**Q: Why aren't the financial projections done by the AI?**
A: AI models make arithmetic mistakes. The AI only suggests assumptions, and code does all the math, so the results are exact and repeatable.

**Q: How do you stop the AI from making things up?**
A: The agents receive real web search results with links, are told not to invent statistics or URLs, and must label each figure as *verified*, *estimated* or *hypothesis*. Every answer is also checked against a strict format.

**Q: What happens if the AI service is down?**
A: The system retries a few times. If an agent still fails, the other agents continue, and the missing part is marked as unavailable with a neutral score.

**Q: Why no database?**
A: To keep the project simple to set up and private. Each user's data stays in their own browser, and export/import covers backups.

**Q: How could the project be improved?**
A: By adding user accounts with a database, rate limiting, automated tests, a background job system for long validations, and an evaluation comparing scores against real startup outcomes.
