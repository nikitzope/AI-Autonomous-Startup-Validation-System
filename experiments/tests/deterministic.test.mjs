// Deterministic-engine test suite (research paper, Q1).
// Run:  node --test experiments/tests/
// Uses Node's built-in test runner; Node >= 22.6 strips the TypeScript types of the imported engines.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  calculateValidationScore,
  classifyScore,
} from "../../src/lib/scoring/scoring-engine.ts";
import {
  calculateScenarioProjection,
  generateAllScenarios,
  computeMonthlyRevenue,
  computeRevenuePerCustomer,
} from "../../src/lib/financial/calculations.ts";

// ---------- helpers ----------
const src = (n) => Array.from({ length: n }, (_, i) => ({ url: `https://example.com/${i}` }));

/** Builds scoring inputs where every sub-rating of a dimension equals one value. */
function inputs({
  market = 50, comp = 50, cust = 50, fin = 50, tech = 50,
  riskSafety = 50, severities = [12], breakEven = 10, sourcesPerAgent = 2,
} = {}) {
  return {
    market: {
      sources: src(sourcesPerAgent),
      dimensionScoreInput: { marketSizeScore: market, growthMomentumScore: market, demandUrgencyScore: market },
    },
    competitors: {
      sources: src(sourcesPerAgent),
      dimensionScoreInput: { differentiationScore: comp, barrierToEntryScore: comp, competitiveIntensityScore: comp },
    },
    customer: {
      sources: src(sourcesPerAgent),
      dimensionScoreInput: { painSeverityScore: cust, willingnessToPayScore: cust, acquisitionEaseScore: cust },
    },
    financial: {
      scenarios: { base: { breakEvenMonth: breakEven } },
      dimensionScoreInput: { unitEconomicsScore: fin, capitalEfficiencyScore: fin, marginPotentialScore: fin },
    },
    technical: {
      dimensionScoreInput: { mvpBuildabilityScore: tech, scalabilityScore: tech, dependencyRiskScore: tech },
    },
    risk: {
      risks: severities.map((s) => ({ severityScore: s })),
      criticalRisksCount: 0,
      dimensionScoreInput: { overallSafetyScore: riskSafety },
    },
  };
}

// Deterministic pseudo-random generator so property tests are reproducible.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

function randomInputs(r) {
  return inputs({
    market: ri(r, 0, 100), comp: ri(r, 0, 100), cust: ri(r, 0, 100), fin: ri(r, 0, 100),
    tech: ri(r, 0, 100), riskSafety: ri(r, 0, 100),
    severities: Array.from({ length: ri(r, 1, 8) }, () => ri(r, 1, 25)),
    breakEven: r() < 0.2 ? null : ri(r, 1, 24),
    sourcesPerAgent: ri(r, 0, 4),
  });
}

const BASE = {
  initialInvestment: 10000, monthlyOperatingCosts: 4000, monthlyMarketingCosts: 0,
  productPrice: 20, initialMonthlyCustomers: 150, monthlyCustomerGrowthRate: 15,
  monthlyChurnRate: 3, variableCostPerCustomer: 2, revenueModel: "Subscription",
  commissionRatePercent: 0, averageOrderValue: 0, ordersPerCustomerPerMonth: 0,
};

