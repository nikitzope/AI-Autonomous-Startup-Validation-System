"use client";

import React, { useState } from "react";
import { Sparkles, Check, ArrowRight, ArrowLeft, Play } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { EXAMPLE_STARTUP_IDEAS } from "@/lib/demo/demo-data";
import type { StartupInput, StartupStage } from "@/types/validation";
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
  Textarea,
} from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

const STAGES: StartupStage[] = ["Idea", "Research", "Prototype", "MVP", "Early traction"];
const COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Singapore",
  "United Arab Emirates",
  "Germany",
  "Australia",
  "Global",
];

export default function NewValidationPage() {
  const { startValidation, liveValidation, loadDemoMode } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<StartupInput>({
    startupName: "",
    startupIdea: "",
    shortDescription: "",
    industry: "",
    targetAudience: "",
    country: "India",
    city: "",
    businessModel: "",
    estimatedInitialInvestment: 15000,
    preferredPricing: 19,
    currentStage: "Idea",
  });

  const applyExample = (example: StartupInput) => {
    setForm({ ...example });
    setError(null);
  };

  const handleNext = () => {
    if (step === 1) {
      if (form.startupIdea.trim().length < 5) {
        setError("Please enter a startup idea (at least 5 characters).");
        return;
      }
      if (form.shortDescription.trim().length < 15) {
        setError("Please provide a short business description (at least 15 characters).");
        return;
      }
    }
    setError(null);
    setStep((prev) => (prev === 1 ? 2 : 3));
  };

  const handleSubmit = async () => {
    setError(null);
    await startValidation(form);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            New Startup Validation
          </h1>
          <p className="mt-1 text-sm text-[#96938A]">
            Submit your venture concept to trigger Tavily web research and 8-agent autonomous analysis.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={loadDemoMode}>
          <Sparkles className="h-3.5 w-3.5 text-[#D99A45]" />
          Load Demo Mode Instead
        </Button>
      </div>

      {/* Example Startup Ideas */}
      <Card>
        <CardHeader>
          <CardTitle>Quick-Fill Example Startup Ideas</CardTitle>
          <CardDescription>
            Click any example to populate the validation form for testing or demonstration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {EXAMPLE_STARTUP_IDEAS.map((ex) => (
              <button
                key={ex.startupName}
                type="button"
                onClick={() => applyExample(ex)}
                className="rounded-md border border-[#30302A] bg-[#171714] p-3 text-left transition-colors hover:border-[#D99A45]/60 hover:bg-[#252520] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F3F0E8]">
                    {ex.startupName}
                  </span>
                  <Badge tone="neutral">{ex.country}</Badge>
                </div>
                <p className="mt-1 text-xs text-[#96938A] line-clamp-2">
                  {ex.startupIdea}
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Stepper */}
      <div className="flex items-center gap-2 text-xs">
        {[
          { num: 1, label: "1. Core Concept" },
          { num: 2, label: "2. Market & Economics" },
          { num: 3, label: "3. Review & Launch" },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num as 1 | 2 | 3)}
            className={`flex-1 rounded-md border px-3 py-2 font-medium transition-colors cursor-pointer ${
              step === s.num
                ? "border-[#D99A45] bg-[#D99A45]/15 text-[#D99A45]"
                : step > s.num
                  ? "border-[#8EAD83]/40 bg-[#8EAD83]/10 text-[#8EAD83]"
                  : "border-[#30302A] bg-[#1E1E1A] text-[#96938A]"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-md border border-[#D66F63]/40 bg-[#D66F63]/10 px-4 py-3 text-xs text-[#D66F63]">
          {error}
        </div>
      )}

      {/* Step 1: Core Concept */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Core Startup Concept</CardTitle>
            <CardDescription>Required fields are marked with *</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  Startup Name (Optional)
                </label>
                <Input
                  placeholder="e.g., KhaanaSave"
                  value={form.startupName}
                  onChange={(e) => setForm({ ...form, startupName: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  Industry (Optional)
                </label>
                <Input
                  placeholder="e.g., FoodTech & Sustainability"
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#F3F0E8]">
                Startup Idea *
              </label>
              <Input
                placeholder="e.g., AI-powered food waste marketplace connecting bakeries with students"
                value={form.startupIdea}
                onChange={(e) => setForm({ ...form, startupIdea: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#F3F0E8]">
                Short Business Description *
              </label>
              <Textarea
                rows={4}
                placeholder="Describe the problem, your solution, how it creates value, and who pays..."
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              />
            </div>

            <div className="flex justify-end">
              <Button onClick={handleNext}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Market & Economics */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Target Market, Location & Economics</CardTitle>
            <CardDescription>
              Helps Tavily target regional research and calibrate financial assumptions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  Target Country
                </label>
                <Select
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  City / Region (Optional)
                </label>
                <Input
                  placeholder="e.g., Indore, Austin, London"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  Target Audience
                </label>
                <Input
                  placeholder="e.g., College students & local bakeries"
                  value={form.targetAudience}
                  onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  Current Stage
                </label>
                <Select
                  value={form.currentStage}
                  onChange={(e) =>
                    setForm({ ...form, currentStage: e.target.value as StartupStage })
                  }
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  Business Model
                </label>
                <Input
                  placeholder="e.g., SaaS Subscription"
                  value={form.businessModel}
                  onChange={(e) => setForm({ ...form, businessModel: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  Initial Investment (USD)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={form.estimatedInitialInvestment}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      estimatedInitialInvestment: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#96938A]">
                  Preferred Pricing (USD)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={form.preferredPricing}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      preferredPricing: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <Button variant="secondary" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button onClick={handleNext}>
                Review Summary <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review & Launch */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Validation Submission Summary</CardTitle>
            <CardDescription>
              Verify details before launching the autonomous multi-agent workflow
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 rounded-md border border-[#30302A] bg-[#171714] p-4 sm:grid-cols-2 text-xs">
              <div>
                <span className="text-[#6D6B64]">Startup Name</span>
                <p className="mt-0.5 font-medium text-[#F3F0E8]">
                  {form.startupName || "Unnamed Venture"}
                </p>
              </div>
              <div>
                <span className="text-[#6D6B64]">Location & Stage</span>
                <p className="mt-0.5 font-medium text-[#F3F0E8]">
                  {[form.city, form.country].filter(Boolean).join(", ")} · {form.currentStage}
                </p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[#6D6B64]">Startup Idea</span>
                <p className="mt-0.5 font-medium text-[#F3F0E8]">{form.startupIdea}</p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[#6D6B64]">Business Description</span>
                <p className="mt-0.5 text-[#96938A]">{form.shortDescription}</p>
              </div>
              <div>
                <span className="text-[#6D6B64]">Estimated Investment</span>
                <p className="mt-0.5 font-medium text-[#F3F0E8]">
                  {formatCurrency(form.estimatedInitialInvestment)}
                </p>
              </div>
              <div>
                <span className="text-[#6D6B64]">Target Pricing</span>
                <p className="mt-0.5 font-medium text-[#F3F0E8]">
                  {formatCurrency(form.preferredPricing)}
                </p>
              </div>
            </div>

            <div className="rounded-md border border-[#D99A45]/25 bg-[#D99A45]/10 p-3.5 text-xs text-[#F3F0E8]">
              <div className="flex items-center gap-2 font-semibold text-[#D99A45]">
                <Check className="h-4 w-4" />
                5-Stage Autonomous Orchestration Pipeline
              </div>
              <p className="mt-1 text-[#96938A]">
                1. Tavily Web Research → 2. Market, Competitor & Customer Agents → 3. Financial, Technical & Risk Agents → 4. Investment Committee & Deterministic Scoring → 5. Final Report Synthesis.
              </p>
            </div>

            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button
                variant="primary"
                size="lg"
                disabled={liveValidation.isRunning}
                onClick={handleSubmit}
              >
                <Play className="h-4 w-4" />
                Start Autonomous Validation
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
