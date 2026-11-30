"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, Settings, Sparkles, XCircle } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
} from "@/components/ui/primitives";

interface ApiStatusResponse {
  activeProvider: "gemini" | "groq";
  llmConfigured: boolean;
  geminiConfigured: boolean;
  groqConfigured: boolean;
  tavilyConfigured: boolean;
  defaultModel: string;
  timestamp: string;
}

interface ConnectionTestResult {
  activeProvider: "gemini" | "groq";
  gemini: { ok: boolean; model: string; message: string } | null;
  groq: { ok: boolean; model: string; message: string } | null;
  tavily: { ok: boolean; message: string } | null;
  testedAt: string;
}

export default function SettingsPage() {
  const { preferences, updatePreferences, pushToast } = useApp();
  const [status, setStatus] = useState<ApiStatusResponse | null>(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setStatus(data);
      })
      .catch(() => {
        // Status is informational only; ignore network errors.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const runConnectionTest = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testTarget: "all" }),
      });
      const data = (await res.json()) as ConnectionTestResult;
      setTestResult(data);
      const activeTest = data.activeProvider === "gemini" ? data.gemini : data.groq;
      pushToast({
        title: "Connection test finished",
        tone: activeTest?.ok ? "success" : "warning",
      });
    } catch (err) {
      pushToast({
        title: "Test failed",
        description: err instanceof Error ? err.message : "Network error",
        tone: "error",
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-[#D99A45]" />
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            API Configuration & Settings
          </h1>
        </div>
        <p className="mt-1 text-sm text-[#96938A]">
          API keys are securely read from server-side environment variables (.env.local) and never exposed to the browser.
        </p>
      </div>

      {/* Active Provider Banner */}
      {status && (
        <div className="rounded-lg border border-[#D99A45]/30 bg-[#D99A45]/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#D99A45]" />
            <span className="font-semibold text-[#F3F0E8]">
              Active LLM Provider: {status.activeProvider.toUpperCase()}
            </span>
            <span className="text-[#96938A]">
              ({status.defaultModel} — {status.activeProvider === "gemini" ? "1M TPM quota" : "Groq on-demand"})
            </span>
          </div>
          <Badge tone={status.llmConfigured ? "success" : "danger"}>
            {status.llmConfigured ? "Ready for Autonomous Research" : "No LLM Configured"}
          </Badge>
        </div>
      )}

      {/* API Status Cards */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>External API Status</CardTitle>
            <CardDescription>
              Gemini API (High TPM), Groq API, and Tavily Search API
            </CardDescription>
          </div>
          <Button variant="primary" size="sm" onClick={runConnectionTest} disabled={testing}>
            <RefreshCw className={`h-3.5 w-3.5 ${testing ? "animate-spin" : ""}`} />
            {testing ? "Testing..." : "Test Live Connections"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {/* Gemini Card */}
            <div
              className={`rounded-md border p-4 space-y-2 ${
                status?.activeProvider === "gemini"
                  ? "border-[#D99A45]/50 bg-[#1E1E1A]"
                  : "border-[#30302A] bg-[#171714]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F3F0E8]">
                  Gemini API {status?.activeProvider === "gemini" && "★"}
                </span>
                {status?.geminiConfigured ? (
                  <Badge tone="success">
                    <CheckCircle2 className="h-3 w-3" /> Configured
                  </Badge>
                ) : (
                  <Badge tone="neutral">
                    <XCircle className="h-3 w-3" /> Optional
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-[#96938A]">
                1,000,000 TPM limit. Model: <code className="text-[#D99A45]">gemini-2.5-flash</code>
              </p>
              {testResult?.gemini && (
                <p
                  className={`text-[11px] ${
                    testResult.gemini.ok ? "text-[#8EAD83]" : "text-[#D66F63]"
                  }`}
                >
                  {testResult.gemini.message}
                </p>
              )}
            </div>

            {/* Groq Card */}
            <div
              className={`rounded-md border p-4 space-y-2 ${
                status?.activeProvider === "groq"
                  ? "border-[#D99A45]/50 bg-[#1E1E1A]"
                  : "border-[#30302A] bg-[#171714]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F3F0E8]">
                  Groq LLM API {status?.activeProvider === "groq" && "★"}
                </span>
                {status?.groqConfigured ? (
                  <Badge tone="success">
                    <CheckCircle2 className="h-3 w-3" /> Configured
                  </Badge>
                ) : (
                  <Badge tone="neutral">
                    <XCircle className="h-3 w-3" /> Optional
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-[#96938A]">
                Fast open-weight inference. Model: <code className="text-[#D99A45]">gpt-oss-120b</code>
              </p>
              {testResult?.groq && (
                <p
                  className={`text-[11px] ${
                    testResult.groq.ok ? "text-[#8EAD83]" : "text-[#D66F63]"
                  }`}
                >
                  {testResult.groq.message}
                </p>
              )}
            </div>

            {/* Tavily Card */}
            <div className="rounded-md border border-[#30302A] bg-[#171714] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F3F0E8]">Tavily Search API</span>
                {status?.tavilyConfigured ? (
                  <Badge tone="success">
                    <CheckCircle2 className="h-3 w-3" /> Configured
                  </Badge>
                ) : (
                  <Badge tone="danger">
                    <XCircle className="h-3 w-3" /> Not Configured
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-[#96938A]">
                Real-time market, competitor, and customer evidence extraction.
              </p>
              {testResult?.tavily && (
                <p
                  className={`text-[11px] ${
                    testResult.tavily.ok ? "text-[#8EAD83]" : "text-[#D66F63]"
                  }`}
                >
                  {testResult.tavily.message}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-md border border-[#30302A] bg-[#11110F] p-4 text-xs">
            <div className="font-semibold text-[#F3F0E8] mb-2">
              Environment Variables Configuration (.env.local)
            </div>
            <pre className="overflow-x-auto font-mono text-[11px] text-[#96938A]">
{`# Gemini API (Recommended: 1M TPM quota, zero rate limits)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
LLM_PROVIDER=gemini

# Tavily Web Search API (Live web evidence)
TAVILY_API_KEY=your_tavily_api_key_here`}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Research Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Research & Workspace Preferences</CardTitle>
          <CardDescription>Saved locally in your browser</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 text-xs">
          <div>
            <label className="mb-1.5 block font-medium text-[#96938A]">
              Tavily Search Depth
            </label>
            <Select
              value={preferences.tavilySearchDepth}
              onChange={(e) =>
                updatePreferences({
                  tavilySearchDepth: e.target.value as "basic" | "advanced",
                })
              }
            >
              <option value="basic">Basic (Fast, lower credit usage)</option>
              <option value="advanced">Advanced (Deeper extraction)</option>
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block font-medium text-[#96938A]">
              Default Target Country
            </label>
            <Select
              value={preferences.defaultCountry}
              onChange={(e) => updatePreferences({ defaultCountry: e.target.value })}
            >
              <option value="India">India</option>
              <option value="United States">United States</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Global">Global</option>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
