"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Swords } from "lucide-react";
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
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
  Select,
} from "@/components/ui/primitives";
import { sanitizeExternalUrl } from "@/lib/utils";

export default function CompetitorAnalysisPage() {
  const router = useRouter();
  const { activeSession, loadDemoMode } = useApp();
  const [typeFilter, setTypeFilter] = useState<"ALL" | "Direct" | "Indirect" | "Substitute">("ALL");

  if (!activeSession || !activeSession.competitors) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            Competitor Analysis
          </h1>
          <p className="mt-1 text-sm text-[#96938A]">
            Competitive landscape, pricing matrix, positioning, and differentiation gaps.
          </p>
        </div>
        <EmptySessionState
          title="No competitor analysis available"
          description="Run a validation or activate Demo Mode to inspect direct, indirect, and substitute competitors."
          onNewValidation={() => router.push("/validation")}
          onLoadDemo={loadDemoMode}
        />
      </div>
    );
  }

  const comp = activeSession.competitors;
  const filtered = comp.competitors.filter(
    (c) => typeFilter === "ALL" || c.type === typeFilter
  );

  const scatterData = filtered.map((c) => ({
    name: c.name,
    x: c.positioningX,
    y: c.positioningY,
    z: 100,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Swords className="h-5 w-5 text-[#D99A45]" />
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
              Competitor Analysis
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#96938A]">
            {activeSession.input.startupName || activeSession.input.startupIdea}
          </p>
        </div>

        <Select
          className="w-44"
          value={typeFilter}
          onChange={(e) =>
            setTypeFilter(e.target.value as "ALL" | "Direct" | "Indirect" | "Substitute")
          }
        >
          <option value="ALL">All Types ({comp.competitors.length})</option>
          <option value="Direct">Direct Only</option>
          <option value="Indirect">Indirect Only</option>
          <option value="Substitute">Substitutes Only</option>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Competitive Landscape & Moat Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[#F3F0E8]/90">
          <p>{comp.overview}</p>
          <div className="rounded-md border border-[#30302A] bg-[#171714] p-3.5 text-xs text-[#96938A]">
            <strong className="text-[#D99A45]">Moat Assessment: </strong>
            {comp.competitiveMoatAssessment}
          </div>
        </CardContent>
      </Card>

      {/* Positioning Chart + Gaps */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Competitive Positioning Map</CardTitle>
            <CardDescription>
              X: Price Accessibility (0=Enterprise, 100=Low-cost) · Y: Feature Specialization (0–100)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30302A" />
                  <XAxis type="number" dataKey="x" name="Accessibility" domain={[0, 100]} stroke="#96938A" fontSize={11} />
                  <YAxis type="number" dataKey="y" name="Specialization" domain={[0, 100]} stroke="#96938A" fontSize={11} />
                  <ZAxis type="number" dataKey="z" range={[120, 220]} />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    contentStyle={{
                      backgroundColor: "#1E1E1A",
                      borderColor: "#30302A",
                      color: "#F3F0E8",
                      fontSize: "12px",
                    }}
                  />
                  <Scatter name="Competitors" data={scatterData} fill="#D99A45" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Differentiation & Underserved Segments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div>
              <h4 className="font-semibold text-[#D99A45] mb-2">
                Differentiation Opportunities
              </h4>
              <ul className="space-y-1.5 text-[#96938A]">
                {comp.differentiationOpportunities.map((d, i) => (
                  <li key={i}>• {d}</li>
                ))}
              </ul>
            </div>
            <div className="border-t border-[#30302A] pt-3">
              <h4 className="font-semibold text-[#8EAD83] mb-2">
                Underserved Market Segments
              </h4>
              <ul className="space-y-1.5 text-[#96938A]">
                {comp.underservedSegments.map((u, i) => (
                  <li key={i}>• {u}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Competitor Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Competitor Comparison Matrix</CardTitle>
          <CardDescription>
            Unverified pricing is explicitly marked rather than fabricated
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#30302A] bg-[#171714] text-[#96938A]">
                <tr>
                  <th className="px-4 py-3 font-medium">Competitor</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Pricing</th>
                  <th className="px-4 py-3 font-medium">Key Features</th>
                  <th className="px-4 py-3 font-medium">Strengths</th>
                  <th className="px-4 py-3 font-medium">Weaknesses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#30302A]">
                {filtered.map((c, idx) => {
                  const safeUrl = c.websiteUrl ? sanitizeExternalUrl(c.websiteUrl) : null;
                  return (
                    <tr key={idx} className="align-top hover:bg-[#252520]/50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#F3F0E8]">{c.name}</div>
                        <p className="mt-1 text-[11px] text-[#96938A] max-w-xs">
                          {c.description}
                        </p>
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#D99A45] hover:underline"
                          >
                            Website <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={c.type === "Direct" ? "danger" : c.type === "Indirect" ? "warning" : "neutral"}>
                          {c.type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-[#F3F0E8]">{c.pricingInfo}</div>
                        <Badge
                          tone={c.pricingVerified ? "success" : "neutral"}
                          className="mt-1"
                        >
                          {c.pricingVerified ? "Verified" : "Unverified"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[#96938A]">
                        <ul className="space-y-0.5">
                          {c.features.slice(0, 3).map((f, i) => (
                            <li key={i}>• {f}</li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-3 text-[#8EAD83]">
                        <ul className="space-y-0.5">
                          {c.strengths.slice(0, 2).map((s, i) => (
                            <li key={i}>+ {s}</li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-3 text-[#D66F63]">
                        <ul className="space-y-0.5">
                          {c.weaknesses.slice(0, 2).map((w, i) => (
                            <li key={i}>- {w}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
