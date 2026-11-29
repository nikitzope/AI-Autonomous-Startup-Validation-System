"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Globe, TrendingUp } from "lucide-react";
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
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptySessionState,
} from "@/components/ui/primitives";
import { sanitizeExternalUrl } from "@/lib/utils";

function confidenceTone(c: "verified" | "estimated" | "hypothesis") {
  if (c === "verified") return "success";
  if (c === "estimated") return "accent";
  return "warning";
}

export default function MarketIntelligencePage() {
  const router = useRouter();
  const { activeSession, loadDemoMode } = useApp();

  if (!activeSession || !activeSession.market) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            Market Intelligence
          </h1>
          <p className="mt-1 text-sm text-[#96938A]">
            TAM/SAM/SOM sizing, demand signals, industry trends, and cited web sources.
          </p>
        </div>
        <EmptySessionState
          title="No market intelligence available"
          description="Run a startup validation or activate Demo Mode to inspect market sizing and live research sources."
          onNewValidation={() => router.push("/validation")}
          onLoadDemo={loadDemoMode}
        />
      </div>
    );
  }

  const m = activeSession.market;
  const sizingChart = [
    { name: "TAM", valueUsdM: Math.round(m.tam.valueUsd / 1_000_000) },
    { name: "SAM", valueUsdM: Math.round(m.sam.valueUsd / 1_000_000) },
    { name: "SOM", valueUsdM: Number((m.som.valueUsd / 1_000_000).toFixed(2)) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#D99A45]" />
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
              Market Intelligence
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#96938A]">
            {activeSession.input.startupName || activeSession.input.startupIdea} ·{" "}
            {[activeSession.input.city, activeSession.input.country]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="accent">CAGR ~{m.growthRatePercent}%</Badge>
          <Badge tone={m.confidenceLevel === "High" ? "success" : "warning"}>
            {m.confidenceLevel} Research Confidence
          </Badge>
        </div>
      </div>

      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Market Overview & Target Segment</CardTitle>
          <CardDescription>{m.confidenceNote}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[#F3F0E8]/90 leading-relaxed">
          <p>{m.overview}</p>
          <div className="rounded-md border border-[#30302A] bg-[#171714] p-3.5 text-xs">
            <span className="font-semibold text-[#D99A45]">Target Market: </span>
            <span className="text-[#96938A]">{m.targetMarket}</span>
          </div>
        </CardContent>
      </Card>

      {/* TAM / SAM / SOM */}
      <div className="grid gap-4 md:grid-cols-3">
        {[m.tam, m.sam, m.som].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#96938A]">
                  {item.label}
                </span>
                <Badge tone={confidenceTone(item.confidence)} className="capitalize">
                  {item.confidence}
                </Badge>
              </div>
              <div className="text-2xl font-bold text-[#D99A45]">
                {item.displayValue}
              </div>
              <p className="text-xs text-[#96938A] leading-relaxed">
                {item.methodology}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart + Demand Signals */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Market Funnel ($ Millions USD)</CardTitle>
            <CardDescription>Log-aware visual comparison of TAM, SAM, and SOM</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sizingChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30302A" vertical={false} />
                  <XAxis dataKey="name" stroke="#96938A" fontSize={12} />
                  <YAxis stroke="#96938A" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1E1E1A",
                      borderColor: "#30302A",
                      color: "#F3F0E8",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="valueUsdM" name="USD ($M)" fill="#D99A45" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Demand Signals & Market Opportunity</CardTitle>
            <CardDescription>{m.marketOpportunity}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {m.demandSignals.map((sig, i) => (
              <div
                key={i}
                className="flex items-start justify-between gap-3 rounded-md border border-[#30302A] bg-[#171714] p-3"
              >
                <div className="flex items-start gap-2.5">
                  <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#8EAD83]" />
                  <span className="text-xs text-[#F3F0E8]">{sig.signal}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge tone={sig.strength === "High" ? "success" : "neutral"}>
                    {sig.strength}
                  </Badge>
                  <Badge tone={confidenceTone(sig.confidence)} className="capitalize">
                    {sig.confidence}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Growth Factors, Trends, Barriers */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Growth Drivers</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs text-[#96938A]">
              {m.growthFactors.map((g, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#8EAD83]">•</span>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Industry Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs text-[#96938A]">
              {m.marketTrends.map((t, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#D99A45]">•</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Market Barriers</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs text-[#96938A]">
              {m.marketBarriers.map((b, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#D66F63]">•</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Research Sources */}
      <Card>
        <CardHeader>
          <CardTitle>Research Sources & Evidence ({activeSession.sources.length})</CardTitle>
          <CardDescription>
            Sources retrieved via Tavily Search API during this validation session
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeSession.sources.length === 0 ? (
            <p className="text-xs text-[#6D6B64]">
              No live web sources attached. Findings above are labeled as estimated or hypothesis.
            </p>
          ) : (
            <div className="space-y-3">
              {activeSession.sources.map((src) => {
                const safeUrl = sanitizeExternalUrl(src.url);
                return (
                  <div
                    key={src.id}
                    className="rounded-md border border-[#30302A] bg-[#171714] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge tone="neutral" className="uppercase">
                          {src.queryCategory}
                        </Badge>
                        <span className="text-xs font-semibold text-[#F3F0E8]">
                          {src.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#6D6B64]">
                        {src.domain} · {src.researchDate}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#96938A]">{src.excerpt}</p>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#D99A45] hover:underline"
                      >
                        {safeUrl} <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
