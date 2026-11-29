import { z } from "zod";

export const StartupInputSchema = z.object({
  startupName: z.string().max(120).default(""),
  startupIdea: z.string().min(5, "Startup idea must be at least 5 characters").max(400),
  shortDescription: z.string().min(15, "Short description must be at least 15 characters").max(2000),
  industry: z.string().max(120).default(""),
  targetAudience: z.string().max(300).default(""),
  country: z.string().max(100).default("India"),
  city: z.string().max(100).default(""),
  businessModel: z.string().max(200).default(""),
  estimatedInitialInvestment: z.coerce.number().min(0).max(100_000_000).default(15000),
  preferredPricing: z.coerce.number().min(0).max(1_000_000).default(19),
  currentStage: z.enum(["Idea", "Research", "Prototype", "MVP", "Early traction"]).default("Idea"),
});

export const MarketSizingItemSchema = z.object({
  label: z.enum(["TAM", "SAM", "SOM"]),
  valueUsd: z.number().nonnegative(),
  displayValue: z.string(),
  methodology: z.string(),
  confidence: z.enum(["verified", "estimated", "hypothesis"]),
});

export const MarketAgentOutputSchema = z.object({
  overview: z.string(),
  targetMarket: z.string(),
  tam: MarketSizingItemSchema,
  sam: MarketSizingItemSchema,
  som: MarketSizingItemSchema,
  growthRatePercent: z.number().min(-50).max(200),
  growthFactors: z.array(z.string()).min(2),
  marketTrends: z.array(z.string()).min(2),
  marketOpportunity: z.string(),
  demandSignals: z.array(
    z.object({
      signal: z.string(),
      strength: z.enum(["High", "Medium", "Low"]),
      confidence: z.enum(["verified", "estimated", "hypothesis"]),
    })
  ),
  marketBarriers: z.array(z.string()),
  confidenceLevel: z.enum(["High", "Medium", "Low"]),
  confidenceNote: z.string(),
  dimensionScoreInput: z.object({
    marketSizeScore: z.number().min(0).max(100),
    growthMomentumScore: z.number().min(0).max(100),
    demandUrgencyScore: z.number().min(0).max(100),
  }),
});

export const CompetitorAgentOutputSchema = z.object({
  overview: z.string(),
  competitors: z.array(
    z.object({
      name: z.string(),
      type: z.enum(["Direct", "Indirect", "Substitute"]),
      description: z.string(),
      websiteUrl: z.string().nullable().default(null),
      pricingInfo: z.string(),
      pricingVerified: z.boolean().default(false),
      features: z.array(z.string()),
      strengths: z.array(z.string()),
      weaknesses: z.array(z.string()),
      marketShareEstimate: z.string(),
      positioningX: z.number().min(0).max(100),
      positioningY: z.number().min(0).max(100),
      sourceUrls: z.array(z.string()).default([]),
    })
  ),
  underservedSegments: z.array(z.string()),
  differentiationOpportunities: z.array(z.string()),
  competitiveMoatAssessment: z.string(),
  dimensionScoreInput: z.object({
    differentiationScore: z.number().min(0).max(100),
    barrierToEntryScore: z.number().min(0).max(100),
    competitiveIntensityScore: z.number().min(0).max(100),
  }),
});

export const CustomerAgentOutputSchema = z.object({
  overview: z.string(),
  segments: z.array(z.string()).min(2),
  personas: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        segment: z.string(),
        ageRange: z.string(),
        occupation: z.string(),
        context: z.string(),
        goals: z.array(z.string()),
        painPoints: z.array(z.string()),
        existingAlternatives: z.array(z.string()),
        buyingMotivations: z.array(z.string()),
        adoptionBarriers: z.array(z.string()),
        willingnessToPayUsd: z.number().nonnegative(),
        evidenceType: z.enum(["verified", "estimated", "hypothesis"]).default("hypothesis"),
      })
    )
    .min(2),
  adoptionBarriers: z.array(z.string()),
  willingnessToPaySummary: z.string(),
  recommendedInterviewCount: z.number().int().min(5).max(100),
  interviewQuestions: z.array(z.string()).min(3),
  dimensionScoreInput: z.object({
    painSeverityScore: z.number().min(0).max(100),
    willingnessToPayScore: z.number().min(0).max(100),
    acquisitionEaseScore: z.number().min(0).max(100),
  }),
});