// ======================= SCORING ENGINE =======================
describe("Scoring engine", () => {
  test("S1 worked example from the paper gives 67 (Promising)", () => {
    // fin 61 with no break-even (-6) -> 55; risk: (60 + safety(avg sev 12.5)=60)/2 = 60
    const s = calculateValidationScore(
      inputs({ market: 70, comp: 60, cust: 75, fin: 61, tech: 80, riskSafety: 60, severities: [12, 13], breakEven: null })
    );
    assert.deepEqual(s.dimensions.map((d) => d.score), [70, 60, 75, 55, 80, 60]);
    assert.deepEqual(s.dimensions.map((d) => d.weightedContribution), [17.5, 12, 15, 8.25, 8, 6]);
    assert.equal(s.overallScore, 67);
    assert.equal(s.classification, "Promising");
  });

  test("S2 all agents missing -> neutral 50 everywhere, Low confidence", () => {
    const s = calculateValidationScore({});
    assert.ok(s.dimensions.every((d) => d.score === 50));
    assert.equal(s.overallScore, 50);
    assert.equal(s.classification, "Needs Further Validation");
    assert.equal(s.confidence, "Low");
  });

  test("S3 single failed agent falls back to 50 only for its own dimension", () => {
    const full = inputs({ market: 90, comp: 90, cust: 90, fin: 90, tech: 90, riskSafety: 90, severities: [1] });
    delete full.competitors;
    const s = calculateValidationScore(full);
    assert.equal(s.dimensions.find((d) => d.key === "competitive").score, 50);
    assert.ok(s.dimensions.filter((d) => d.key !== "competitive").every((d) => d.score > 50));
  });

  test("S4 classification thresholds", () => {
    const cases = [[100, "Strong Potential"], [80, "Strong Potential"], [79, "Promising"], [65, "Promising"],
      [64, "Needs Further Validation"], [50, "Needs Further Validation"], [49, "High Risk"], [0, "High Risk"]];
    for (const [v, label] of cases) assert.equal(classifyScore(v), label, `score ${v}`);
  });

  test("S5 financial break-even bonus tiers (+10 / +4 / -6)", () => {
    const fin = (be) => calculateValidationScore(inputs({ fin: 50, breakEven: be })).dimensions.find((d) => d.key === "financial").score;
    assert.equal(fin(1), 60);
    assert.equal(fin(12), 60);
    assert.equal(fin(13), 54);
    assert.equal(fin(18), 54);
    assert.equal(fin(19), 44);
    assert.equal(fin(null), 44);
  });

  test("S6 computed risk safety is clamped to [10, 95]", () => {
    const risk = (sev, agent) => calculateValidationScore(inputs({ riskSafety: agent, severities: sev })).dimensions.find((d) => d.key === "risk").score;
    assert.equal(risk([1], 100), 98);   // (100 + 95) / 2 = 97.5 -> 98
    assert.equal(risk([25], 0), 10);    // (0 + max(10, 20)) / 2 = 10
  });

  test("S7 confidence levels", () => {
    assert.equal(calculateValidationScore(inputs({ sourcesPerAgent: 2 })).confidence, "High");
    assert.equal(calculateValidationScore(inputs({ sourcesPerAgent: 1 })).confidence, "Medium");
    const four = inputs();
    delete four.technical; delete four.risk;
    assert.equal(calculateValidationScore(four).confidence, "Medium");
    const three = inputs();
    delete three.technical; delete three.risk; delete three.financial;
    assert.equal(calculateValidationScore(three).confidence, "Low");
  });

  test("S8 extreme inputs stay inside [0, 100]", () => {
    const hi = calculateValidationScore(inputs({ market: 100, comp: 100, cust: 100, fin: 100, tech: 100, riskSafety: 100, severities: [1], breakEven: 1 }));
    const lo = calculateValidationScore(inputs({ market: 0, comp: 0, cust: 0, fin: 0, tech: 0, riskSafety: 0, severities: [25], breakEven: null }));
    assert.equal(hi.overallScore, 100);
    assert.equal(lo.overallScore, 1);
    for (const s of [hi, lo]) assert.ok(s.dimensions.every((d) => d.score >= 0 && d.score <= 100));
  });

  test("S9 property: 10,000 random inputs -> score in range, contributions sum to score, deterministic", () => {
    const r = rng(42);
    for (let i = 0; i < 10000; i++) {
      const inp = randomInputs(r);
      const a = calculateValidationScore(inp);
      const b = calculateValidationScore(inp);
      assert.deepEqual(a, b);
      assert.ok(a.overallScore >= 0 && a.overallScore <= 100);
      const sum = a.dimensions.reduce((s, d) => s + d.weightedContribution, 0);
      assert.equal(Math.max(0, Math.min(100, Math.round(sum))), a.overallScore);
      assert.equal(a.classification, classifyScore(a.overallScore));
    }
  });

  test("S10 property: raising any single sub-rating never lowers the score (monotonicity)", () => {
    const r = rng(7);
    const keys = ["market", "comp", "cust", "fin", "tech", "riskSafety"];
    for (let i = 0; i < 5000; i++) {
      const base = Object.fromEntries(keys.map((k) => [k, ri(r, 0, 95)]));
      const k = keys[ri(r, 0, keys.length - 1)];
      const up = { ...base, [k]: Math.min(100, base[k] + ri(r, 1, 30)) };
      const s0 = calculateValidationScore(inputs({ ...base, severities: [10], breakEven: 10 })).overallScore;
      const s1 = calculateValidationScore(inputs({ ...up, severities: [10], breakEven: 10 })).overallScore;
      assert.ok(s1 >= s0, `${k}: ${s0} -> ${s1}`);
    }
  });

  test("S11 property: one sub-rating moves the overall score by at most its two-level weight", () => {
    // Largest single sub-rating weight: market size/growth 0.25 * 0.35 = 0.0875 per point.
    const r = rng(99);
    for (let i = 0; i < 2000; i++) {
      const a = inputs({ market: 50, comp: 50, cust: 50, fin: 50, tech: 50, riskSafety: 50 });
      const b = structuredClone(a);
      b.market.dimensionScoreInput.marketSizeScore = ri(r, 0, 100);
      const delta = Math.abs(calculateValidationScore(b).overallScore - calculateValidationScore(a).overallScore);
      assert.ok(delta <= Math.ceil(0.0875 * 50) + 1, `delta ${delta}`);
    }
  });
});

