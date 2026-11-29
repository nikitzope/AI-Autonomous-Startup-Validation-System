"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  FileText,
  Layers,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/app-provider";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptySessionState,
  Skeleton,
} from "@/components/ui/primitives";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const {
    hydrated,
    sessions,
    activeSession,
    activityLog,
    selectSession,
    loadDemoMode,
  } = useApp();

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  const totalEvaluated = sessions.length;
  const scoredSessions = sessions.filter((s) => typeof s.score?.overallScore === "number");
  const avgScore =
    scoredSessions.length > 0
      ? Math.round(
          scoredSessions.reduce((sum, s) => sum + (s.score?.overallScore ?? 0), 0) /
            scoredSessions.length
        )
      : 0;
  const highPotentialCount = scoredSessions.filter(
    (s) => (s.score?.overallScore ?? 0) >= 65
  ).length;
  const reportsCount = sessions.filter((s) => Boolean(s.report)).length;

  const scoreChartData = sessions
    .slice(0, 8)
    .reverse()
    .map((s) => ({
      name: (s.input.startupName || s.input.startupIdea).slice(0, 14),
      score: s.score?.overallScore ?? 0,
    }));

  const radarData =
    activeSession?.score?.dimensions.map((d) => ({
      dimension: d.label.replace(" Feasibility", "").replace(" Advantage", ""),
      score: d.score,
    })) ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Welcome Section */}
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#30302A] bg-[#171714] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#D99A45]">
            <Sparkles className="h-3.5 w-3.5" />
            Autonomous Startup Intelligence
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            Startup Intelligence Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#96938A]">
            Evaluate ideas, uncover opportunities and make smarter startup decisions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/validation">
            <Button variant="primary">
              <Plus className="h-4 w-4" />
              + New Validation
            </Button>
          </Link>
          <Link href="/startups">
            <Button variant="secondary">View Previous Analyses</Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#96938A]">
              <span>Startups Evaluated</span>
              <Layers className="h-4 w-4 text-[#D99A45]" />
            </div>
            <div className="mt-2 text-2xl font-semibold text-[#F3F0E8]">
              {totalEvaluated}
            </div>
            <p className="mt-1 text-xs text-[#6D6B64]">
              Saved in local browser storage
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#96938A]">
              <span>Average Validation Score</span>
              <BarChart3 className="h-4 w-4 text-[#D99A45]" />
            </div>
            <div className="mt-2 text-2xl font-semibold text-[#F3F0E8]">
              {scoredSessions.length > 0 ? `${avgScore}/100` : "—"}
            </div>
            <p className="mt-1 text-xs text-[#6D6B64]">
              Across {scoredSessions.length} scored session{scoredSessions.length === 1 ? "" : "s"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#96938A]">
              <span>High-Potential Ideas</span>
              <TrendingUp className="h-4 w-4 text-[#8EAD83]" />
            </div>
            <div className="mt-2 text-2xl font-semibold text-[#8EAD83]">
              {highPotentialCount}
            </div>
            <p className="mt-1 text-xs text-[#6D6B64]">Score ≥ 65 (Promising+)</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#96938A]">
              <span>Reports Generated</span>
              <FileText className="h-4 w-4 text-[#D7AE66]" />
            </div>
            <div className="mt-2 text-2xl font-semibold text-[#F3F0E8]">
              {reportsCount}
            </div>
            <p className="mt-1 text-xs text-[#6D6B64]">Ready for PDF & JSON export</p>
          </CardContent>
        </Card>
      </div>

      {sessions.length === 0 ? (
        <EmptySessionState
          title="No startup validations saved yet"
          description="Launch an autonomous multi-agent validation with live Tavily web research & Groq reasoning, or explore our pre-generated Indore Food Waste Marketplace demo."
          onNewValidation={() => router.push("/validation")}
          onLoadDemo={loadDemoMode}
        />
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Historical Validation Scores</CardTitle>
                <CardDescription>
                  Deterministic 0–100 validation scores from saved sessions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scoreChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#30302A" vertical={false} />
                      <XAxis dataKey="name" stroke="#96938A" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="#96938A" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1E1E1A",
                          borderColor: "#30302A",
                          color: "#F3F0E8",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="score" fill="#D99A45" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>
                  Active Dimension Profile
                  {activeSession?.input.startupName ? ` — ${activeSession.input.startupName}` : ""}
                </CardTitle>
                <CardDescription>
                  Weighted scoring breakdown across 6 dimensions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {radarData.length > 0 ? (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#30302A" />
                        <PolarAngleAxis dataKey="dimension" stroke="#96938A" fontSize={10} />
                        <Radar
                          name="Score"
                          dataKey="score"
                          stroke="#D99A45"
                          fill="#D99A45"
                          fillOpacity={0.28}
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
                ) : (
                  <div className="flex h-64 items-center justify-center text-xs text-[#6D6B64]">
                    Score breakdown unavailable for active session.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Validations + Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-8">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Startup Validations</CardTitle>
                  <CardDescription>Click any session to inspect its report</CardDescription>
                </div>
                <Link href="/startups">
                  <Button variant="ghost" size="sm">
                    View All <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#30302A] bg-[#171714] text-[#96938A]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Startup</th>
                        <th className="px-4 py-3 font-medium">Industry</th>
                        <th className="px-4 py-3 font-medium">Date</th>
                        <th className="px-4 py-3 font-medium">Score</th>
                        <th className="px-4 py-3 font-medium">Verdict</th>
                        <th className="px-4 py-3 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#30302A]">
                      {sessions.slice(0, 6).map((s) => {
                        const score = s.score?.overallScore ?? 0;
                        const tone =
                          score >= 80
                            ? "success"
                            : score >= 65
                              ? "accent"
                              : score >= 50
                                ? "warning"
                                : "danger";
                        return (
                          <tr key={s.id} className="hover:bg-[#252520]/60 transition-colors">
                            <td className="px-4 py-3 font-medium text-[#F3F0E8]">
                              {s.input.startupName || s.input.startupIdea}
                              {s.isDemo && (
                                <Badge tone="warning" className="ml-2">
                                  DEMO
                                </Badge>
                              )}
                            </td>
                            <td className="px-4 py-3 text-[#96938A]">
                              {s.input.industry || "General"}
                            </td>
                            <td className="px-4 py-3 text-[#96938A]">
                              {formatDate(s.createdAt)}
                            </td>
                            <td className="px-4 py-3">
                              <Badge tone={tone}>{score}/100</Badge>
                            </td>
                            <td className="px-4 py-3 text-[#96938A]">
                              {s.committee?.verdict ?? s.score?.classification ?? "—"}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  selectSession(s.id);
                                  router.push("/reports");
                                }}
                              >
                                Open Report
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Actual actions recorded in this browser</CardDescription>
              </CardHeader>
              <CardContent>
                {activityLog.length === 0 ? (
                  <p className="text-xs text-[#6D6B64]">No activity recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {activityLog.slice(0, 6).map((act) => (
                      <div
                        key={act.id}
                        className="flex items-start gap-2.5 border-b border-[#30302A]/60 pb-2.5 last:border-0 last:pb-0"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D99A45]" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#F3F0E8]">{act.title}</p>
                          <p className="text-[11px] text-[#96938A] line-clamp-2">
                            {act.description}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#6D6B64]">
                            {formatDateTime(act.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/validation" className="block">
              <div className="rounded-md border border-[#30302A] bg-[#171714] p-4 hover:border-[#D99A45]/50 transition-colors">
                <Plus className="h-4 w-4 text-[#D99A45]" />
                <div className="mt-2 text-sm font-medium text-[#F3F0E8]">
                  Validate a New Idea
                </div>
                <div className="mt-0.5 text-xs text-[#96938A]">
                  Run 8-agent autonomous research
                </div>
              </div>
            </Link>
            <Link href="/reports" className="block">
              <div className="rounded-md border border-[#30302A] bg-[#171714] p-4 hover:border-[#D99A45]/50 transition-colors">
                <FileText className="h-4 w-4 text-[#D99A45]" />
                <div className="mt-2 text-sm font-medium text-[#F3F0E8]">View Reports</div>
                <div className="mt-0.5 text-xs text-[#96938A]">
                  Inspect SWOT, roadmap & export PDF
                </div>
              </div>
            </Link>
            <Link href="/financials" className="block">
              <div className="rounded-md border border-[#30302A] bg-[#171714] p-4 hover:border-[#D99A45]/50 transition-colors">
                <Calculator className="h-4 w-4 text-[#D99A45]" />
                <div className="mt-2 text-sm font-medium text-[#F3F0E8]">
                  Open Financial Simulator
                </div>
                <div className="mt-0.5 text-xs text-[#96938A]">
                  Test pricing, churn & break-even
                </div>
              </div>
            </Link>
            <Link href="/competitors" className="block">
              <div className="rounded-md border border-[#30302A] bg-[#171714] p-4 hover:border-[#D99A45]/50 transition-colors">
                <BarChart3 className="h-4 w-4 text-[#D99A45]" />
                <div className="mt-2 text-sm font-medium text-[#F3F0E8]">
                  Compare Competitors
                </div>
                <div className="mt-0.5 text-xs text-[#96938A]">
                  Explore positioning & feature gaps
                </div>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
