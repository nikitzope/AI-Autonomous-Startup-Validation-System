"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/app-provider";
import type { RiskCategory } from "@/types/validation";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptySessionState,
  Select,
} from "@/components/ui/primitives";

const CATEGORIES: Array<"ALL" | RiskCategory> = [
  "ALL",
  "Market",
  "Financial",
  "Competitive",
  "Technical",
  "Operational",
  "Regulatory",
  "Customer Adoption",
];

function severityTone(level: "Critical" | "High" | "Medium" | "Low") {
  if (level === "Critical") return "danger";
  if (level === "High") return "warning";
  if (level === "Medium") return "accent";
  return "success";
}

export default function RiskAssessmentPage() {
  const router = useRouter();
  const { activeSession, loadDemoMode } = useApp();
  const [catFilter, setCatFilter] = useState<"ALL" | RiskCategory>("ALL");
  const [sevFilter, setSevFilter] = useState<string>("ALL");

  if (!activeSession || !activeSession.risk) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            Risk Assessment
          </h1>
          <p className="mt-1 text-sm text-[#96938A]">
            Probability × Impact risk matrix, category breakdown, and mitigation strategies.
          </p>
        </div>
        <EmptySessionState
          title="No risk assessment available"
          description="Run a validation or activate Demo Mode to inspect the startup risk heatmap and mitigation plan."
          onNewValidation={() => router.push("/validation")}
          onLoadDemo={loadDemoMode}
        />
      </div>
    );
  }

  const riskData = activeSession.risk;
  const filtered = riskData.risks.filter((r) => {
    const matchCat = catFilter === "ALL" || r.category === catFilter;
    const matchSev = sevFilter === "ALL" || r.severityLevel === sevFilter;
    return matchCat && matchSev;
  });

  const distributionData = CATEGORIES.slice(1).map((cat) => ({
    category: cat,
    count: riskData.risks.filter((r) => r.category === cat).length,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#D99A45]" />
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
              Risk Assessment & Matrix
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#96938A]">
            {activeSession.input.startupName || activeSession.input.startupIdea}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="danger">Critical Risks: {riskData.criticalRisksCount}</Badge>
          <Badge tone="warning">Risk Index: {riskData.overallRiskIndex}/100</Badge>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="rounded-md border border-[#30302A] bg-[#171714] px-4 py-2.5 text-xs text-[#96938A]">
        <strong className="text-[#D7AE66]">Analytical Notice: </strong>
        {riskData.disclaimer}
      </div>

      {/* Heatmap + Distribution Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>5×5 Risk Heatmap (Probability × Impact)</CardTitle>
            <CardDescription>
              Rows: Probability (5=High → 1=Low) · Columns: Impact (1=Low → 5=Severe)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-1.5">
              {[5, 4, 3, 2, 1].map((prob) =>
                [1, 2, 3, 4, 5].map((imp) => {
                  const score = prob * imp;
                  const cellRisks = riskData.risks.filter(
                    (r) => r.probability === prob && r.impact === imp
                  );
                  const bg =
                    score >= 16
                      ? "bg-[#D66F63]/25 border-[#D66F63]/50"
                      : score >= 10
                        ? "bg-[#D7AE66]/20 border-[#D7AE66]/40"
                        : score >= 5
                          ? "bg-[#D99A45]/10 border-[#D99A45]/25"
                          : "bg-[#8EAD83]/10 border-[#8EAD83]/25";

                  return (
                    <div
                      key={`${prob}-${imp}`}
                      title={`P:${prob} × I:${imp} = ${score}`}
                      className={`flex h-14 flex-col items-center justify-center rounded border text-xs ${bg}`}
                    >
                      <span className="text-[10px] text-[#96938A]">
                        {prob}×{imp}
                      </span>
                      {cellRisks.length > 0 && (
                        <span className="mt-0.5 font-bold text-[#F3F0E8]">
                          {cellRisks.length} risk{cellRisks.length > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Risk Distribution by Category</CardTitle>
            <CardDescription>{riskData.overview}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30302A" vertical={false} />
                  <XAxis dataKey="category" stroke="#96938A" fontSize={10} />
                  <YAxis allowDecimals={false} stroke="#96938A" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1E1E1A",
                      borderColor: "#30302A",
                      color: "#F3F0E8",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" name="Risks" fill="#D66F63" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Select
          className="w-48"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as "ALL" | RiskCategory)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === "ALL" ? "All Categories" : c}
            </option>
          ))}
        </Select>
        <Select
          className="w-44"
          value={sevFilter}
          onChange={(e) => setSevFilter(e.target.value)}
        >
          <option value="ALL">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </Select>
      </div>

      {/* Risk List */}
      <div className="space-y-3">
        {filtered.map((r) => (
          <Card key={r.id}>
            <CardContent className="p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-[#D99A45]" />
                  <h3 className="text-sm font-semibold text-[#F3F0E8]">{r.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">{r.category}</Badge>
                  <Badge tone={severityTone(r.severityLevel)}>
                    {r.severityLevel} ({r.severityScore}/25)
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-[#96938A]">{r.description}</p>
              <div className="rounded-md border border-[#30302A] bg-[#171714] p-3 text-xs">
                <span className="font-semibold text-[#8EAD83]">Mitigation Strategy: </span>
                <span className="text-[#F3F0E8]/90">{r.mitigationStrategy}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
