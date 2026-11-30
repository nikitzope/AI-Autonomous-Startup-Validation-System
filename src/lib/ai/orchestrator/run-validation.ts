import type {
  AgentExecutionState,
  AgentId,
  AgentStatus,
  CompetitorAnalysis,
  CustomerResearch,
  FinancialAnalysis,
  FinalReport,
  InvestmentCommittee,
  MarketAnalysis,
  ResearchSource,
  RiskAnalysis,
  StartupInput,
  TechnicalFeasibility,
  ValidationSession,
} from "@/types/validation";
import { callGroqStructured } from "@/lib/ai/groq";
import { searchTavily } from "@/lib/research/tavily";
import {
  CommitteeAgentOutputSchema,
  CompetitorAgentOutputSchema,
  CustomerAgentOutputSchema,
  FinalReportOutputSchema,
  FinancialAgentOutputSchema,
  MarketAgentOutputSchema,
  RiskAgentOutputSchema,
  TechnicalAgentOutputSchema,
} from "@/lib/ai/schemas/agent-schemas";
import {
  COMMITTEE_SYSTEM_PROMPT,
  COMPETITOR_SYSTEM_PROMPT,
  CUSTOMER_SYSTEM_PROMPT,
  FINANCIAL_SYSTEM_PROMPT,
  formatSourcesForPrompt,
  formatStartupContext,
  MARKET_SYSTEM_PROMPT,
  REPORT_SYSTEM_PROMPT,
  RISK_SYSTEM_PROMPT,
  TECHNICAL_SYSTEM_PROMPT,
} from "@/lib/ai/prompts/agent-prompts";
import { generateAllScenarios } from "@/lib/financial/calculations";
import { calculateValidationScore } from "@/lib/scoring/scoring-engine";
import { generateId } from "@/lib/utils";

export type OrchestratorEvent =
  | { type: "init"; session: ValidationSession }
  | { type: "agent_update"; agentId: AgentId; state: AgentExecutionState }
  | { type: "stage_change"; stage: number; label: string }
  | { type: "complete"; session: ValidationSession }
  | { type: "error"; message: string };

export interface OrchestratorOptions {
  input: StartupInput;
  modelOverride?: string;
  searchDepth?: "basic" | "advanced";
  signal?: AbortSignal;
  onEvent: (event: OrchestratorEvent) => void;
}

function createInitialAgentStates(): AgentExecutionState[] {
  return [
    { id: "research", name: "Tavily Web Researcher", role: "Live Web Evidence", stage: 1, status: "pending", logs: [] },
    { id: "market", name: "Market Research Agent", role: "TAM/SAM/SOM & Trends", stage: 2, status: "pending", logs: [] },
    { id: "competitor", name: "Competitor Analysis Agent", role: "Competitive Matrix", stage: 2, status: "pending", logs: [] },
    { id: "customer", name: "Customer Research Agent", role: "Personas & Pain Points", stage: 2, status: "pending", logs: [] },
    { id: "financial", name: "Financial Analysis Agent", role: "Unit Economics & Scenarios", stage: 3, status: "pending", logs: [] },
    { id: "technical", name: "Technical Feasibility Agent", role: "Stack & MVP Architecture", stage: 3, status: "pending", logs: [] },
    { id: "risk", name: "Risk Analysis Agent", role: "Risk Matrix & Mitigations", stage: 3, status: "pending", logs: [] },
    { id: "committee", name: "Investment Committee Agent", role: "Critical Deliberation", stage: 4, status: "pending", logs: [] },
    { id: "report", name: "Final Report Generator", role: "SWOT, Plan & Experiments", stage: 5, status: "pending", logs: [] },
  ];
}

