// Analyses saved experiment runs and prints every metric used in the paper.
//   node experiments/analyze.mjs
// Inputs:  experiments/results/raw/*.json, experiments/results/llm-calls.jsonl (optional),
//          experiments/results/baseline.json (optional)
// Output:  experiments/results/summary.json  +  a readable report on stdout
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const resDir = process.env.RESULTS_DIR || join(here, "results");
const rawDir = join(resDir, "raw");

const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
const sd = (a) => {
  if (a.length < 2) return 0;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
};
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN;
};
const pct = (n, d) => (d ? (100 * n) / d : NaN);
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : "n/a");
const normUrl = (u) => {
  try {
    const x = new URL(u);
    return (x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/+$/, "")).toLowerCase();
  } catch {
    return String(u).toLowerCase().replace(/\/+$/, "");
  }
};

if (!existsSync(rawDir)) {
  console.error("No runs found in experiments/results/raw. Run run-experiments.mjs first.");
  process.exit(1);
}
const runs = readdirSync(rawDir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(rawDir, f), "utf8")));
const withSession = runs.filter((r) => r.session);

// ---------------- Q2: pipeline reliability ----------------
const statusCount = { completed: 0, partial: 0, failed: 0, none: runs.length - withSession.length };
for (const r of withSession) statusCount[r.session.status] = (statusCount[r.session.status] ?? 0) + 1;

const agentStats = {};
for (const r of withSession) {
  for (const a of r.session.agentStates) {
    agentStats[a.id] ??= { name: a.name, ok: 0, total: 0, durations: [] };
    agentStats[a.id].total++;
    if (a.status === "completed") {
      agentStats[a.id].ok++;
      if (a.durationMs) agentStats[a.id].durations.push(a.durationMs);
    }
  }
}

