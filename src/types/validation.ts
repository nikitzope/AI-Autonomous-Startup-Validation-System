export type StartupStage = "Idea" | "Research" | "Prototype" | "MVP" | "Early traction";

export type DataConfidence = "verified" | "estimated" | "hypothesis";

export interface StartupInput {
  startupName: string;
  startupIdea: string;
  shortDescription: string;
  industry: string;
  targetAudience: string;
  country: string;
  city: string;
  businessModel: string;
  estimatedInitialInvestment: number;
  preferredPricing: number;
  currentStage: StartupStage;
}

export interface ResearchSource {
  id: string;
  title: string;
  url: string;
  domain: string;
  excerpt: string;
  researchDate: string;
  queryCategory: "market" | "competitor" | "customer" | "technology" | "regulatory";
  confidence: DataConfidence;
}

export interface MarketSizingItem {
  label: "TAM" | "SAM" | "SOM";
  valueUsd: number;
  displayValue: string;
  methodology: string;
  confidence: DataConfidence;
}

export interface MarketAnalysis {
  overview: string;
  targetMarket: string;
  tam: MarketSizingItem;
  sam: MarketSizingItem;
  som: MarketSizingItem;
  growthRatePercent: number;
  growthFactors: string[];
  marketTrends: string[];
  marketOpportunity: string;
  demandSignals: Array<{ signal: string; strength: "High" | "Medium" | "Low"; confidence: DataConfidence }>;
  marketBarriers: string[];
  confidenceLevel: "High" | "Medium" | "Low";
  confidenceNote: string;
  sources: ResearchSource[];
  dimensionScoreInput: {
    marketSizeScore: number; // 0-100
    growthMomentumScore: number; // 0-100
    demandUrgencyScore: number; // 0-100
  };
}

export interface CompetitorItem {
  name: string;
  type: "Direct" | "Indirect" | "Substitute";
  description: string;
  websiteUrl: string | null;
  pricingInfo: string;
  pricingVerified: boolean;
  features: string[];
  strengths: string[];
  weaknesses: string[];
  marketShareEstimate: string;
  positioningX: number; // 0-100 (e.g., Price / Accessibility)
  positioningY: number; // 0-100 (e.g., Feature Depth / Specialization)
  sourceUrls: string[];
}

export interface CompetitorAnalysis {
  overview: string;
  competitors: CompetitorItem[];
  underservedSegments: string[];
  differentiationOpportunities: string[];
  competitiveMoatAssessment: string;
  sources: ResearchSource[];
  dimensionScoreInput: {
    differentiationScore: number; // 0-100
    barrierToEntryScore: number; // 0-100
    competitiveIntensityScore: number; // 0-100 (higher = less crowded / better position)
  };
}

export interface CustomerPersona {
  id: string;
  name: string;
  segment: string;
  ageRange: string;
  occupation: string;
  context: string;
  goals: string[];
  painPoints: string[];
  existingAlternatives: string[];
  buyingMotivations: string[];
  adoptionBarriers: string[];
  willingnessToPayUsd: number;
  evidenceType: DataConfidence;
}

export interface CustomerResearch {
  overview: string;
  segments: string[];
  personas: CustomerPersona[];
  adoptionBarriers: string[];
  willingnessToPaySummary: string;
  recommendedInterviewCount: number;
  interviewQuestions: string[];
  sources: ResearchSource[];
  dimensionScoreInput: {
    painSeverityScore: number; // 0-100
    willingnessToPayScore: number; // 0-100
    acquisitionEaseScore: number; // 0-100
  };
}

export type RevenueModelType = "Subscription" | "Marketplace Commission" | "One-Time" | "Freemium + Pro" | "Hybrid";

export interface FinancialAssumptions {
  initialInvestment: number;
  monthlyOperatingCosts: number;
  monthlyMarketingCosts: number;
  productPrice: number;
  initialMonthlyCustomers: number;
  monthlyCustomerGrowthRate: number; // % e.g. 12
  monthlyChurnRate: number; // % e.g. 4
  variableCostPerCustomer: number;
  revenueModel: RevenueModelType;
  commissionRatePercent: number; // 0-100 if marketplace
  averageOrderValue: number; // used if marketplace commission
  ordersPerCustomerPerMonth: number;
}

export interface MonthlyProjectionPoint {
  month: number;
  label: string;
  customers: number;
  revenue: number;
  expenses: number;
  grossProfit: number;
  netProfit: number;
  cumulativeCashFlow: number;
}

export interface ScenarioProjection {
  scenario: "Conservative" | "Base" | "Optimistic";
  assumptions: FinancialAssumptions;
  monthlyRevenueM1: number;
  monthlyRevenueM12: number;
  annualRevenueYear1: number;
  monthlyExpensesM1: number;
  grossMarginPercent: number;
  netProfitM12: number;
  breakEvenMonth: number | null; // first month with monthly profit ≥ 0; null if not within 24 months
  breakEvenCustomers: number;
  cashRunwayMonths: number | null; // month the cash runs out; null if cash lasts the full 24 months
  paybackMonth?: number | null; // month cumulative profit recovers the initial investment; null if not within 24 months (absent in older saved sessions)
  projections: MonthlyProjectionPoint[];
}

export interface FinancialAnalysis {
  overview: string;
  assumptionsRationale: string[];
  costDrivers: string[];
  unitEconomicsSummary: string;
  baseAssumptions: FinancialAssumptions;
  scenarios: {
    conservative: ScenarioProjection;
    base: ScenarioProjection;
    optimistic: ScenarioProjection;
  };
  dimensionScoreInput: {
    unitEconomicsScore: number; // 0-100
    capitalEfficiencyScore: number; // 0-100
    marginPotentialScore: number; // 0-100
  };
}

