# Research Paper Experiments

This folder holds everything needed to produce the results in Section V of the research paper.

| Paper question | What it measures | How to run | Needs API keys? |
|---|---|---|---|
| **Q1** Correctness | Scoring and financial engines | `npm run test:engines` | No |
| **Q2** Reliability | Completion, retries, grounding, latency | Steps 1–3 below | Yes |
| **Q3** Consistency | Score spread over repeated runs vs a single-prompt LLM | Steps 1–4 below | Yes |
| **Q4** Usability | SUS and usefulness ratings | `user-study/questionnaire.md` | No |

## Steps for Q2 and Q3

**1. Add API keys.** Copy `.env.local.example` to `.env.local` and fill in `GEMINI_API_KEY` (or `GROQ_API_KEY`) and `TAVILY_API_KEY`. Write down the model name in the paper (Section IV-C).

**2. Start the app with metrics logging switched on** (terminal 1, PowerShell):
```powershell
$env:STARTANALYZE_METRICS_FILE="experiments/results/llm-calls.jsonl"; npm run dev
```
Create the `experiments/results` folder first if it doesn't exist.

**3. Run the experiments** (terminal 2):
```powershell
npm run experiment:run -- --runs 3
```
This makes 12 ideas × 3 runs = 36 validations, about 9 LLM calls each. Expect roughly 2–3 hours. Each run is saved as it finishes, so you can stop with Ctrl+C and run the same command later to continue. If you hit free-tier rate limits, increase `--pause 60`. To test quickly first, use `--only foodtech-surplus --runs 1`.

**4. Run the baseline** (single-prompt LLM score, for comparison):
```powershell
npm run experiment:baseline -- --runs 3
```

**5. Analyse:**
```powershell
npm run experiment:analyze
```
This prints every number needed for Section V and saves it to `results/summary.json`.

## Notes
- The metrics logger in `src/lib/ai/groq.ts` does nothing unless `STARTANALYZE_METRICS_FILE` is set.
- Don't edit files in `results/raw/`. They are your evidence if anyone asks how the numbers were obtained.
