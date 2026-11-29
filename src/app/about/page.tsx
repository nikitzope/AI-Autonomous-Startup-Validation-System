"use client";

import React from "react";
import Link from "next/link";
import { Cpu, Database, Globe, Info, ShieldCheck } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/primitives";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Info className="h-5 w-5 text-[#D99A45]" />
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            About StartAnalyze
          </h1>
        </div>
        <p className="mt-1 text-sm text-[#96938A]">
          AI Autonomous Startup Validation & Intelligence System
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Architecture</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 text-xs text-[#96938A]">
          <div className="rounded border border-[#30302A] bg-[#171714] p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-[#F3F0E8]">
              <Cpu className="h-4 w-4 text-[#D99A45]" /> 8-Agent Orchestration
            </div>
            <p>
              Coordinates Tavily Web Research, Market, Competitor, Customer, Financial, Technical, Risk, Investment Committee, and Final Report agents with real-time SSE streaming.
            </p>
          </div>
          <div className="rounded border border-[#30302A] bg-[#171714] p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-[#F3F0E8]">
              <Globe className="h-4 w-4 text-[#D99A45]" /> Evidence-First Research
            </div>
            <p>
              Uses Tavily Search API for live web citations and Groq (openai/gpt-oss-120b) for structured Zod-validated synthesis. Unverified estimates are explicitly labeled.
            </p>
          </div>
          <div className="rounded border border-[#30302A] bg-[#171714] p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-[#F3F0E8]">
              <ShieldCheck className="h-4 w-4 text-[#D99A45]" /> Deterministic Scoring & Math
            </div>
            <p>
              Both the 0–100 Startup Validation Score and 24-month 3-scenario financial projections are computed deterministically in TypeScript—never arbitrarily invented by the LLM.
            </p>
          </div>
          <div className="rounded border border-[#30302A] bg-[#171714] p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-[#F3F0E8]">
              <Database className="h-4 w-4 text-[#D99A45]" /> Database-Free Persistence
            </div>
            <p>
              100% browser localStorage persistence with JSON import/export, session management, and PDF report generation via jsPDF.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Link href="/validation">
          <Button variant="primary">Start a New Validation</Button>
        </Link>
        <Link href="/settings">
          <Button variant="secondary">Check API Configuration</Button>
        </Link>
      </div>
    </div>
  );
}
