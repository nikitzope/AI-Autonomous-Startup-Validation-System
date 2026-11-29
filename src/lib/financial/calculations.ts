import type {
  FinancialAssumptions,
  MonthlyProjectionPoint,
  ScenarioProjection,
} from "@/types/validation";

/**
 * Deterministic financial calculation engine.
 * All mathematical projections are computed in code rather than by the LLM.
 */
export function calculateScenarioProjection(
  scenario: "Conservative" | "Base" | "Optimistic",
  assumptions: FinancialAssumptions,
  months = 24
): ScenarioProjection {
  const projections: MonthlyProjectionPoint[] = [];
  let activeCustomers = Math.max(0, assumptions.initialMonthlyCustomers);
  let cumulativeCashFlow = -Math.max(0, assumptions.initialInvestment);
  let breakEvenMonth: number | null = null;
  let cashDepletionMonth: number | null = null;

  const netMonthlyGrowthRate =
    (assumptions.monthlyCustomerGrowthRate - assumptions.monthlyChurnRate) / 100;

  for (let m = 1; m <= months; m++) {
    if (m > 1) {
      activeCustomers = Math.max(
        0,
        activeCustomers * (1 + netMonthlyGrowthRate)
      );
    }

    const roundedCustomers = Math.round(activeCustomers);
    const revenue = computeMonthlyRevenue(activeCustomers, assumptions);
    const variableCosts =
      activeCustomers * Math.max(0, assumptions.variableCostPerCustomer);
    const fixedCosts =
      Math.max(0, assumptions.monthlyOperatingCosts) +
      Math.max(0, assumptions.monthlyMarketingCosts);
    const expenses = fixedCosts + variableCosts;
    const grossProfit = revenue - variableCosts;
    const netProfit = revenue - expenses;

    cumulativeCashFlow += netProfit;

    if (breakEvenMonth === null && netProfit >= 0 && m > 0) {
      breakEvenMonth = m;
    }

    if (cashDepletionMonth === null && cumulativeCashFlow < 0 && netProfit < 0) {
      // Track when cash goes negative if starting with initialInvestment
    }

    projections.push({
      month: m,
      label: `M${m}`,
      customers: roundedCustomers,
      revenue: Math.round(revenue),
      expenses: Math.round(expenses),
      grossProfit: Math.round(grossProfit),
      netProfit: Math.round(netProfit),
      cumulativeCashFlow: Math.round(cumulativeCashFlow),
    });
  }

  const m1 = projections[0];
  const m12 = projections[Math.min(11, projections.length - 1)];
  const year1Revenue = projections
    .slice(0, 12)
    .reduce((sum, p) => sum + p.revenue, 0);

  const revenuePerCustomer = computeRevenuePerCustomer(assumptions);
  const contributionMarginPerCustomer =
    revenuePerCustomer - Math.max(0, assumptions.variableCostPerCustomer);

  const fixedMonthlyCosts =
    Math.max(0, assumptions.monthlyOperatingCosts) +
    Math.max(0, assumptions.monthlyMarketingCosts);

  const breakEvenCustomers =
    contributionMarginPerCustomer > 0
      ? Math.ceil(fixedMonthlyCosts / contributionMarginPerCustomer)
      : 0;

  const grossMarginPercent =
    m12.revenue > 0
      ? Math.round((m12.grossProfit / m12.revenue) * 100)
      : 0;

  // Cash runway: how many months initialInvestment lasts given initial burn rate
  const m1Burn = m1.expenses - m1.revenue;
  let cashRunwayMonths: number | null = null;
  if (m1Burn <= 0) {
    cashRunwayMonths = null; // Profitable / cash-flow positive from M1
  } else {
    // Simulate cash remaining starting from initialInvestment
    let cash = Math.max(0, assumptions.initialInvestment);
    let runway = 0;
    for (const p of projections) {
      cash += p.netProfit;
      runway += 1;
      if (cash <= 0) {
        cashRunwayMonths = runway;
        break;
      }
    }
    if (cash > 0) {
      cashRunwayMonths = Math.round(
        assumptions.initialInvestment / Math.max(1, m1Burn)
      );
    }
  }

  return {
    scenario,
    assumptions,
    monthlyRevenueM1: m1.revenue,
    monthlyRevenueM12: m12.revenue,
    annualRevenueYear1: year1Revenue,
    monthlyExpensesM1: m1.expenses,
    grossMarginPercent,
    netProfitM12: m12.netProfit,
    breakEvenMonth,
    breakEvenCustomers,
    cashRunwayMonths,
    projections,
  };
}

export function computeRevenuePerCustomer(
  assumptions: FinancialAssumptions
): number {
  if (assumptions.revenueModel === "Marketplace Commission") {
    return (
      Math.max(0, assumptions.averageOrderValue) *
      Math.max(0, assumptions.ordersPerCustomerPerMonth) *
      (Math.max(0, assumptions.commissionRatePercent) / 100)
    );
  }
  if (assumptions.revenueModel === "Freemium + Pro") {
    // Assumes ~15% paid conversion blended if price is pro tier, or direct ARPU
    return Math.max(0, assumptions.productPrice) * 0.25;
  }
  return Math.max(0, assumptions.productPrice);
}

export function computeMonthlyRevenue(
  customers: number,
  assumptions: FinancialAssumptions
): number {
  return customers * computeRevenuePerCustomer(assumptions);
}

export function generateAllScenarios(base: FinancialAssumptions): {
  conservative: ScenarioProjection;
  base: ScenarioProjection;
  optimistic: ScenarioProjection;
} {
  const conservativeAssumptions: FinancialAssumptions = {
    ...base,
    initialMonthlyCustomers: Math.max(1, Math.round(base.initialMonthlyCustomers * 0.7)),
    monthlyCustomerGrowthRate: Math.max(1, Number((base.monthlyCustomerGrowthRate * 0.65).toFixed(1))),
    monthlyChurnRate: Number((base.monthlyChurnRate * 1.35).toFixed(1)),
    monthlyOperatingCosts: Math.round(base.monthlyOperatingCosts * 1.1),
  };

  const optimisticAssumptions: FinancialAssumptions = {
    ...base,
    initialMonthlyCustomers: Math.round(base.initialMonthlyCustomers * 1.3),
    monthlyCustomerGrowthRate: Number((base.monthlyCustomerGrowthRate * 1.35).toFixed(1)),
    monthlyChurnRate: Math.max(0.5, Number((base.monthlyChurnRate * 0.75).toFixed(1))),
    monthlyOperatingCosts: Math.round(base.monthlyOperatingCosts * 0.95),
  };

  return {
    conservative: calculateScenarioProjection("Conservative", conservativeAssumptions),
    base: calculateScenarioProjection("Base", base),
    optimistic: calculateScenarioProjection("Optimistic", optimisticAssumptions),
  };
}
