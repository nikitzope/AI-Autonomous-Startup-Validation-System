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
  // Cash actually available to the business: the initial investment plus every month's net result.
  let cashOnHand = Math.max(0, assumptions.initialInvestment);
  let breakEvenMonth: number | null = null;
  let paybackMonth: number | null = null;
  let cashRunwayMonths: number | null = null;

  const netMonthlyGrowthRate =
    (assumptions.monthlyCustomerGrowthRate - assumptions.monthlyChurnRate) / 100;

  for (let m = 1; m <= months; m++) {
    // Month 1: all starting customers are new. Later: gross new sign-ups from the growth rate.
    let newCustomers = activeCustomers;
    if (m > 1) {
      newCustomers =
        activeCustomers * (Math.max(0, assumptions.monthlyCustomerGrowthRate) / 100);
      activeCustomers = Math.max(
        0,
        activeCustomers * (1 + netMonthlyGrowthRate)
      );
    }

    const roundedCustomers = Math.round(activeCustomers);
    const revenue = computeMonthlyRevenue(activeCustomers, assumptions, newCustomers);
    const variableCosts =
      activeCustomers * Math.max(0, assumptions.variableCostPerCustomer);
    const fixedCosts =
      Math.max(0, assumptions.monthlyOperatingCosts) +
      Math.max(0, assumptions.monthlyMarketingCosts);
    const expenses = fixedCosts + variableCosts;
    const grossProfit = revenue - variableCosts;
    const netProfit = revenue - expenses;

    cumulativeCashFlow += netProfit;
    cashOnHand += netProfit;

    // Operating break-even: first month in which revenue covers all monthly costs.
    if (breakEvenMonth === null && netProfit >= 0) {
      breakEvenMonth = m;
    }
    // Payback: first month in which cumulative profits have recovered the initial investment.
    if (paybackMonth === null && cumulativeCashFlow >= 0) {
      paybackMonth = m;
    }
    // Runway: first month in which the business runs out of cash.
    if (cashRunwayMonths === null && cashOnHand <= 0) {
      cashRunwayMonths = m;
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
    paybackMonth,
    projections,
  };
}

/** Share of Freemium users assumed to pay for the Pro tier. */
export const FREEMIUM_PAID_SHARE = 0.25;

function commissionPerCustomer(assumptions: FinancialAssumptions): number {
  return (
    Math.max(0, assumptions.averageOrderValue) *
    Math.max(0, assumptions.ordersPerCustomerPerMonth) *
    (Math.max(0, assumptions.commissionRatePercent) / 100)
  );
}

/**
 * Average monthly revenue from one customer.
 * - Subscription: productPrice per month.
 * - Marketplace Commission: commission on that customer's monthly orders.
 * - Freemium + Pro: productPrice × FREEMIUM_PAID_SHARE (blended across free and paying users).
 * - Hybrid: subscription (productPrice) plus marketplace commission.
 * - One-Time: productPrice paid once, by new customers only (see computeMonthlyRevenue).
 */
export function computeRevenuePerCustomer(
  assumptions: FinancialAssumptions
): number {
  const price = Math.max(0, assumptions.productPrice);
  switch (assumptions.revenueModel) {
    case "Marketplace Commission":
      return commissionPerCustomer(assumptions);
    case "Freemium + Pro":
      return price * FREEMIUM_PAID_SHARE;
    case "Hybrid":
      return price + commissionPerCustomer(assumptions);
    default:
      return price;
  }
}

export function computeMonthlyRevenue(
  activeCustomers: number,
  assumptions: FinancialAssumptions,
  newCustomers: number = activeCustomers
): number {
  if (assumptions.revenueModel === "One-Time") {
    // A one-time purchase is paid once, so only customers acquired this month pay.
    return newCustomers * Math.max(0, assumptions.productPrice);
  }
  return activeCustomers * computeRevenuePerCustomer(assumptions);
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
