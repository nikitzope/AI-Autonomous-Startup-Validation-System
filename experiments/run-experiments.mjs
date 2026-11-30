// Live pipeline experiment runner (research paper, Q2 + Q3).
//
// 1. Start the app with metrics enabled (from the project folder):
//      PowerShell:  $env:STARTANALYZE_METRICS_FILE="experiments/results/llm-calls.jsonl"; npm run dev
//      Git Bash:    STARTANALYZE_METRICS_FILE=experiments/results/llm-calls.jsonl npm run dev
// 2. In a second terminal:
//      node experiments/run-experiments.mjs --runs 3
//    Options: --runs N (repeats per idea, default 3)  --only id1,id2  --base http://localhost:3000
//             --pause SECONDS between runs (default 20, to respect free-tier rate limits)
// Each completed run is saved to experiments/results/raw/<ideaId>__run<k>.json.
// Re-running skips runs that already have a saved file, so it is safe to stop and resume.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith("--")) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith("--") ? all[i + 1] : "true"]);
    return acc;
  }, [])
);
const RUNS = Number(args.runs ?? 3);
const BASE = args.base ?? "http://localhost:3000";
const PAUSE_S = Number(args.pause ?? 20);
const only = args.only ? new Set(args.only.split(",")) : null;

const ideas = JSON.parse(readFileSync(join(here, "ideas.json"), "utf8")).filter((i) => !only || only.has(i.id));
const rawDir = join(process.env.RESULTS_DIR || join(here, "results"), "raw");
mkdirSync(rawDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runOnce(idea) {
  const started = Date.now();
  const res = await fetch(`${BASE}/api/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input: idea.input }),
  });
  if (!res.ok || !res.body) {
    throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  const decoder = new TextDecoder();
  let buffer = "";
  let session = null;
  let error = null;
  const stageTimes = {};
  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });
    let idx;
    while ((idx = buffer.indexOf("\n\n")) >= 0) {
      const block = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      for (const line of block.split("\n")) {
        if (!line.startsWith("data: ")) continue;
        const ev = JSON.parse(line.slice(6));
        if (ev.type === "stage_change") stageTimes[ev.stage] = Date.now() - started;
        if (ev.type === "complete") session = ev.session;
        if (ev.type === "error") error = ev.message;
      }
    }
  }
  return { wallMs: Date.now() - started, stageTimes, session, error };
}

let done = 0;
const total = ideas.length * RUNS;
for (const idea of ideas) {
  for (let k = 1; k <= RUNS; k++) {
    const file = join(rawDir, `${idea.id}__run${k}.json`);
    done++;
    if (existsSync(file)) {
      console.log(`[${done}/${total}] ${idea.id} run ${k}: already saved, skipping`);
      continue;
    }
    process.stdout.write(`[${done}/${total}] ${idea.id} run ${k}: running... `);
    try {
      const r = await runOnce(idea);
      writeFileSync(file, JSON.stringify({ ideaId: idea.id, domain: idea.domain, run: k, finishedAt: new Date().toISOString(), ...r }, null, 2));
      const s = r.session;
      console.log(
        r.session
          ? `${(r.wallMs / 1000).toFixed(0)}s, status=${s.status}, score=${s.score?.overallScore}, failed=[${s.failedAgents.join(",")}]`
          : `no session (${r.error})`
      );
    } catch (e) {
      console.log(`ERROR ${e.message}`);
    }
    if (done < total) await sleep(PAUSE_S * 1000);
  }
}
console.log("Finished. Now run: node experiments/analyze.mjs");
