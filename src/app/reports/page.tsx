"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Cpu,
  Download,
  FileJson,
  FileText,
  FlaskConical,
  Printer,
  Trash2,
  Users,
} from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useApp } from "@/components/providers/app-provider";
import { generateValidationPdf } from "@/lib/export/pdf-generator";
import { exportSessionAsJson, logActivity } from "@/lib/storage/local-storage";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptySessionState,
} from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

type ReportTab = "summary" | "committee" | "customers" | "technical" | "swot" | "plan";

export default function ReportsPage() {
  const router = useRouter();
  const { activeSession, deleteSessionById, loadDemoMode, pushToast } = useApp();
  const [tab, setTab] = useState<ReportTab>("summary");

  if (!activeSession) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            Reports & Insights
          </h1>
          <p className="mt-1 text-sm text-[#96938A]">
            Comprehensive startup validation reports, SWOT matrix, action plans, and PDF export.
          </p>
        </div>
        <EmptySessionState
          title="No validation report selected"
          description="Run a validation or activate Demo Mode to view the full executive report and export a PDF."
          onNewValidation={() => router.push("/validation")}
          onLoadDemo={loadDemoMode}
        />
      </div>
    );
  }

  const handleDownloadPdf = () => {
    try {
      generateValidationPdf(activeSession);
      logActivity({
        type: "report_exported",
        title: "PDF Report Exported",
        description: `Downloaded PDF for ${activeSession.input.startupName || activeSession.input.startupIdea}.`,
        sessionId: activeSession.id,
      });
      pushToast({ title: "PDF report downloaded", tone: "success" });
    } catch (err) {
      pushToast({
        title: "PDF export failed",
        description: err instanceof Error ? err.message : "Could not generate PDF",
        tone: "error",
      });
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([exportSessionAsJson(activeSession)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(activeSession.input.startupName || "startanalyze").toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const score = activeSession.score;
  const radarData =
    score?.dimensions.map((d) => ({
      dimension: d.label.replace(" Feasibility", "").replace(" Advantage", ""),
      score: d.score,
    })) ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#D99A45]" />
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
              {activeSession.input.startupName || activeSession.input.startupIdea}
            </h1>
            {activeSession.isDemo && <Badge tone="warning">DEMO</Badge>}
          </div>
          <p className="mt-1 text-xs text-[#96938A]">
            {activeSession.input.industry || "General"} ·{" "}
            {[activeSession.input.city, activeSession.input.country]
              .filter(Boolean)
              .join(", ")}{" "}
            · Evaluated {formatDate(activeSession.createdAt)}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={handleDownloadPdf}>
            <Download className="h-3.5 w-3.5" /> Download PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportJson}>
            <FileJson className="h-3.5 w-3.5" /> Export JSON
          </Button>
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> Print
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => deleteSessionById(activeSession.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-print flex flex-wrap gap-2 border-b border-[#30302A] pb-3">
        {[
          { id: "summary" as const, label: "Executive & Score" },
          { id: "committee" as const, label: "Investment Committee" },
          { id: "customers" as const, label: "Customer Personas" },
          { id: "technical" as const, label: "Technical & MVP" },
          { id: "swot" as const, label: "SWOT Analysis" },
          { id: "plan" as const, label: "30/90-Day Plan & Experiments" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              tab === t.id
                ? "bg-[#D99A45] text-[#11110F]"
                : "bg-[#1E1E1A] text-[#96938A] hover:text-[#F3F0E8]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SUMMARY & SCORE */}
      {tab === "summary" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Executive Summary</CardTitle>
              <CardDescription>
                {activeSession.report?.businessModelAssessment ?? activeSession.input.shortDescription}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-[#F3F0E8]/90 leading-relaxed">
              {activeSession.report?.executiveSummary ?? activeSession.input.shortDescription}
            </CardContent>
          </Card>

          {score && (
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle>Validation Score: {score.overallScore}/100</CardTitle>
                  <CardDescription>
                    Classification: {score.classification} · Confidence: {score.confidence}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#30302A" />
                        <PolarAngleAxis dataKey="dimension" stroke="#96938A" fontSize={10} />
                        <Radar
                          dataKey="score"
                          stroke="#D99A45"
                          fill="#D99A45"
                          fillOpacity={0.3}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#1E1E1A",
                            borderColor: "#30302A",
                            color: "#F3F0E8",
                            fontSize: "12px",
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="mt-2 text-[11px] text-[#6D6B64]">{score.disclaimer}</p>
                </CardContent>
              </Card>

              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle>Deterministic Scoring Breakdown</CardTitle>
                  <CardDescription>{score.methodologyNote}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {score.dimensions.map((d) => (
                    <div key={d.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F3F0E8]">
                          {d.label} ({d.weightPercent}%)
                        </span>
                        <span className="font-semibold text-[#D99A45]">{d.score}/100</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#252520]">
                        <div
                          className="h-full rounded-full bg-[#D99A45]"
                          style={{ width: `${d.score}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[#96938A]">{d.explanation}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INVESTMENT COMMITTEE */}
      {tab === "committee" && activeSession.committee && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Investment Committee Verdict</CardTitle>
                <Badge
                  tone={
                    activeSession.committee.verdict === "Strong Potential"
                      ? "success"
                      : activeSession.committee.verdict === "Promising but Needs Validation"
                        ? "accent"
                        : "danger"
                  }
                >
                  {activeSession.committee.verdict}
                </Badge>
              </div>
              <CardDescription>
                Confidence: {activeSession.committee.confidenceLevel}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[#F3F0E8]/90">
              <p>{activeSession.committee.committeeSummary}</p>
              <div className="rounded-md border border-[#D99A45]/30 bg-[#D99A45]/10 p-3.5 text-xs">
                <strong className="text-[#D99A45]">Committee Recommendation: </strong>
                {activeSession.committee.recommendation}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-[#8EAD83]">Arguments in Favor</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-[#96938A]">
                  {activeSession.committee.argumentsInFavor.map((a, i) => (
                    <li key={i}>+ {a}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-[#D66F63]">Arguments Against</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-[#96938A]">
                  {activeSession.committee.argumentsAgainst.map((a, i) => (
                    <li key={i}>- {a}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Critical Unresolved Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-[#96938A]">
                  {activeSession.committee.criticalUnresolvedQuestions.map((q, i) => (
                    <li key={i}>? {q}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Conditions for Success</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs text-[#96938A]">
                  {activeSession.committee.conditionsForSuccess.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMER PERSONAS */}
      {tab === "customers" && activeSession.customer && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#D99A45]" />
                <CardTitle>Customer Segments & Willingness to Pay</CardTitle>
              </div>
              <CardDescription>{activeSession.customer.willingnessToPaySummary}</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-[#96938A]">
              {activeSession.customer.overview}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            {activeSession.customer.personas.map((p) => (
              <Card key={p.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{p.name}</CardTitle>
                    <Badge tone="warning" className="capitalize">
                      {p.evidenceType}
                    </Badge>
                  </div>
                  <CardDescription>
                    {p.segment} · Age {p.ageRange} · WTP {formatCurrency(p.willingnessToPayUsd)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <p className="text-[#96938A]">{p.occupation} — {p.context}</p>
                  <div>
                    <strong className="text-[#D66F63]">Pain Points:</strong>
                    <ul className="mt-1 space-y-1 text-[#96938A]">
                      {p.painPoints.map((pt, i) => (
                        <li key={i}>• {pt}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong className="text-[#8EAD83]">Motivations:</strong>
                    <ul className="mt-1 space-y-1 text-[#96938A]">
                      {p.buyingMotivations.map((m, i) => (
                        <li key={i}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                Customer Discovery Interview Questions (Target:{" "}
                {activeSession.customer.recommendedInterviewCount} interviews)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-2 text-xs text-[#F3F0E8]/90">
                {activeSession.customer.interviewQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 4: TECHNICAL & MVP */}
      {tab === "technical" && activeSession.technical && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-5">
                <div className="text-xs text-[#96938A]">Complexity Score</div>
                <div className="mt-1 text-2xl font-bold text-[#D99A45]">
                  {activeSession.technical.complexityScore}/10
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="text-xs text-[#96938A]">MVP Feasibility</div>
                <div className="mt-1 text-2xl font-bold text-[#8EAD83]">
                  {activeSession.technical.mvpFeasibility}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="text-xs text-[#96938A]">Estimated MVP Timeline</div>
                <div className="mt-1 text-2xl font-bold text-[#F3F0E8]">
                  {activeSession.technical.estimatedMvpWeeks} Weeks
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#D99A45]" />
                <CardTitle>Recommended Stack & MVP Architecture</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-[#96938A]">{activeSession.technical.mvpArchitecture}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {activeSession.technical.recommendedStack.map((st, i) => (
                  <div
                    key={i}
                    className="rounded-md border border-[#30302A] bg-[#171714] p-3 text-xs"
                  >
                    <div className="font-semibold text-[#D99A45]">{st.layer}</div>
                    <div className="mt-0.5 font-medium text-[#F3F0E8]">{st.technology}</div>
                    <div className="mt-1 text-[#96938A]">{st.rationale}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 5: SWOT */}
      {tab === "swot" && activeSession.report?.swot && (
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { title: "Strengths", items: activeSession.report.swot.strengths, color: "text-[#8EAD83]", border: "border-[#8EAD83]/30" },
            { title: "Weaknesses", items: activeSession.report.swot.weaknesses, color: "text-[#D7AE66]", border: "border-[#D7AE66]/30" },
            { title: "Opportunities", items: activeSession.report.swot.opportunities, color: "text-[#D99A45]", border: "border-[#D99A45]/30" },
            { title: "Threats", items: activeSession.report.swot.threats, color: "text-[#D66F63]", border: "border-[#D66F63]/30" },
          ].map((quad) => (
            <Card key={quad.title} className={quad.border}>
              <CardHeader>
                <CardTitle className={quad.color}>{quad.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {quad.items.map((item, idx) => (
                  <div key={idx} className="rounded bg-[#171714] p-3 border border-[#30302A]">
                    <div className="font-semibold text-[#F3F0E8]">{item.point}</div>
                    <div className="mt-1 text-[#96938A]">Evidence: {item.evidence}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* TAB 6: 30/90-DAY PLAN & EXPERIMENTS */}
      {tab === "plan" && activeSession.report && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {activeSession.report.actionPlan30Days.map((wk) => (
              <Card key={wk.week}>
                <CardHeader>
                  <CardTitle>
                    Week {wk.week}: {wk.theme}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  {wk.tasks.map((t, i) => (
                    <div key={i} className="rounded border border-[#30302A] bg-[#171714] p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#F3F0E8]">{t.task}</span>
                        <Badge tone={t.priority === "High" ? "danger" : "neutral"}>
                          {t.priority}
                        </Badge>
                      </div>
                      <p className="text-[#96938A]">Outcome: {t.expectedOutcome}</p>
                      <p className="text-[#D99A45]">Metric: {t.metric}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-[#D99A45]" />
                <CardTitle>Customer Validation Experiments</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {activeSession.report.experiments.map((exp) => (
                <div
                  key={exp.id}
                  className="rounded-md border border-[#30302A] bg-[#171714] p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#F3F0E8]">{exp.title}</span>
                    <Badge tone="accent">{exp.status}</Badge>
                  </div>
                  <p className="text-[#96938A]">{exp.hypothesis}</p>
                  <div className="text-[#96938A]">
                    <strong className="text-[#F3F0E8]">Method:</strong> {exp.method}
                  </div>
                  <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-[#D99A45]">
                    <span>Duration: {exp.duration}</span>
                    <span>Success: {exp.successMetric}</span>
                    <span>Est. Cost: {exp.estimatedCost}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>90-Day Execution Roadmap</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              {activeSession.report.roadmap90Days.map((r, i) => (
                <div key={i} className="rounded border border-[#30302A] bg-[#171714] p-4 text-xs">
                  <div className="font-semibold text-[#D99A45]">{r.phase}</div>
                  <div className="text-[#F3F0E8] font-medium mt-0.5">{r.timeframe}</div>
                  <ul className="mt-2 space-y-1 text-[#96938A]">
                    {r.milestones.map((m, j) => (
                      <li key={j} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#8EAD83]" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