// LLM-call level metrics (from the opt-in instrumentation)
let llm = null;
const callsFile = join(resDir, "llm-calls.jsonl");
if (existsSync(callsFile)) {
  // Only count calls made during a saved run (excludes runs that were aborted and never saved).
  const windows = withSession.map((r) => {
    const end = new Date(r.finishedAt).getTime();
    return [end - r.wallMs - 2000, end + 2000];
  });
  const allCalls = readFileSync(callsFile, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
  const calls = allCalls.filter((c) => {
    const t = new Date(c.ts).getTime();
    return windows.some(([a, b]) => t >= a && t <= b);
  });
  console.log(`(LLM call log: ${calls.length} of ${allCalls.length} calls fall inside saved runs)`);
  const ok = calls.filter((c) => c.ok);
  const firstTry = calls.filter((c) => c.ok && c.invalidJson === 0 && c.schemaFailures === 0);
  const repaired = calls.filter((c) => c.ok && (c.invalidJson > 0 || c.schemaFailures > 0));
  llm = {
    calls: calls.length,
    eventualSuccessPct: pct(ok.length, calls.length),
    firstAttemptValidPct: pct(firstTry.length, calls.length),
    repairedByCorrectiveRetryPct: pct(repaired.length, calls.length),
    callsWithSchemaFailure: calls.filter((c) => c.schemaFailures > 0).length,
    callsWithInvalidJson: calls.filter((c) => c.invalidJson > 0).length,
    callsWithHttpRetry: calls.filter((c) => c.httpRetries > 0).length,
    callsWithTimeout: calls.filter((c) => c.timeouts > 0).length,
    totalTimeouts: calls.reduce((s, c) => s + (c.timeouts ?? 0), 0),
    callsWithOtherError: calls.filter((c) => c.otherErrors > 0).length,
    firstAttemptSuccessPct: pct(calls.filter((c) => c.ok && c.attempts === 1).length, calls.length),
    totalPromptTokens: calls.reduce((s, c) => s + (c.promptTokens ?? 0), 0),
    totalCompletionTokens: calls.reduce((s, c) => s + (c.completionTokens ?? 0), 0),
    meanAttempts: mean(calls.map((c) => c.attempts)),
    meanCallLatencyS: mean(ok.map((c) => c.durationMs / 1000)),
    models: [...new Set(calls.map((c) => `${c.provider}:${c.model}`))],
  };
}

// Grounding: confidence labels and URL provenance
const labelDist = { verified: 0, estimated: 0, hypothesis: 0, other: 0 };
let labelled = 0;
let labelTotal = 0;
let compUrls = 0;
let compUrlsGrounded = 0;
let competitors = 0;
let pricingVerified = 0;
const sourcesPerRun = [];
for (const { session: s } of withSession) {
  const retrieved = new Set((s.sources ?? []).map((x) => normUrl(x.url)));
  sourcesPerRun.push(retrieved.size);
  const claims = [];
  if (s.market) {
    claims.push(s.market.tam?.confidence, s.market.sam?.confidence, s.market.som?.confidence);
    for (const d of s.market.demandSignals ?? []) claims.push(d.confidence);
  }
  for (const p of s.customer?.personas ?? []) claims.push(p.evidenceType);
  for (const c of claims) {
    labelTotal++;
    if (c) labelled++;
    labelDist[c in labelDist ? c : "other"]++;
  }
  for (const c of s.competitors?.competitors ?? []) {
    competitors++;
    if (c.pricingVerified) pricingVerified++;
    for (const u of c.sourceUrls ?? []) {
      compUrls++;
      if (retrieved.has(normUrl(u))) compUrlsGrounded++;
    }
  }
}

// Scale-error check: a dimension whose sub-ratings are ALL <= 10 suggests a 0-10 answer on the 0-100 scale.
let dimsChecked = 0;
let suspectedScaleErrors = 0;
for (const { session: s } of withSession) {
  for (const part of [s.market, s.competitors, s.customer, s.financial, s.technical, s.risk]) {
    const vals = part?.dimensionScoreInput ? Object.values(part.dimensionScoreInput) : [];
    if (!vals.length) continue;
    dimsChecked++;
    if (vals.every((v) => v <= 10)) suspectedScaleErrors++;
  }
}

// Latency and parallel speed-up
const wall = withSession.map((r) => r.wallMs / 1000);
const speedups = withSession
  .map((r) => {
    const sumAgents = r.session.agentStates.reduce((s, a) => s + (a.durationMs ?? 0), 0) / 1000;
    return sumAgents > 0 ? sumAgents / (r.wallMs / 1000) : NaN;
  })
  .filter(Number.isFinite);
const sequentialEquivalent = withSession.map((r) => r.session.agentStates.reduce((s, a) => s + (a.durationMs ?? 0), 0) / 1000);

// ---------------- Q3: score consistency ----------------
const byIdea = {};
for (const r of withSession) {
  if (!r.session.score) continue;
  (byIdea[r.ideaId] ??= { domain: r.domain, scores: [], labels: [], dims: {} });
  byIdea[r.ideaId].scores.push(r.session.score.overallScore);
  byIdea[r.ideaId].labels.push(r.session.score.classification);
  for (const d of r.session.score.dimensions) (byIdea[r.ideaId].dims[d.key] ??= []).push(d.score);
}
const ideaRows = Object.entries(byIdea).map(([id, v]) => ({
  id,
  domain: v.domain,
  runs: v.scores.length,
  scores: v.scores,
  mean: mean(v.scores),
  sd: sd(v.scores),
  range: Math.max(...v.scores) - Math.min(...v.scores),
  labelChanged: new Set(v.labels).size > 1,
  labels: [...new Set(v.labels)],
  dimSd: Object.fromEntries(Object.entries(v.dims).map(([k, a]) => [k, sd(a)])),
}));
const multi = ideaRows.filter((r) => r.runs > 1);
const dimKeys = ["market", "competitive", "customer", "financial", "technical", "risk"];
const meanDimSd = Object.fromEntries(dimKeys.map((k) => [k, mean(multi.map((r) => r.dimSd[k]).filter(Number.isFinite))]));

let baseline = null;
const baseFile = join(resDir, "baseline.json");
if (existsSync(baseFile)) {
  const b = JSON.parse(readFileSync(baseFile, "utf8"));
  const rows = b.results.filter((r) => r.scores.length > 1);
  baseline = {
    model: `${b.provider}:${b.model}`,
    meanSd: mean(rows.map((r) => sd(r.scores))),
    meanRange: mean(rows.map((r) => Math.max(...r.scores) - Math.min(...r.scores))),
    perIdea: Object.fromEntries(b.results.map((r) => [r.ideaId, { scores: r.scores, mean: mean(r.scores), sd: sd(r.scores) }])),
  };
}

const summary = {
  generatedAt: new Date().toISOString(),
  q2: {
    totalRuns: runs.length,
    ideas: Object.keys(byIdea).length,
    status: statusCount,
    pipelineCompletionPct: pct(statusCount.completed, runs.length),
    usableReportPct: pct(statusCount.completed + statusCount.partial, runs.length),
    agentSuccessPct: Object.fromEntries(Object.entries(agentStats).map(([k, v]) => [k, pct(v.ok, v.total)])),
    agentMeanDurationS: Object.fromEntries(Object.entries(agentStats).map(([k, v]) => [k, mean(v.durations) / 1000])),
    llm,
    confidenceLabelledPct: pct(labelled, labelTotal),
    labelDistributionPct: Object.fromEntries(Object.entries(labelDist).map(([k, v]) => [k, pct(v, labelTotal)])),
    labelledClaims: labelTotal,
    sourcesPerRunMean: mean(sourcesPerRun),
    dimensionsChecked: dimsChecked,
    suspectedScaleErrors,
    competitorUrlsCited: compUrls,
    competitorUrlsGroundedPct: pct(compUrlsGrounded, compUrls),
    competitorPricingVerifiedPct: pct(pricingVerified, competitors),
    latencyS: { mean: mean(wall), median: median(wall), min: Math.min(...wall), max: Math.max(...wall) },
    sequentialEquivalentS: mean(sequentialEquivalent),
    parallelSpeedupMean: mean(speedups),
  },
  q3: {
    ideasWithRepeats: multi.length,
    meanScoreSd: mean(multi.map((r) => r.sd)),
    meanScoreRange: mean(multi.map((r) => r.range)),
    maxScoreRange: Math.max(...multi.map((r) => r.range)),
    labelChangedPct: pct(multi.filter((r) => r.labelChanged).length, multi.length),
    meanDimensionSd: meanDimSd,
    baseline,
    perIdea: ideaRows,
  },
};
writeFileSync(join(resDir, "summary.json"), JSON.stringify(summary, null, 2));

// ---------------- readable report ----------------
const q2 = summary.q2;
const q3 = summary.q3;
console.log(`\n=== Q2: PIPELINE RELIABILITY (${q2.totalRuns} runs, ${q2.ideas} ideas) ===`);
console.log(`Status: ${JSON.stringify(q2.status)}`);
console.log(`Full pipeline completion: ${f1(q2.pipelineCompletionPct)}%   usable report (complete+partial): ${f1(q2.usableReportPct)}%`);
console.log("Agent success %:", Object.entries(q2.agentSuccessPct).map(([k, v]) => `${k} ${f1(v)}`).join(", "));
console.log("Agent mean duration s:", Object.entries(q2.agentMeanDurationS).map(([k, v]) => `${k} ${f1(v)}`).join(", "));
if (llm) {
  console.log(`LLM calls: ${llm.calls}  eventual success ${f1(llm.eventualSuccessPct)}%  first-attempt valid ${f1(llm.firstAttemptValidPct)}%  repaired by corrective retry ${f1(llm.repairedByCorrectiveRetryPct)}%`);
  console.log(`  tokens: ${llm.totalPromptTokens} prompt + ${llm.totalCompletionTokens} completion; per validation run ~${Math.round((llm.totalPromptTokens + llm.totalCompletionTokens) / Math.max(1, withSession.length))}`);
  console.log(`  succeeded on the very first attempt: ${f1(llm.firstAttemptSuccessPct)}%; timeouts in ${llm.callsWithTimeout} calls (${llm.totalTimeouts} total); other errors in ${llm.callsWithOtherError} calls`);
  console.log(`  schema failures in ${llm.callsWithSchemaFailure} calls, invalid JSON in ${llm.callsWithInvalidJson}, HTTP retries in ${llm.callsWithHttpRetry}; mean attempts ${llm.meanAttempts.toFixed(2)}; mean call latency ${f1(llm.meanCallLatencyS)} s; models ${llm.models.join(", ")}`);
} else {
  console.log("LLM call metrics: none (start the app with STARTANALYZE_METRICS_FILE set)");
}
console.log(`Claims with confidence label: ${f1(q2.confidenceLabelledPct)}% of ${q2.labelledClaims}  distribution: ${Object.entries(q2.labelDistributionPct).map(([k, v]) => `${k} ${f1(v)}%`).join(", ")}`);
console.log(`Sources retrieved per run: ${f1(q2.sourcesPerRunMean)}`);
console.log(`Suspected 0-10 scale errors: ${q2.suspectedScaleErrors} of ${q2.dimensionsChecked} agent dimensions`);
console.log(`Competitor source URLs found in retrieved sources: ${f1(q2.competitorUrlsGroundedPct)}% of ${q2.competitorUrlsCited}; competitor pricing verified: ${f1(q2.competitorPricingVerifiedPct)}%`);
console.log(`Latency s: mean ${f1(q2.latencyS.mean)}, median ${f1(q2.latencyS.median)}, min ${f1(q2.latencyS.min)}, max ${f1(q2.latencyS.max)}`);
console.log(`Sum of agent times (sequential equivalent): ${f1(q2.sequentialEquivalentS)} s; parallel speed-up x${q2.parallelSpeedupMean?.toFixed(2)}`);

console.log(`\n=== Q3: SCORE CONSISTENCY (${q3.ideasWithRepeats} ideas with repeats) ===`);
for (const r of q3.perIdea) {
  const b = baseline?.perIdea[r.id];
  console.log(`${r.id.padEnd(26)} StartAnalyze [${r.scores.join(", ")}] mean ${f1(r.mean)} sd ${f1(r.sd)} ${r.labelChanged ? "LABEL CHANGED " + r.labels.join("/") : r.labels[0]}${b ? `   | baseline [${b.scores.join(", ")}] sd ${f1(b.sd)}` : ""}`);
}
console.log(`Mean SD ${f1(q3.meanScoreSd)}, mean range ${f1(q3.meanScoreRange)}, max range ${q3.maxScoreRange}, classification changed in ${f1(q3.labelChangedPct)}% of ideas`);
console.log("Mean dimension SD:", Object.entries(q3.meanDimensionSd).map(([k, v]) => `${k} ${f1(v)}`).join(", "));
if (baseline) console.log(`Baseline single-prompt (${baseline.model}): mean SD ${f1(baseline.meanSd)}, mean range ${f1(baseline.meanRange)}`);
// ---------------- LaTeX tables matching the paper ----------------
const t = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : "--");
const esc = (s) => String(s).replace(/[&%$#_{}]/g, (c) => "\\" + c);
const q2Rows = [
  ["Validation runs (ideas $\\times$ repeats)", `${q2.totalRuns} (${q2.ideas} $\\times$ ${Math.round(q2.totalRuns / Math.max(1, q2.ideas))})`],
  ["Full pipeline completion (\\%)", t(q2.pipelineCompletionPct)],
  ["Usable report, complete or partial (\\%)", t(q2.usableReportPct)],
  ["LLM agent calls", llm ? String(llm.calls) : "--"],
  ["First-attempt schema-valid calls (\\%)", t(llm?.firstAttemptValidPct)],
  ["Calls repaired by corrective retry (\\%)", t(llm?.repairedByCorrectiveRetryPct)],
  ["Calls hitting the 60 s request timeout (\\%)", t(llm ? pct(llm.callsWithTimeout, llm.calls) : NaN)],
  ["Eventual call success (\\%)", t(llm?.eventualSuccessPct)],
  ["Claims carrying a confidence label (\\%)", t(q2.confidenceLabelledPct)],
  ["\\quad verified / estimated / hypothesis (\\%)", `${t(q2.labelDistributionPct.verified)} / ${t(q2.labelDistributionPct.estimated)} / ${t(q2.labelDistributionPct.hypothesis)}`],
  ["Competitor URLs found in retrieved sources (\\%)", t(q2.competitorUrlsGroundedPct)],
  ["Web sources retrieved per run", t(q2.sourcesPerRunMean)],
  ["End-to-end latency, mean / median (s)", `${t(q2.latencyS.mean, 0)} / ${t(q2.latencyS.median, 0)}`],
  ["Parallel speed-up ($\\times$)", t(q2.parallelSpeedupMean, 2)],
];
const q3Rows = q3.perIdea
  .sort((a, b) => b.mean - a.mean)
  .map((r) => {
    const b = baseline?.perIdea[r.id];
    return `${esc(r.id)} & ${t(r.mean)} $\\pm$ ${t(r.sd)} & ${b ? `${t(b.mean)} $\\pm$ ${t(b.sd)}` : "--"} \\\\`;
  });
const tex = [
  "% Auto-generated by experiments/analyze.mjs -- paste over the matching tables in the paper.",
  "% ---- Table: Pipeline reliability and grounding (Q2) ----",
  ...q2Rows.map(([k, v]) => `${k} & ${v} \\\\`),
  "",
  "% ---- Table: Score consistency (Q3): idea & StartAnalyze mean +- SD & single-prompt baseline mean +- SD ----",
  ...q3Rows,
  "\\midrule",
  `Mean SD across ideas & ${t(q3.meanScoreSd)} & ${t(baseline?.meanSd)} \\\\`,
  `Mean range across ideas & ${t(q3.meanScoreRange)} & ${t(baseline?.meanRange)} \\\\`,
  `Ideas whose classification changed (\\%) & ${t(q3.labelChangedPct)} & -- \\\\`,
  "",
].join("\n");
writeFileSync(join(resDir, "tables.tex"), tex);

console.log(`\nSaved ${join(resDir, "summary.json")} and ${join(resDir, "tables.tex")}`);
