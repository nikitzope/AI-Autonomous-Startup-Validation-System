"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, RotateCcw, Save } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/app-provider";
import { generateAllScenarios } from "@/lib/financial/calculations";
import type { FinancialAssumptions, RevenueModelType } from "@/types/validation";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from "@/components/ui/primitives";
import { formatCurrency, formatNumber } from "@/lib/utils";

const DEFAULT_ASSUMPTIONS: FinancialAssumptions = {
  initialInvestment: 20000,
  monthlyOperatingCosts: 2500,
  monthlyMarketingCosts: 1000,
  productPrice: 25,
  initialMonthlyCustomers: 80,
  monthlyCustomerGrowthRate: 14,
  monthlyChurnRate: 4,
  variableCostPerCustomer: 3,
  revenueModel: "Subscription",
  commissionRatePercent: 18,
  averageOrderValue: 15,
  ordersPerCustomerPerMonth: 2,
};

export default function FinancialSimulatorPage() {
  const router = useRouter();
  const { activeSession, saveSimulation, loadDemoMode } = useApp();

  const sessionInitial =
    activeSession?.savedSimulation ??
    activeSession?.financial?.baseAssumptions ??
    DEFAULT_ASSUMPTIONS;

  const [assumptions, setAssumptions] = useState<FinancialAssumptions>(sessionInitial);
  const [selectedScenario, setSelectedScenario] = useState<"conservative" | "base" | "optimistic">("base");

  // Reset the sliders when a different (or updated) session becomes active.
  // Adjusting state during render avoids an extra render pass from useEffect.
  const sessionKey = activeSession ? `${activeSession.id}:${activeSession.updatedAt}` : "none";
  const [loadedSessionKey, setLoadedSessionKey] = useState(sessionKey);
  if (loadedSessionKey !== sessionKey) {
    setLoadedSessionKey(sessionKey);
    setAssumptions(sessionInitial);
  }

  const scenarios = useMemo(() => generateAllScenarios(assumptions), [assumptions]);
  const activeProj = scenarios[selectedScenario];

  const updateField = <K extends keyof FinancialAssumptions>(
    key: K,
    val: FinancialAssumptions[K]
  ) => {
    setAssumptions((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    setAssumptions(activeSession?.financial?.baseAssumptions ?? DEFAULT_ASSUMPTIONS);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#D99A45]" />
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
              Interactive Financial Simulator
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#96938A]">
            Deterministic 24-month financial modeling. All projections are assumption-based estimates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!activeSession && (
            <Button variant="secondary" size="sm" onClick={loadDemoMode}>
              Load Demo Session
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
          {activeSession && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => saveSimulation(activeSession.id, assumptions)}
            >
              <Save className="h-3.5 w-3.5" /> Save to Session
            </Button>
          )}
        </div>
      </div>

      {/* Scenario Switcher */}
      <div className="grid gap-3 sm:grid-cols-3">
        {(["conservative", "base", "optimistic"] as const).map((key) => {
          const sc = scenarios[key];
          const isSelected = selectedScenario === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedScenario(key)}
              className={`rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                isSelected
                  ? "border-[#D99A45] bg-[#D99A45]/10"
                  : "border-[#30302A] bg-[#1E1E1A] hover:bg-[#252520]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#F3F0E8]">
                  {sc.scenario} Scenario
                </span>
                <Badge tone={isSelected ? "accent" : "neutral"}>
                  {sc.breakEvenMonth ? `BE: M${sc.breakEvenMonth}` : "BE: >24m"}
                </Badge>
              </div>
              <div className="mt-2 text-lg font-bold text-[#D99A45]">
                {formatCurrency(sc.annualRevenueYear1)}
                <span className="ml-1 text-xs font-normal text-[#96938A]">Yr 1 Rev</span>
              </div>
              <div className="mt-1 text-xs text-[#96938A]">
                M12 Net: {formatCurrency(sc.netProfitM12)} · Margin: {sc.grossMarginPercent}%
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Controls + KPIs/Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Panel */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Model Assumptions</CardTitle>
            <CardDescription>Adjust sliders or numeric values</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div>
              <label className="mb-1 block text-[#96938A]">Revenue Model</label>
              <Select
                value={assumptions.revenueModel}
                onChange={(e) =>
                  updateField("revenueModel", e.target.value as RevenueModelType)
                }
              >
                <option value="Subscription">Subscription</option>
                <option value="Marketplace Commission">Marketplace Commission</option>
                <option value="One-Time">One-Time</option>
                <option value="Freemium + Pro">Freemium + Pro</option>
                <option value="Hybrid">Hybrid</option>
              </Select>
            </div>

            {[
              { key: "initialInvestment" as const, label: "Initial Investment ($)", min: 0, max: 250000, step: 1000 },
              { key: "monthlyOperatingCosts" as const, label: "Monthly Operating Costs ($)", min: 0, max: 50000, step: 250 },
              { key: "monthlyMarketingCosts" as const, label: "Monthly Marketing Costs ($)", min: 0, max: 30000, step: 250 },
              ...(assumptions.revenueModel === "Marketplace Commission"
                ? [
                    { key: "averageOrderValue" as const, label: "Average Order Value ($)", min: 1, max: 500, step: 1 },
                    { key: "commissionRatePercent" as const, label: "Commission Rate (%)", min: 1, max: 50, step: 1 },
                    { key: "ordersPerCustomerPerMonth" as const, label: "Orders / Customer / Mo", min: 0.5, max: 15, step: 0.5 },
                  ]
                : [
                    { key: "productPrice" as const, label: "Product Price / ARPU ($)", min: 1, max: 1000, step: 1 },
                  ]),
              { key: "initialMonthlyCustomers" as const, label: "Initial Monthly Customers", min: 1, max: 5000, step: 10 },
              { key: "monthlyCustomerGrowthRate" as const, label: "Monthly Customer Growth (%)", min: 0, max: 50, step: 1 },
              { key: "monthlyChurnRate" as const, label: "Monthly Churn Rate (%)", min: 0, max: 30, step: 0.5 },
              { key: "variableCostPerCustomer" as const, label: "Variable Cost / Customer ($)", min: 0, max: 200, step: 0.5 },
            ].map((ctrl) => (
              <div key={ctrl.key} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#96938A]">{ctrl.label}</span>
                  <Input
                    type="number"
                    className="h-7 w-24 text-right text-xs"
                    value={assumptions[ctrl.key]}
                    step={ctrl.step}
                    onChange={(e) =>
                      updateField(ctrl.key, Number(e.target.value) || 0)
                    }
                  />
                </div>
                <input
                  type="range"
                  className="w-full"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={Math.min(ctrl.max, Math.max(ctrl.min, assumptions[ctrl.key]))}
                  onChange={(e) => updateField(ctrl.key, Number(e.target.value))}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* KPIs & Charts */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-[11px] text-[#96938A]">M12 Monthly Revenue</div>
                <div className="mt-1 text-lg font-bold text-[#F3F0E8]">
                  {formatCurrency(activeProj.monthlyRevenueM12)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-[11px] text-[#96938A]">Monthly Break-Even</div>
                <div className="mt-1 text-lg font-bold text-[#D99A45]">
                  {activeProj.breakEvenMonth ? `Month ${activeProj.breakEvenMonth}` : ">24 Months"}
                </div>
                <div className="text-[10px] text-[#6D6B64]">
                  {formatNumber(activeProj.breakEvenCustomers)} active customers needed
                </div>
                <div className="text-[10px] text-[#6D6B64]">
                  Investment paid back:{" "}
                  {activeProj.paybackMonth ? `Month ${activeProj.paybackMonth}` : ">24 months"}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-[11px] text-[#96938A]">Cash Runway</div>
                <div
                  className={`mt-1 text-lg font-bold ${
                    activeProj.cashRunwayMonths ? "text-[#D66F63]" : "text-[#8EAD83]"
                  }`}
                >
                  {activeProj.cashRunwayMonths
                    ? `Runs out in Month ${activeProj.cashRunwayMonths}`
                    : "Lasts 24+ Months"}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-[11px] text-[#96938A]">M12 Net Profit</div>
                <div
                  className={`mt-1 text-lg font-bold ${
                    activeProj.netProfitM12 >= 0 ? "text-[#8EAD83]" : "text-[#D66F63]"
                  }`}
                >
                  {formatCurrency(activeProj.netProfitM12)}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Revenue vs. Expenses (24 Months — Estimate)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activeProj.projections}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#30302A" vertical={false} />
                    <XAxis dataKey="label" stroke="#96938A" fontSize={11} />
                    <YAxis stroke="#96938A" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1E1E1A",
                        borderColor: "#30302A",
                        color: "#F3F0E8",
                        fontSize: "12px",
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue ($)"
                      stroke="#8EAD83"
                      fill="#8EAD83"
                      fillOpacity={0.2}
                    />
                    <Area
                      type="monotone"
                      dataKey="expenses"
                      name="Expenses ($)"
                      stroke="#D66F63"
                      fill="#D66F63"
                      fillOpacity={0.18}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cumulative Cash Flow & Customer Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeProj.projections}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#30302A" vertical={false} />
                    <XAxis dataKey="label" stroke="#96938A" fontSize={11} />
                    <YAxis yAxisId="left" stroke="#96938A" fontSize={11} />
                    <YAxis yAxisId="right" orientation="right" stroke="#D99A45" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1E1E1A",
                        borderColor: "#30302A",
                        color: "#F3F0E8",
                        fontSize: "12px",
                      }}
                    />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="cumulativeCashFlow"
                      name="Cumulative Cash ($)"
                      stroke="#D7AE66"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="customers"
                      name="Active Customers"
                      stroke="#D99A45"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {!activeSession && (
            <div className="text-center">
              <Button variant="outline" onClick={() => router.push("/validation")}>
                Run Full Validation for AI-Calibrated Assumptions
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
