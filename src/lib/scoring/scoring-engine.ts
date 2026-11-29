import type {
  CompetitorAnalysis,
  CustomerResearch,
  FinancialAnalysis,
  MarketAnalysis,
  RiskAnalysis,
  ScoreClassification,
  TechnicalFeasibility,
  ValidationScore,
  ValidationScoreDimension,
} from "@/types/validation";

const WEIGHTS = {
  market: 0.25,
  competitive: 0.2,
  customer: 0.2,
  financial: 0.15,
  technical: 0.1,
  risk: 0.1,
} as const;

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function classifyScore(score: number): ScoreClassification {
  if (score >= 80) return "Strong Potential";
  if (score >= 65) return "Promising";
  if (score >= 50) return "Needs Further Validation";
  return "High Risk";
}

export interface ScoringInputs {
  market?: MarketAnalysis;
  competitors?: CompetitorAnalysis;
  customer?: CustomerResearch;
  financial?: FinancialAnalysis;
  technical?: TechnicalFeasibility;
  risk?: RiskAnalysis;
}

/**
 * Deterministic Startup Validation Scoring Engine (0-100).
 * Combines structured agent dimension inputs using fixed weights.
 */
export function calculateValidationScore(inputs: ScoringInputs): ValidationScore {
  const dimensions: ValidationScoreDimension[] = [];

  // 1. Market Opportunity (25%)
  const marketRaw = inputs.market
    ? (inputs.market.dimensionScoreInput.marketSizeScore * 0.35 +
        inputs.market.dimensionScoreInput.growthMomentumScore * 0.35 +
        inputs.market.dimensionScoreInput.demandUrgencyScore * 0.3)
    : 50;
  const marketScore = clampScore(marketRaw);
  dimensions.push({
    key: "market",
    label: "Market Opportunity",
    weightPercent: 25,
    score: marketScore,
    weightedContribution: Number((marketScore * WEIGHTS.market).toFixed(2)),
    explanation: inputs.market
      ? `Market size (${inputs.market.dimensionScoreInput.marketSizeScore}), growth momentum (${inputs.market.dimensionScoreInput.growthMomentumScore}), and demand urgency (${inputs.market.dimensionScoreInput.demandUrgencyScore}).`
      : "Market analysis unavailable; defaulted to neutral baseline (50).",
  });

  // 2. Competitive Advantage (20%)
  const compRaw = inputs.competitors
    ? (inputs.competitors.dimensionScoreInput.differentiationScore * 0.4 +
        inputs.competitors.dimensionScoreInput.barrierToEntryScore * 0.3 +
        inputs.competitors.dimensionScoreInput.competitiveIntensityScore * 0.3)
    : 50;
  const compScore = clampScore(compRaw);
  dimensions.push({
    key: "competitive",
    label: "Competitive Advantage",
    weightPercent: 20,
    score: compScore,
    weightedContribution: Number((compScore * WEIGHTS.competitive).toFixed(2)),
    explanation: inputs.competitors
      ? `Differentiation (${inputs.competitors.dimensionScoreInput.differentiationScore}), barriers to entry (${inputs.competitors.dimensionScoreInput.barrierToEntryScore}), and competitive headroom (${inputs.competitors.dimensionScoreInput.competitiveIntensityScore}).`
      : "Competitor analysis unavailable; defaulted to neutral baseline (50).",
  });

  // 3. Customer Demand (20%)
  const custRaw = inputs.customer
    ? (inputs.customer.dimensionScoreInput.painSeverityScore * 0.4 +
        inputs.customer.dimensionScoreInput.willingnessToPayScore * 0.35 +
        inputs.customer.dimensionScoreInput.acquisitionEaseScore * 0.25)
    : 50;
  const custScore = clampScore(custRaw);
  dimensions.push({
    key: "customer",
    label: "Customer Demand",
    weightPercent: 20,
    score: custScore,
    weightedContribution: Number((custScore * WEIGHTS.customer).toFixed(2)),
    explanation: inputs.customer
      ? `Pain severity (${inputs.customer.dimensionScoreInput.painSeverityScore}), willingness to pay (${inputs.customer.dimensionScoreInput.willingnessToPayScore}), and acquisition ease (${inputs.customer.dimensionScoreInput.acquisitionEaseScore}).`
      : "Customer research unavailable; defaulted to neutral baseline (50).",
  });

  // 4. Financial Feasibility (15%)
  let finRaw = 50;
  if (inputs.financial) {
    const base = inputs.financial.scenarios.base;
    const breakEvenBonus =
      base.breakEvenMonth !== null && base.breakEvenMonth <= 12
        ? 10
        : base.breakEvenMonth !== null && base.breakEvenMonth <= 18
          ? 4
          : -6;
    finRaw =
      inputs.financial.dimensionScoreInput.unitEconomicsScore * 0.4 +
      inputs.financial.dimensionScoreInput.capitalEfficiencyScore * 0.3 +
      inputs.financial.dimensionScoreInput.marginPotentialScore * 0.3 +
      breakEvenBonus;
  }
  const finScore = clampScore(finRaw);
  dimensions.push({
    key: "financial",
    label: "Financial Feasibility",
    weightPercent: 15,
    score: finScore,
    weightedContribution: Number((finScore * WEIGHTS.financial).toFixed(2)),
    explanation: inputs.financial
      ? `Unit economics, capital efficiency, margin potential, and base break-even (${inputs.financial.scenarios.base.breakEvenMonth ? `Month ${inputs.financial.scenarios.base.breakEvenMonth}` : ">24 months"}).`
      : "Financial analysis unavailable; defaulted to neutral baseline (50).",
  });

  // 5. Technical Feasibility (10%)
  const techRaw = inputs.technical
    ? (inputs.technical.dimensionScoreInput.mvpBuildabilityScore * 0.45 +
        inputs.technical.dimensionScoreInput.scalabilityScore * 0.3 +
        inputs.technical.dimensionScoreInput.dependencyRiskScore * 0.25)
    : 50;
  const techScore = clampScore(techRaw);
  dimensions.push({
    key: "technical",
    label: "Technical Feasibility",
    weightPercent: 10,
    score: techScore,
    weightedContribution: Number((techScore * WEIGHTS.technical).toFixed(2)),
    explanation: inputs.technical
      ? `MVP buildability (${inputs.technical.dimensionScoreInput.mvpBuildabilityScore}), scalability (${inputs.technical.dimensionScoreInput.scalabilityScore}), and dependency resilience (${inputs.technical.dimensionScoreInput.dependencyRiskScore}).`
      : "Technical feasibility unavailable; defaulted to neutral baseline (50).",
  });

  // 6. Risk Profile (10%) - Higher score = lower risk & better mitigation
  let riskRaw = 50;
  if (inputs.risk) {
    const avgSeverity =
      inputs.risk.risks.length > 0
        ? inputs.risk.risks.reduce((s, r) => s + r.severityScore, 0) /
          inputs.risk.risks.length
        : 12;
    // severityScore is 1-25; convert to safety 0-100
    const computedSafety = Math.max(10, Math.min(95, 100 - (avgSeverity / 25) * 80));
    riskRaw =
      inputs.risk.dimensionScoreInput.overallSafetyScore * 0.5 +
      computedSafety * 0.5;
  }
  const riskScore = clampScore(riskRaw);
  dimensions.push({
    key: "risk",
    label: "Risk Profile",
    weightPercent: 10,
    score: riskScore,
    weightedContribution: Number((riskScore * WEIGHTS.risk).toFixed(2)),
    explanation: inputs.risk
      ? `Higher score indicates lower overall risk (${inputs.risk.criticalRisksCount} critical risk${inputs.risk.criticalRisksCount === 1 ? "" : "s"} identified).`
      : "Risk analysis unavailable; defaulted to neutral baseline (50).",
  });

  const overallScore = clampScore(
    dimensions.reduce((sum, d) => sum + d.weightedContribution, 0)
  );

  const availableAgents = [
    inputs.market,
    inputs.competitors,
    inputs.customer,
    inputs.financial,
    inputs.technical,
    inputs.risk,
  ].filter(Boolean).length;

  const totalSources =
    (inputs.market?.sources.length ?? 0) +
    (inputs.competitors?.sources.length ?? 0) +
    (inputs.customer?.sources.length ?? 0);

  const confidence: "High" | "Medium" | "Low" =
    availableAgents >= 6 && totalSources >= 6
      ? "High"
      : availableAgents >= 4
        ? "Medium"
        : "Low";

  return {
    overallScore,
    classification: classifyScore(overallScore),
    confidence,
    methodologyNote:
      "Weighted deterministic formula: Market Opportunity (25%) + Competitive Advantage (20%) + Customer Demand (20%) + Financial Feasibility (15%) + Technical Feasibility (10%) + Risk Profile (10%).",
    disclaimer:
      "This score is an analytical decision-support metric based on available research and structured assumptions—not an objectively verified probability of startup success.",
    dimensions,
  };
}