export async function runValidationOrchestrator(
  options: OrchestratorOptions
): Promise<ValidationSession> {
  const { input, modelOverride, searchDepth = "basic", signal, onEvent } = options;
  const now = new Date().toISOString();

  const session: ValidationSession = {
    id: generateId("val"),
    schemaVersion: 1,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
    status: "running",
    input,
    agentStates: createInitialAgentStates(),
    failedAgents: [],
    sources: [],
  };

  onEvent({ type: "init", session });

  const updateAgent = (
    agentId: AgentId,
    status: AgentStatus,
    logMessage?: string,
    level: "info" | "warn" | "error" | "success" = "info",
    errorMsg?: string
  ) => {
    const idx = session.agentStates.findIndex((a) => a.id === agentId);
    if (idx < 0) return;
    const current = session.agentStates[idx];
    const ts = new Date().toISOString();

    const nextState: AgentExecutionState = {
      ...current,
      status,
      startedAt: status === "running" && !current.startedAt ? ts : current.startedAt,
      completedAt: status === "completed" || status === "failed" ? ts : current.completedAt,
      durationMs:
        (status === "completed" || status === "failed") && current.startedAt
          ? Date.now() - new Date(current.startedAt).getTime()
          : current.durationMs,
      error: errorMsg ?? current.error,
      logs: logMessage
        ? [...current.logs, { timestamp: ts, level, message: logMessage }]
        : current.logs,
    };

    session.agentStates[idx] = nextState;
    if (status === "failed" && !session.failedAgents.includes(agentId)) {
      session.failedAgents.push(agentId);
    }
    onEvent({ type: "agent_update", agentId, state: nextState });
  };

  const checkAborted = () => {
    if (signal?.aborted) {
      throw new Error("Validation cancelled by user.");
    }
  };

  // =========================================================================
  // STAGE 1: TAVILY WEB RESEARCH
  // =========================================================================
  onEvent({ type: "stage_change", stage: 1, label: "Conducting Real-Time Web Research" });
  updateAgent("research", "running", "Querying Tavily for market, competitor, and regulatory evidence...");

  const location = [input.city, input.country].filter(Boolean).join(" ") || "Global";
  const queries = [
    {
      query: `${input.startupIdea} ${input.industry} market size trends ${location}`.trim(),
      category: "market" as const,
    },
    {
      query: `${input.startupIdea} competitors pricing alternatives ${location}`.trim(),
      category: "competitor" as const,
    },
    {
      query: `${input.targetAudience || input.startupIdea} customer pain points adoption ${location}`.trim(),
      category: "customer" as const,
    },
  ];

  const researchResults = await Promise.all(
    queries.map((q) =>
      searchTavily({
        query: q.query,
        category: q.category,
        maxResults: 4,
        searchDepth,
        signal,
      })
    )
  );

  const allSources: ResearchSource[] = [];
  const seenUrls = new Set<string>();
  const researchErrors: string[] = [];

  for (const res of researchResults) {
    if (res.error) researchErrors.push(res.error);
    for (const s of res.sources) {
      if (!seenUrls.has(s.url)) {
        seenUrls.add(s.url);
        allSources.push(s);
      }
    }
  }

  session.sources = allSources;

  if (allSources.length === 0 && researchErrors.length > 0) {
    updateAgent(
      "research",
      "failed",
      `Tavily search unavailable (${researchErrors[0]}). Agents will label unverified estimates explicitly.`,
      "warn",
      researchErrors[0]
    );
  } else {
    updateAgent(
      "research",
      "completed",
      `Retrieved ${allSources.length} unique web sources across market, competitor, and customer queries.`,
      "success"
    );
  }

  checkAborted();

  const startupContext = formatStartupContext(input);
  const marketSources = allSources.filter((s) => s.queryCategory === "market");
  const competitorSources = allSources.filter((s) => s.queryCategory === "competitor");
  const customerSources = allSources.filter((s) => s.queryCategory === "customer");

  // =========================================================================
  // STAGE 2: PARALLEL RESEARCH SYNTHESIS AGENTS (Market, Competitor, Customer)
  // =========================================================================
  onEvent({ type: "stage_change", stage: 2, label: "Running Market, Competitor & Customer Agents" });

  const runMarketAgent = async (): Promise<MarketAnalysis | undefined> => {
    updateAgent("market", "running", "Analyzing TAM/SAM/SOM, trends, and demand signals...");
    try {
      const result = await callGroqStructured({
        systemPrompt: MARKET_SYSTEM_PROMPT,
        userPrompt: `Startup Profile:\n${startupContext}\n\nWeb Research Excerpts:\n${formatSourcesForPrompt(
          marketSources.length > 0 ? marketSources : allSources
        )}`,
        schema: MarketAgentOutputSchema,
        modelOverride,
        signal,
      });
      const full: MarketAnalysis = {
        ...result,
        sources: marketSources.length > 0 ? marketSources : allSources.slice(0, 4),
      };
      updateAgent("market", "completed", `Estimated TAM ${full.tam.displayValue} (${full.confidenceLevel} confidence).`, "success");
      return full;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Market agent failed";
      updateAgent("market", "failed", msg, "error", msg);
      return undefined;
    }
  };

  const runCompetitorAgent = async (): Promise<CompetitorAnalysis | undefined> => {
    updateAgent("competitor", "running", "Mapping direct, indirect, and substitute competitors...");
    try {
      const result = await callGroqStructured({
        systemPrompt: COMPETITOR_SYSTEM_PROMPT,
        userPrompt: `Startup Profile:\n${startupContext}\n\nCompetitor Research Excerpts:\n${formatSourcesForPrompt(
          competitorSources.length > 0 ? competitorSources : allSources
        )}`,
        schema: CompetitorAgentOutputSchema,
        modelOverride,
        signal,
      });
      const full: CompetitorAnalysis = {
        ...result,
        sources: competitorSources.length > 0 ? competitorSources : allSources.slice(0, 4),
      };
      updateAgent("competitor", "completed", `Evaluated ${full.competitors.length} competitors and positioning gaps.`, "success");
      return full;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Competitor agent failed";
      updateAgent("competitor", "failed", msg, "error", msg);
      return undefined;
    }
  };

  const runCustomerAgent = async (): Promise<CustomerResearch | undefined> => {
    updateAgent("customer", "running", "Building customer personas and willingness-to-pay hypotheses...");
    try {
      const result = await callGroqStructured({
        systemPrompt: CUSTOMER_SYSTEM_PROMPT,
        userPrompt: `Startup Profile:\n${startupContext}\n\nCustomer Research Excerpts:\n${formatSourcesForPrompt(
          customerSources.length > 0 ? customerSources : allSources
        )}`,
        schema: CustomerAgentOutputSchema,
        modelOverride,
        signal,
      });
      const full: CustomerResearch = {
        ...result,
        sources: customerSources.length > 0 ? customerSources : allSources.slice(0, 4),
      };
      updateAgent("customer", "completed", `Generated ${full.personas.length} personas and ${full.interviewQuestions.length} interview questions.`, "success");
      return full;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Customer agent failed";
      updateAgent("customer", "failed", msg, "error", msg);
      return undefined;
    }
  };

  const [market, competitors, customer] = await Promise.all([
    runMarketAgent(),
    runCompetitorAgent(),
    runCustomerAgent(),
  ]);

  session.market = market;
  session.competitors = competitors;
  session.customer = customer;

  checkAborted();

  // =========================================================================
  // STAGE 3: PARALLEL FEASIBILITY & RISK AGENTS (Financial, Technical, Risk)
  // =========================================================================
  onEvent({ type: "stage_change", stage: 3, label: "Running Financial, Technical & Risk Agents" });

  const stage2Digest = JSON.stringify(
    {
      marketSummary: market?.overview ?? "Unavailable",
      som: market?.som.displayValue ?? "Unavailable",
      competitorsCount: competitors?.competitors.length ?? 0,
      differentiation: competitors?.differentiationOpportunities ?? [],
      customerWtp: customer?.willingnessToPaySummary ?? "Unavailable",
    },
    null,
    2
  );

  const runFinancialAgent = async (): Promise<FinancialAnalysis | undefined> => {
    updateAgent("financial", "running", "Formulating unit economics assumptions & running deterministic projections...");
    try {
      const result = await callGroqStructured({
        systemPrompt: FINANCIAL_SYSTEM_PROMPT,
        userPrompt: `Startup Profile:\n${startupContext}\n\nPrior Findings:\n${stage2Digest}`,
        schema: FinancialAgentOutputSchema,
        modelOverride,
        signal,
      });
      const scenarios = generateAllScenarios(result.baseAssumptions);
      const full: FinancialAnalysis = {
        ...result,
        scenarios,
      };
      updateAgent(
        "financial",
        "completed",
        `Base break-even: ${scenarios.base.breakEvenMonth ? `Month ${scenarios.base.breakEvenMonth}` : ">24 months"}.`,
        "success"
      );
      return full;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Financial agent failed";
      updateAgent("financial", "failed", msg, "error", msg);
      return undefined;
    }
  };

  const runTechnicalAgent = async (): Promise<TechnicalFeasibility | undefined> => {
    updateAgent("technical", "running", "Evaluating MVP stack, architecture, and build effort...");
    try {
      const result = await callGroqStructured({
        systemPrompt: TECHNICAL_SYSTEM_PROMPT,
        userPrompt: `Startup Profile:\n${startupContext}\n\nPrior Findings:\n${stage2Digest}`,
        schema: TechnicalAgentOutputSchema,
        modelOverride,
        signal,
      });
      updateAgent(
        "technical",
        "completed",
        `Complexity ${result.complexityScore}/10 — estimated ${result.estimatedMvpWeeks} weeks to MVP.`,
        "success"
      );
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Technical agent failed";
      updateAgent("technical", "failed", msg, "error", msg);
      return undefined;
    }
  };

  const runRiskAgent = async (): Promise<RiskAnalysis | undefined> => {
    updateAgent("risk", "running", "Scoring startup risks across 7 risk categories...");
    try {
      const result = await callGroqStructured({
        systemPrompt: RISK_SYSTEM_PROMPT,
        userPrompt: `Startup Profile:\n${startupContext}\n\nPrior Findings:\n${stage2Digest}`,
        schema: RiskAgentOutputSchema,
        modelOverride,
        signal,
      });

      const risks = result.risks.map((r) => {
        const severityScore = r.probability * r.impact;
        const severityLevel: "Critical" | "High" | "Medium" | "Low" =
          severityScore >= 16
            ? "Critical"
            : severityScore >= 10
              ? "High"
              : severityScore >= 5
                ? "Medium"
                : "Low";
        return {
          ...r,
          severityScore,
          severityLevel,
        };
      });

      const criticalRisksCount = risks.filter((r) => r.severityLevel === "Critical").length;
      const avgSeverity =
        risks.reduce((s, r) => s + r.severityScore, 0) / Math.max(1, risks.length);
      const overallRiskIndex = Math.round((avgSeverity / 25) * 100);

      const full: RiskAnalysis = {
        overview: result.overview,
        disclaimer:
          "Risk assessment is for analytical decision support only and does not constitute legal or regulatory advice.",
        risks,
        criticalRisksCount,
        overallRiskIndex,
        dimensionScoreInput: result.dimensionScoreInput,
      };
      updateAgent(
        "risk",
        "completed",
        `Identified ${risks.length} risks (${criticalRisksCount} critical).`,
        "success"
      );
      return full;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Risk agent failed";
      updateAgent("risk", "failed", msg, "error", msg);
      return undefined;
    }
  };

  const [financial, technical, risk] = await Promise.all([
    runFinancialAgent(),
    runTechnicalAgent(),
    runRiskAgent(),
  ]);

  session.financial = financial;
  session.technical = technical;
  session.risk = risk;

  checkAborted();

  // =========================================================================
  // STAGE 4: INVESTMENT COMMITTEE DELIBERATION + DETERMINISTIC SCORE
  // =========================================================================
  onEvent({ type: "stage_change", stage: 4, label: "Investment Committee Deliberation & Scoring" });

  // Deterministic score first so committee and report can reference it
  const score = calculateValidationScore({
    market,
    competitors,
    customer,
    financial,
    technical,
    risk,
  });
  session.score = score;

  const fullFindingsDigest = JSON.stringify(
    {
      deterministicScore: score.overallScore,
      classification: score.classification,
      market: market ? { tam: market.tam.displayValue, sam: market.sam.displayValue, som: market.som.displayValue, barriers: market.marketBarriers } : "Unavailable",
      competitors: competitors ? { count: competitors.competitors.length, moat: competitors.competitiveMoatAssessment } : "Unavailable",
      customer: customer ? { wtp: customer.willingnessToPaySummary, barriers: customer.adoptionBarriers } : "Unavailable",
      financial: financial ? { unitEconomics: financial.unitEconomicsSummary, breakEvenMonth: financial.scenarios.base.breakEvenMonth, year1Rev: financial.scenarios.base.annualRevenueYear1 } : "Unavailable",
      technical: technical ? { complexity: technical.complexityScore, mvpWeeks: technical.estimatedMvpWeeks, risks: technical.technicalRisks } : "Unavailable",
      risk: risk ? { criticalCount: risk.criticalRisksCount, riskIndex: risk.overallRiskIndex } : "Unavailable",
    },
    null,
    2
  );

  updateAgent("committee", "running", "Challenging assumptions and evaluating evidence consistency...");
  let committee: InvestmentCommittee | undefined;
  try {
    committee = await callGroqStructured({
      systemPrompt: COMMITTEE_SYSTEM_PROMPT,
      userPrompt: `Startup Profile:\n${startupContext}\n\nCombined Agent Findings:\n${fullFindingsDigest}`,
      schema: CommitteeAgentOutputSchema,
      modelOverride,
      signal,
    });
    updateAgent("committee", "completed", `Committee Verdict: ${committee.verdict}`, "success");
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Investment Committee failed";
    updateAgent("committee", "failed", msg, "error", msg);
  }
  session.committee = committee;

  checkAborted();

  // =========================================================================
  // STAGE 5: FINAL REPORT GENERATOR
  // =========================================================================
  onEvent({ type: "stage_change", stage: 5, label: "Synthesizing Final Validation Report" });
  updateAgent("report", "running", "Compiling SWOT, 30-day action plan, 90-day roadmap, and experiments...");

  let report: FinalReport | undefined;
  try {
    const rawReport = await callGroqStructured({
      systemPrompt: REPORT_SYSTEM_PROMPT,
      userPrompt: `Startup Profile:\n${startupContext}\n\nFindings & Score:\n${fullFindingsDigest}\n\nCommittee Verdict:\n${JSON.stringify(
        committee ?? { verdict: "Unavailable" }
      )}`,
      schema: FinalReportOutputSchema,
      modelOverride,
      signal,
    });
    report = {
      ...rawReport,
      experiments: rawReport.experiments.map((e) => ({ ...e, status: "Suggested" as const })),
    };
    updateAgent("report", "completed", "Final validation report compiled successfully.", "success");
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Final report generator failed";
    updateAgent("report", "failed", msg, "error", msg);
  }
  session.report = report;

  session.updatedAt = new Date().toISOString();
  const coreAgentsFailed = session.failedAgents.filter((id) => id !== "research").length;
  session.status =
    coreAgentsFailed === 0
      ? "completed"
      : coreAgentsFailed < 8
        ? "partial"
        : "failed";

  onEvent({ type: "complete", session });
  return session;
}