export interface TechnicalFeasibility {
  overview: string;
  complexityScore: number; // 1-10 (10 = most complex)
  mvpFeasibility: "High" | "Moderate" | "Challenging";
  estimatedMvpWeeks: number;
  recommendedStack: Array<{ layer: string; technology: string; rationale: string }>;
  mvpArchitecture: string;
  developmentPhases: Array<{ phase: string; durationWeeks: number; deliverables: string[] }>;
  requiredSkills: string[];
  integrations: string[];
  technicalRisks: string[];
  scalabilityConsiderations: string[];
  dimensionScoreInput: {
    mvpBuildabilityScore: number; // 0-100
    scalabilityScore: number; // 0-100
    dependencyRiskScore: number; // 0-100 (higher = lower dependency risk)
  };
}

export type RiskCategory =
  | "Market"
  | "Financial"
  | "Competitive"
  | "Technical"
  | "Operational"
  | "Regulatory"
  | "Customer Adoption";

export interface RiskItem {
  id: string;
  title: string;
  description: string;
  category: RiskCategory;
  probability: number; // 1-5
  impact: number; // 1-5
  severityScore: number; // probability * impact (1-25)
  severityLevel: "Critical" | "High" | "Medium" | "Low";
  mitigationStrategy: string;
}

export interface RiskAnalysis {
  overview: string;
  disclaimer: string;
  risks: RiskItem[];
  criticalRisksCount: number;
  overallRiskIndex: number; // 0-100 (higher = riskier)
  dimensionScoreInput: {
    overallSafetyScore: number; // 0-100 (higher = lower risk)
  };
}

export type CommitteeVerdict =
  | "Strong Potential"
  | "Promising but Needs Validation"
  | "High Risk"
  | "Not Recommended in Current Form";

export interface InvestmentCommittee {
  verdict: CommitteeVerdict;
  committeeSummary: string;
  argumentsInFavor: string[];
  argumentsAgainst: string[];
  inconsistenciesFound: string[];
  criticalUnresolvedQuestions: string[];
  keyAssumptions: string[];
  conditionsForSuccess: string[];
  recommendation: string;
  confidenceLevel: "High" | "Medium" | "Low";
}

export interface ValidationScoreDimension {
  key: "market" | "competitive" | "customer" | "financial" | "technical" | "risk";
  label: string;
  weightPercent: number;
  score: number; // 0-100
  weightedContribution: number;
  explanation: string;
}

export type ScoreClassification =
  | "Strong Potential"
  | "Promising"
  | "Needs Further Validation"
  | "High Risk";

export interface ValidationScore {
  overallScore: number; // 0-100
  classification: ScoreClassification;
  confidence: "High" | "Medium" | "Low";
  methodologyNote: string;
  disclaimer: string;
  dimensions: ValidationScoreDimension[];
}

export interface SwotAnalysis {
  strengths: Array<{ point: string; evidence: string }>;
  weaknesses: Array<{ point: string; evidence: string }>;
  opportunities: Array<{ point: string; evidence: string }>;
  threats: Array<{ point: string; evidence: string }>;
}

export interface ActionPlanWeek {
  week: 1 | 2 | 3 | 4;
  theme: string;
  tasks: Array<{
    task: string;
    priority: "High" | "Medium" | "Low";
    expectedOutcome: string;
    metric: string;
    dependency: string;
  }>;
}

export interface ValidationExperiment {
  id: string;
  title: string;
  objective: string;
  hypothesis: string;
  method: string;
  targetAudience: string;
  duration: string;
  successMetric: string;
  expectedResult: string;
  estimatedCost: string;
  status: "Suggested" | "Completed";
}

export interface FinalReport {
  executiveSummary: string;
  businessModelAssessment: string;
  recommendedMvp: string;
  swot: SwotAnalysis;
  actionPlan30Days: ActionPlanWeek[];
  roadmap90Days: Array<{ phase: string; timeframe: string; milestones: string[] }>;
  experiments: ValidationExperiment[];
}

export type AgentId =
  | "research"
  | "market"
  | "competitor"
  | "customer"
  | "financial"
  | "technical"
  | "risk"
  | "committee"
  | "report";

export type AgentStatus = "pending" | "running" | "completed" | "failed" | "retrying";

export interface AgentExecutionLog {
  timestamp: string;
  level: "info" | "warn" | "error" | "success";
  message: string;
}

export interface AgentExecutionState {
  id: AgentId;
  name: string;
  role: string;
  stage: number;
  status: AgentStatus;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  error?: string;
  logs: AgentExecutionLog[];
}

export interface ValidationSession {
  id: string;
  schemaVersion: number;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  status: "completed" | "partial" | "failed" | "running";
  input: StartupInput;
  agentStates: AgentExecutionState[];
  failedAgents: AgentId[];
  sources: ResearchSource[];
  market?: MarketAnalysis;
  competitors?: CompetitorAnalysis;
  customer?: CustomerResearch;
  financial?: FinancialAnalysis;
  technical?: TechnicalFeasibility;
  risk?: RiskAnalysis;
  committee?: InvestmentCommittee;
  score?: ValidationScore;
  report?: FinalReport;
  savedSimulation?: FinancialAssumptions;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  type: "validation_completed" | "report_exported" | "startup_saved" | "simulation_updated" | "demo_loaded" | "session_deleted";
  title: string;
  description: string;
  sessionId?: string;
}

export interface UserPreferences {
  sidebarCollapsed: boolean;
  defaultCountry: string;
  tavilySearchDepth: "basic" | "advanced";
  maxSourcesPerAgent: number;
}
