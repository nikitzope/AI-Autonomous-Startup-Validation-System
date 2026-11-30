// Baseline for Q3: ask the SAME LLM, in ONE prompt, for a 0-100 viability score.
// Compares run-to-run score spread against StartAnalyze's deterministic scoring.
//
//   node experiments/baseline-single-prompt.mjs --runs 3
// Reads LLM_PROVIDER / GEMINI_* / GROQ_* from .env.local (same as the app).
// Output: experiments/results/baseline.json
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith("--")) acc.push([a.slice(2), all[i + 1] ?? "true"]);
    return acc;
  }, [])
);
const RUNS = Number(args.runs ?? 3);
const PAUSE_MS = Number(args.pause ?? 5) * 1000;

// Minimal .env.local parser (values never printed).
const env = { ...process.env };
const envFile = join(root, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "").trim();
  }
}
const provider = (env.LLM_PROVIDER || (env.GEMINI_API_KEY ? "gemini" : "groq")).toLowerCase();
const model = provider === "gemini" ? env.GEMINI_MODEL || "gemini-3.5-flash" : env.GROQ_MODEL || "openai/gpt-oss-120b";
const key = provider === "gemini" ? env.GEMINI_API_KEY : env.GROQ_API_KEY;
if (!key) throw new Error(`No API key for provider ${provider} in .env.local`);

async function ask(prompt) {
  if (provider === "gemini") {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, response_mime_type: "application/json" },
      }),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return (await res.json()).candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  }
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }] }),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).choices?.[0]?.message?.content ?? "";
}

const ideas = JSON.parse(readFileSync(join(here, "ideas.json"), "utf8"));
const out = { provider, model, temperature: 0.2, runsPerIdea: RUNS, results: [] };
for (const idea of ideas) {
  const i = idea.input;
  const prompt =
    `You are a startup analyst. Evaluate this startup idea and give an overall viability score from 0 to 100 ` +
    `covering market, competition, customers, finances, technical feasibility and risk.\n\n` +
    `Name: ${i.startupName}\nIdea: ${i.startupIdea}\nDescription: ${i.shortDescription}\nIndustry: ${i.industry}\n` +
    `Target audience: ${i.targetAudience}\nLocation: ${i.city ? i.city + ", " : ""}${i.country}\nBusiness model: ${i.businessModel}\n` +
    `Initial investment (USD): ${i.estimatedInitialInvestment}\nPrice (USD): ${i.preferredPricing}\n\n` +
    `Reply with JSON only: {"score": integer 0-100, "summary": string}`;
  const scores = [];
  for (let k = 0; k < RUNS; k++) {
    try {
      const parsed = JSON.parse((await ask(prompt)).replace(/```(json)?/g, "").trim());
      scores.push(Number(parsed.score));
    } catch (e) {
      console.log(`  ${idea.id} run ${k + 1}: ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, PAUSE_MS));
  }
  console.log(`${idea.id}: ${scores.join(", ")}`);
  out.results.push({ ideaId: idea.id, scores });
}
mkdirSync(join(here, "results"), { recursive: true });
writeFileSync(join(here, "results", "baseline.json"), JSON.stringify(out, null, 2));
console.log("Saved experiments/results/baseline.json");