// ======================= FINANCIAL ENGINE =======================
describe("Financial engine", () => {
  test("F1 worked example (base): break-even M5, payback M11, runway 24+", () => {
    const p = calculateScenarioProjection("Base", BASE);
    assert.equal(p.breakEvenMonth, 5);
    assert.equal(p.paybackMonth, 11);
    assert.equal(p.cashRunwayMonths, null);
    assert.equal(p.projections.length, 24);
  });

  test("F2 scenario generation matches the paper's Table", () => {
    const { conservative: c, base: b, optimistic: o } = generateAllScenarios(BASE);
    assert.deepEqual([c.breakEvenMonth, c.paybackMonth, c.cashRunwayMonths], [17, null, 5]);
    assert.deepEqual([b.breakEvenMonth, b.paybackMonth, b.cashRunwayMonths], [5, 11, null]);
    assert.deepEqual([o.breakEvenMonth, o.paybackMonth, o.cashRunwayMonths], [2, 6, null]);
    assert.equal(c.assumptions.initialMonthlyCustomers, 105);
    assert.equal(o.assumptions.monthlyCustomerGrowthRate, 20.3);
  });

  test("F3 cash identity: cumulative cash flow = -I + sum of monthly net profit", () => {
    const p = calculateScenarioProjection("Base", BASE);
    let cum = -BASE.initialInvestment;
    for (const pt of p.projections) {
      cum += pt.netProfit;
      assert.ok(Math.abs(cum - pt.cumulativeCashFlow) <= pt.month, `month ${pt.month}`); // per-month rounding only
    }
  });

  test("F4 zero growth and zero churn keeps customers constant", () => {
    const p = calculateScenarioProjection("Base", { ...BASE, monthlyCustomerGrowthRate: 0, monthlyChurnRate: 0 });
    assert.ok(p.projections.every((pt) => pt.customers === 150));
  });

  test("F5 revenue models", () => {
    const a = { ...BASE, averageOrderValue: 40, ordersPerCustomerPerMonth: 3, commissionRatePercent: 10 };
    assert.equal(computeRevenuePerCustomer({ ...a, revenueModel: "Subscription" }), 20);
    assert.equal(computeRevenuePerCustomer({ ...a, revenueModel: "Marketplace Commission" }), 12);
    assert.equal(computeRevenuePerCustomer({ ...a, revenueModel: "Freemium + Pro" }), 5);
    assert.equal(computeRevenuePerCustomer({ ...a, revenueModel: "Hybrid" }), 32);
    // One-time: only new customers pay.
    assert.equal(computeMonthlyRevenue(1000, { ...a, revenueModel: "One-Time" }, 50), 1000);
    const ot = calculateScenarioProjection("Base", { ...a, revenueModel: "One-Time" });
    assert.equal(ot.projections[0].revenue, 150 * 20);
    assert.equal(ot.projections[1].revenue, Math.round(150 * 0.15 * 20));
  });

  test("F6 break-even customer count = ceil(F / (rho - u))", () => {
    const p = calculateScenarioProjection("Base", BASE);
    assert.equal(p.breakEvenCustomers, Math.ceil(4000 / (20 - 2)));
  });

  test("F7 negative contribution margin never breaks even", () => {
    const p = calculateScenarioProjection("Base", { ...BASE, variableCostPerCustomer: 25 });
    assert.equal(p.breakEvenMonth, null);
    assert.equal(p.paybackMonth, null);
    assert.equal(p.breakEvenCustomers, 0);
  });

  test("F8 property: 5,000 random assumption sets are deterministic and internally consistent", () => {
    const r = rng(2026);
    const models = ["Subscription", "Marketplace Commission", "Freemium + Pro", "Hybrid", "One-Time"];
    for (let i = 0; i < 5000; i++) {
      const a = {
        initialInvestment: ri(r, 0, 200000), monthlyOperatingCosts: ri(r, 0, 50000),
        monthlyMarketingCosts: ri(r, 0, 20000), productPrice: ri(r, 0, 500),
        initialMonthlyCustomers: ri(r, 0, 5000), monthlyCustomerGrowthRate: ri(r, 0, 40),
        monthlyChurnRate: ri(r, 0, 20), variableCostPerCustomer: ri(r, 0, 100),
        revenueModel: models[ri(r, 0, 4)], commissionRatePercent: ri(r, 0, 30),
        averageOrderValue: ri(r, 0, 300), ordersPerCustomerPerMonth: ri(r, 0, 10),
      };
      const p1 = calculateScenarioProjection("Base", a);
      const p2 = calculateScenarioProjection("Base", a);
      assert.deepEqual(p1, p2);
      assert.equal(p1.projections.length, 24);
      for (const pt of p1.projections) {
        assert.ok(pt.customers >= 0 && Number.isFinite(pt.revenue) && Number.isFinite(pt.expenses));
      }
      if (p1.breakEvenMonth !== null) assert.ok(p1.projections[p1.breakEvenMonth - 1].netProfit >= -1);
      if (p1.paybackMonth !== null) assert.ok(p1.projections[p1.paybackMonth - 1].cumulativeCashFlow >= -1);
      if (p1.paybackMonth !== null && p1.breakEvenMonth !== null) assert.ok(p1.breakEvenMonth <= p1.paybackMonth);
    }
  });
});
