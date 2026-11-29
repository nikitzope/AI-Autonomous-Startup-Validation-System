"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  StopCircle,
  XCircle,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import type { AgentStatus } from "@/types/validation";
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
import { formatDateTime } from "@/lib/utils";

function statusTone(status: AgentStatus) {
  switch (status) {
    case "completed":
      return "success";
    case "running":
    case "retrying":
      return "accent";
    case "failed":
      return "danger";
    default:
      return "neutral";
  }
}

function StatusIcon({ status }: { status: AgentStatus }) {
  if (status === "completed") return <CheckCircle2 className="h-4 w-4 text-[#8EAD83]" />;
  if (status === "running" || status === "retrying")
    return <Loader2 className="h-4 w-4 text-[#D99A45] animate-spin" />;
  if (status === "failed") return <XCircle className="h-4 w-4 text-[#D66F63]" />;
  return <Clock className="h-4 w-4 text-[#6D6B64]" />;
}

export default function AgentActivityPage() {
  const router = useRouter();
  const { liveValidation, activeSession, cancelValidation, loadDemoMode } = useApp();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const isLive = liveValidation.isRunning || liveValidation.agentStates.length > 0;
  const agentStates = isLive
    ? liveValidation.agentStates
    : activeSession?.agentStates ?? [];

  const completedCount = agentStates.filter((a) => a.status === "completed").length;
  const failedCount = agentStates.filter((a) => a.status === "failed").length;
  const runningCount = agentStates.filter(
    (a) => a.status === "running" || a.status === "retrying"
  ).length;
  const progressPct =
    agentStates.length > 0
      ? Math.round(((completedCount + failedCount) / agentStates.length) * 100)
      : 0;

  if (agentStates.length === 0 && !liveValidation.isRunning) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            Live Agent Activity
          </h1>
          <p className="mt-1 text-sm text-[#96938A]">
            Real-time multi-agent orchestration status, logs, and execution stages.
          </p>
        </div>
        <EmptySessionState
          title="No active or saved agent execution trace"
          description="Start a new autonomous validation to watch all 9 specialized stages execute in real time via Server-Sent Events."
          onNewValidation={() => router.push("/validation")}
          onLoadDemo={loadDemoMode}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#D99A45]" />
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
              Agent Orchestration Monitor
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#96938A]">
            {liveValidation.isRunning
              ? `Stage ${liveValidation.currentStage}/5: ${liveValidation.stageLabel}`
              : activeSession
                ? `Execution trace for ${activeSession.input.startupName || activeSession.input.startupIdea}`
                : liveValidation.stageLabel}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {liveValidation.isRunning ? (
            <Button variant="danger" onClick={cancelValidation}>
              <StopCircle className="h-4 w-4" /> Cancel Validation
            </Button>
          ) : (
            <Link href="/reports">
              <Button variant="primary">View Final Report</Button>
            </Link>
          )}
        </div>
      </div>

      {liveValidation.error && (
        <div className="flex items-start gap-3 rounded-lg border border-[#D66F63]/40 bg-[#D66F63]/10 p-4 text-xs text-[#D66F63]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Execution Error</p>
            <p className="mt-0.5 text-[#F3F0E8]/80">{liveValidation.error}</p>
          </div>
        </div>
      )}

      {/* Progress Overview */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4">
              <span className="font-semibold text-[#F3F0E8]">
                Overall Progress: {progressPct}%
              </span>
              <span className="text-[#8EAD83]">Completed: {completedCount}</span>
              <span className="text-[#D99A45]">Running: {runningCount}</span>
              <span className="text-[#D66F63]">Failed: {failedCount}</span>
            </div>
            <span className="text-[#96938A]">
              {agentStates.length} workflow nodes
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#252520]">
            <div
              className="h-full bg-[#D99A45] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Agent Nodes Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {agentStates.map((agent) => {
          const isOpen = expanded[agent.id] ?? agent.status === "running";
          return (
            <Card
              key={agent.id}
              className={
                agent.status === "running"
                  ? "border-[#D99A45]/60"
                  : agent.status === "failed"
                    ? "border-[#D66F63]/50"
                    : ""
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusIcon status={agent.status} />
                    <div>
                      <CardTitle>{agent.name}</CardTitle>
                      <CardDescription>
                        Stage {agent.stage} · {agent.role}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge tone={statusTone(agent.status)} className="capitalize">
                    {agent.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-3 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-[#96938A]">
                  <span>
                    {agent.durationMs
                      ? `Duration: ${(agent.durationMs / 1000).toFixed(1)}s`
                      : agent.startedAt
                        ? `Started: ${formatDateTime(agent.startedAt)}`
                        : "Waiting in queue"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => ({ ...prev, [agent.id]: !isOpen }))
                    }
                    className="inline-flex items-center gap-1 text-[#D99A45] hover:underline cursor-pointer"
                  >
                    Logs ({agent.logs.length})
                    {isOpen ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </button>
                </div>

                {agent.error && (
                  <p className="rounded border border-[#D66F63]/30 bg-[#D66F63]/10 p-2 text-[11px] text-[#D66F63]">
                    {agent.error}
                  </p>
                )}

                {isOpen && (
                  <div className="max-h-40 overflow-y-auto rounded border border-[#30302A] bg-[#11110F] p-2.5 space-y-1.5 font-mono text-[11px]">
                    {agent.logs.length === 0 ? (
                      <span className="text-[#6D6B64]">No log entries yet.</span>
                    ) : (
                      agent.logs.map((log, idx) => (
                        <div key={idx} className="leading-relaxed">
                          <span className="text-[#6D6B64]">
                            [{formatDateTime(log.timestamp).split(",")[1]?.trim() ?? ""}]
                          </span>{" "}
                          <span
                            className={
                              log.level === "error"
                                ? "text-[#D66F63]"
                                : log.level === "warn"
                                  ? "text-[#D7AE66]"
                                  : log.level === "success"
                                    ? "text-[#8EAD83]"
                                    : "text-[#F3F0E8]"
                            }
                          >
                            {log.message}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
