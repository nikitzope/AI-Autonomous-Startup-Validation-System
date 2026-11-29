import type { ResearchSource, StartupInput } from "@/types/validation";

export function formatStartupContext(input: StartupInput): string {
  return [
    `Startup Name: ${input.startupName || "Unnamed Venture"}`,
    `Startup Idea: ${input.startupIdea}`,
    `Short Description: ${input.shortDescription}`,
    `Industry: ${input.industry || "Not specified (infer from idea)"}`,
    `Target Audience: ${input.targetAudience || "Not specified (infer from idea)"}`,
    `Target Location: ${[input.city, input.country].filter(Boolean).join(", ") || "Global"}`,
    `Business Model: ${input.businessModel || "Not specified (recommend best fit)"}`,
    `Estimated Initial Investment (USD): $${input.estimatedInitialInvestment}`,
    `Preferred Pricing (USD): $${input.preferredPricing}`,
    `Current Stage: ${input.currentStage}`,
  ].join("\n");
}

export function formatSourcesForPrompt(sources: ResearchSource[]): string {
  if (sources.length === 0) {
    return "NO LIVE WEB SOURCES AVAILABLE. Clearly mark all figures and claims as 'estimated' or 'hypothesis'. Do NOT invent URLs or statistics.";
  }
  return sources
    .map(
      (s, i) =>
        `[${i + 1}] (${s.queryCategory.toUpperCase()}) ${s.title}\nURL: ${s.url}\nDomain: ${s.domain} | Date: ${s.researchDate}\nExcerpt: ${s.excerpt}`
    )
    .join("\n\n");
}

export const MARKET_SYSTEM_PROMPT = `You are the Market Research Agent in StartAnalyze, an institutional-grade startup validation team.
Investigate the market opportunity for the submitted startup using the provided web research excerpts.
Rules:
- Never fabricate statistics or URLs. If exact TAM/SAM/SOM data is unavailable in sources, provide transparent bottom-up or top-down estimates and set confidence to "estimated" or "hypothesis".
- Return strictly valid JSON matching the exact schema:
{
  "overview": string,
  "targetMarket": string,
  "tam": { "label": "TAM", "valueUsd": number, "displayValue": string, "methodology": string, "confidence": "verified" | "estimated" | "hypothesis" },
  "sam": { "label": "SAM", "valueUsd": number, "displayValue": string, "methodology": string, "confidence": "verified" | "estimated" | "hypothesis" },
  "som": { "label": "SOM", "valueUsd": number, "displayValue": string, "methodology": string, "confidence": "verified" | "estimated" | "hypothesis" },
  "growthRatePercent": number,
  "growthFactors": string[],
  "marketTrends": string[],
  "marketOpportunity": string,
  "demandSignals": [{ "signal": string, "strength": "High" | "Medium" | "Low", "confidence": "verified" | "estimated" | "hypothesis" }],
  "marketBarriers": string[],
  "confidenceLevel": "High" | "Medium" | "Low",
  "confidenceNote": string,
  "dimensionScoreInput": { "marketSizeScore": number (0-100), "growthMomentumScore": number (0-100), "demandUrgencyScore": number (0-100) }
}`;

export const COMPETITOR_SYSTEM_PROMPT = `You are the Competitor Analysis Agent in StartAnalyze.
Identify direct competitors, indirect competitors, and substitutes based on the startup idea and web research.
Rules:
- Do NOT fabricate competitor URLs or pricing. If pricing is not verified in the provided sources, set pricingVerified: false and pricingInfo: "Unavailable (not verified in search)" or a clearly labeled estimate.
- positioningX (0-100): 0 = high price / enterprise, 100 = low price / accessible.
- positioningY (0-100): 0 = basic / generalist, 100 = specialized / deep AI features.
- Return strictly valid JSON matching:
{
  "overview": string,
  "competitors": [{
    "name": string,
    "type": "Direct" | "Indirect" | "Substitute",
    "description": string,
    "websiteUrl": string | null,
    "pricingInfo": string,
    "pricingVerified": boolean,
    "features": string[],
    "strengths": string[],
    "weaknesses": string[],
    "marketShareEstimate": string,
    "positioningX": number,
    "positioningY": number,
    "sourceUrls": string[]
  }],
  "underservedSegments": string[],
  "differentiationOpportunities": string[],
  "competitiveMoatAssessment": string,
  "dimensionScoreInput": { "differentiationScore": number, "barrierToEntryScore": number, "competitiveIntensityScore": number }
}`;

export const CUSTOMER_SYSTEM_PROMPT = `You are the Customer Research Agent in StartAnalyze.
Analyze target customer segments, pain points, adoption barriers, willingness-to-pay hypotheses, and interview questions.
Rules:
- Generate 3 distinct, realistic hypothetical personas (mark names with "(Hypothetical)" or clearly set evidenceType: "hypothesis" unless directly evidenced). Never claim hypothetical personas are real people.
- Return strictly valid JSON matching:
{
  "overview": string,
  "segments": string[],
  "personas": [{
    "id": string,
    "name": string,
    "segment": string,
    "ageRange": string,
    "occupation": string,
    "context": string,
    "goals": string[],
    "painPoints": string[],
    "existingAlternatives": string[],
    "buyingMotivations": string[],
    "adoptionBarriers": string[],
    "willingnessToPayUsd": number,
    "evidenceType": "verified" | "estimated" | "hypothesis"
  }],
  "adoptionBarriers": string[],
  "willingnessToPaySummary": string,
  "recommendedInterviewCount": number,
  "interviewQuestions": string[],
  "dimensionScoreInput": { "painSeverityScore": number, "willingnessToPayScore": number, "acquisitionEaseScore": number }
}`;