export const FinancialAssumptionsSchema = z.object({
  initialInvestment: z.number().nonnegative(),
  monthlyOperatingCosts: z.number().nonnegative(),
  monthlyMarketingCosts: z.number().nonnegative(),
  productPrice: z.number().nonnegative(),
  initialMonthlyCustomers: z.number().nonnegative(),
  monthlyCustomerGrowthRate: z.number().min(0).max(200),
  monthlyChurnRate: z.number().min(0).max(95),
  variableCostPerCustomer: z.number().nonnegative(),
  revenueModel: z.enum([
    "Subscription",
    "Marketplace Commission",
    "One-Time",
    "Freemium + Pro",
    "Hybrid",
  ]),
  commissionRatePercent: z.number().min(0).max(100).default(15),
  averageOrderValue: z.number().nonnegative().default(20),
  ordersPerCustomerPerMonth: z.number().nonnegative().default(1),
});

export const FinancialAgentOutputSchema = z.object({
  overview: z.string(),
  assumptionsRationale: z.array(z.string()),
  costDrivers: z.array(z.string()),
  unitEconomicsSummary: z.string(),
  baseAssumptions: FinancialAssumptionsSchema,
  dimensionScoreInput: z.object({
    unitEconomicsScore: z.number().min(0).max(100),
    capitalEfficiencyScore: z.number().min(0).max(100),
    marginPotentialScore: z.number().min(0).max(100),
  }),
});

export const TechnicalAgentOutputSchema = z.object({
  overview: z.string(),
  complexityScore: z.number().min(1).max(10),
  mvpFeasibility: z.enum(["High", "Moderate", "Challenging"]),
  estimatedMvpWeeks: z.number().int().min(1).max(104),
  recommendedStack: z.array(
    z.object({
      layer: z.string(),
      technology: z.string(),
      rationale: z.string(),
    })
  ),
  mvpArchitecture: z.string(),
  developmentPhases: z.array(
    z.object({
      phase: z.string(),
      durationWeeks: z.number().int().min(1),
      deliverables: z.array(z.string()),
    })
  ),
  requiredSkills: z.array(z.string()),
  integrations: z.array(z.string()),
  technicalRisks: z.array(z.string()),
  scalabilityConsiderations: z.array(z.string()),
  dimensionScoreInput: z.object({
    mvpBuildabilityScore: z.number().min(0).max(100),
    scalabilityScore: z.number().min(0).max(100),
    dependencyRiskScore: z.number().min(0).max(100),
  }),
});

export const RiskAgentOutputSchema = z.object({
  overview: z.string(),
  risks: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        category: z.enum([
          "Market",
          "Financial",
          "Competitive",
          "Technical",
          "Operational",
          "Regulatory",
          "Customer Adoption",
        ]),
        probability: z.number().int().min(1).max(5),
        impact: z.number().int().min(1).max(5),
        mitigationStrategy: z.string(),
      })
    )
    .min(4),
  dimensionScoreInput: z.object({
    overallSafetyScore: z.number().min(0).max(100),
  }),
});

export const CommitteeAgentOutputSchema = z.object({
  verdict: z.enum([
    "Strong Potential",
    "Promising but Needs Validation",
    "High Risk",
    "Not Recommended in Current Form",
  ]),
  committeeSummary: z.string(),
  argumentsInFavor: z.array(z.string()).min(2),
  argumentsAgainst: z.array(z.string()).min(2),
  inconsistenciesFound: z.array(z.string()),
  criticalUnresolvedQuestions: z.array(z.string()).min(2),
  keyAssumptions: z.array(z.string()).min(2),
  conditionsForSuccess: z.array(z.string()).min(2),
  recommendation: z.string(),
  confidenceLevel: z.enum(["High", "Medium", "Low"]),
});

export const FinalReportOutputSchema = z.object({
  executiveSummary: z.string(),
  businessModelAssessment: z.string(),
  recommendedMvp: z.string(),
  swot: z.object({
    strengths: z.array(z.object({ point: z.string(), evidence: z.string() })),
    weaknesses: z.array(z.object({ point: z.string(), evidence: z.string() })),
    opportunities: z.array(z.object({ point: z.string(), evidence: z.string() })),
    threats: z.array(z.object({ point: z.string(), evidence: z.string() })),
  }),
  actionPlan30Days: z.array(
    z.object({
      week: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
      theme: z.string(),
      tasks: z.array(
        z.object({
          task: z.string(),
          priority: z.enum(["High", "Medium", "Low"]),
          expectedOutcome: z.string(),
          metric: z.string(),
          dependency: z.string(),
        })
      ),
    })
  ),
  roadmap90Days: z.array(
    z.object({
      phase: z.string(),
      timeframe: z.string(),
      milestones: z.array(z.string()),
    })
  ),
  experiments: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      objective: z.string(),
      hypothesis: z.string(),
      method: z.string(),
      targetAudience: z.string(),
      duration: z.string(),
      successMetric: z.string(),
      expectedResult: z.string(),
      estimatedCost: z.string(),
    })
  ),
});