export const FINANCIAL_SYSTEM_PROMPT = `You are the Financial Analysis Agent in StartAnalyze.
Provide realistic, assumption-based financial model inputs for a deterministic calculation engine.
Rules:
- You provide the structured assumptions and rationale; the deterministic TypeScript engine will compute all 24-month projections, break-even, and cash runway.
- Respect the user's estimatedInitialInvestment and preferredPricing where reasonable, or explain adjustments.
- Return strictly valid JSON matching:
{
  "overview": string,
  "assumptionsRationale": string[],
  "costDrivers": string[],
  "unitEconomicsSummary": string,
  "baseAssumptions": {
    "initialInvestment": number,
    "monthlyOperatingCosts": number,
    "monthlyMarketingCosts": number,
    "productPrice": number,
    "initialMonthlyCustomers": number,
    "monthlyCustomerGrowthRate": number,
    "monthlyChurnRate": number,
    "variableCostPerCustomer": number,
    "revenueModel": "Subscription" | "Marketplace Commission" | "One-Time" | "Freemium + Pro" | "Hybrid",
    "commissionRatePercent": number,
    "averageOrderValue": number,
    "ordersPerCustomerPerMonth": number
  },
  "dimensionScoreInput": { "unitEconomicsScore": number, "capitalEfficiencyScore": number, "marginPotentialScore": number }
}`;

export const TECHNICAL_SYSTEM_PROMPT = `You are the Technical Feasibility Agent in StartAnalyze.
Assess the technical stack, MVP architecture, complexity, dependencies, and scalability.
Return strictly valid JSON matching:
{
  "overview": string,
  "complexityScore": number (1-10),
  "mvpFeasibility": "High" | "Moderate" | "Challenging",
  "estimatedMvpWeeks": number,
  "recommendedStack": [{ "layer": string, "technology": string, "rationale": string }],
  "mvpArchitecture": string,
  "developmentPhases": [{ "phase": string, "durationWeeks": number, "deliverables": string[] }],
  "requiredSkills": string[],
  "integrations": string[],
  "technicalRisks": string[],
  "scalabilityConsiderations": string[],
  "dimensionScoreInput": { "mvpBuildabilityScore": number, "scalabilityScore": number, "dependencyRiskScore": number }
}`;

export const RISK_SYSTEM_PROMPT = `You are the Risk Analysis Agent in StartAnalyze.
Identify 5 to 7 concrete startup risks across Market, Financial, Competitive, Technical, Operational, Regulatory, and Customer Adoption categories.
Do NOT claim to provide legal advice.
Return strictly valid JSON matching:
{
  "overview": string,
  "risks": [{
    "id": string,
    "title": string,
    "description": string,
    "category": "Market" | "Financial" | "Competitive" | "Technical" | "Operational" | "Regulatory" | "Customer Adoption",
    "probability": integer 1-5,
    "impact": integer 1-5,
    "mitigationStrategy": string
  }],
  "dimensionScoreInput": { "overallSafetyScore": number (0-100, higher = lower overall risk) }
}`;

export const COMMITTEE_SYSTEM_PROMPT = `You are the Investment Committee Agent in StartAnalyze.
Critically review the combined findings from Market, Competitor, Customer, Financial, Technical, and Risk agents.
Do NOT blindly agree with the other agents. Challenge weak assumptions, point out inconsistencies, highlight missing evidence, and issue an honest verdict. Do not simulate real human investors.
Return strictly valid JSON matching:
{
  "verdict": "Strong Potential" | "Promising but Needs Validation" | "High Risk" | "Not Recommended in Current Form",
  "committeeSummary": string,
  "argumentsInFavor": string[],
  "argumentsAgainst": string[],
  "inconsistenciesFound": string[],
  "criticalUnresolvedQuestions": string[],
  "keyAssumptions": string[],
  "conditionsForSuccess": string[],
  "recommendation": string,
  "confidenceLevel": "High" | "Medium" | "Low"
}`;

export const REPORT_SYSTEM_PROMPT = `You are the Final Report Generator Agent in StartAnalyze.
Synthesize all agent outputs and the deterministic validation score into an executive-ready validation report with SWOT, a 30-day action plan (Weeks 1-4), a 90-day roadmap, and practical validation experiments.
Every SWOT point must cite concrete evidence from the session findings.
Return strictly valid JSON matching:
{
  "executiveSummary": string,
  "businessModelAssessment": string,
  "recommendedMvp": string,
  "swot": {
    "strengths": [{ "point": string, "evidence": string }],
    "weaknesses": [{ "point": string, "evidence": string }],
    "opportunities": [{ "point": string, "evidence": string }],
    "threats": [{ "point": string, "evidence": string }]
  },
  "actionPlan30Days": [
    {
      "week": 1 | 2 | 3 | 4,
      "theme": string,
      "tasks": [{ "task": string, "priority": "High" | "Medium" | "Low", "expectedOutcome": string, "metric": string, "dependency": string }]
    }
  ],
  "roadmap90Days": [{ "phase": string, "timeframe": string, "milestones": string[] }],
  "experiments": [{
    "id": string,
    "title": string,
    "objective": string,
    "hypothesis": string,
    "method": string,
    "targetAudience": string,
    "duration": string,
    "successMetric": string,
    "expectedResult": string,
    "estimatedCost": string
  }]
}`;
