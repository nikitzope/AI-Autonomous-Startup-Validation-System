"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Copy,
  Download,
  Edit2,
  ExternalLink,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { exportSessionAsJson } from "@/lib/storage/local-storage";
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptySessionState,
  Input,
  Select,
} from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export default function MyStartupsPage() {
  const router = useRouter();
  const {
    sessions,
    selectSession,
    deleteSessionById,
    renameSessionById,
    duplicateSessionById,
    importSessionJson,
    clearHistory,
    loadDemoMode,
  } = useApp();

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "score" | "name">("date");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = sessions
    .filter((s) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        s.input.startupName.toLowerCase().includes(q) ||
        s.input.startupIdea.toLowerCase().includes(q) ||
        s.input.industry.toLowerCase().includes(q) ||
        s.input.country.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === "score") {
        return (b.score?.overallScore ?? 0) - (a.score?.overallScore ?? 0);
      }
      if (sortBy === "name") {
        return (a.input.startupName || a.input.startupIdea).localeCompare(
          b.input.startupName || b.input.startupIdea
        );
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const handleExport = (id: string) => {
    const s = sessions.find((item) => item.id === id);
    if (!s) return;
    const blob = new Blob([exportSessionAsJson(s)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(s.input.startupName || "startanalyze").toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    importSessionJson(text);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F0E8]">
            My Startups
          </h1>
          <p className="mt-1 text-sm text-[#96938A]">
            Manage saved startup validations stored locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" /> Import JSON
          </Button>
          {sessions.length > 0 && (
            <>
              {confirmClear ? (
                <div className="flex items-center gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      clearHistory();
                      setConfirmClear(false);
                    }}
                  >
                    Confirm Clear All
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmClear(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmClear(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear History
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {sessions.length === 0 ? (
        <EmptySessionState
          title="No saved startups"
          description="Your validated startup concepts and imported JSON reports will appear here."
          onNewValidation={() => router.push("/validation")}
          onLoadDemo={loadDemoMode}
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6D6B64]" />
              <Input
                className="pl-9"
                placeholder="Search by startup name, idea, industry, or country..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Select
              className="sm:w-48"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "date" | "score" | "name")}
            >
              <option value="date">Sort by Latest</option>
              <option value="score">Sort by Score</option>
              <option value="name">Sort by Name</option>
            </Select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((s) => {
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
                <Card key={s.id}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {renamingId === s.id ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={renameText}
                              onChange={(e) => setRenameText(e.target.value)}
                              className="h-8 text-xs"
                            />
                            <Button
                              size="sm"
                              onClick={() => {
                                renameSessionById(s.id, renameText);
                                setRenamingId(null);
                              }}
                            >
                              Save
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <h3 className="truncate text-base font-semibold text-[#F3F0E8]">
                              {s.input.startupName || s.input.startupIdea}
                            </h3>
                            {s.isDemo && <Badge tone="warning">DEMO</Badge>}
                          </div>
                        )}
                        <p className="mt-0.5 text-xs text-[#96938A]">
                          {s.input.industry || "General"} ·{" "}
                          {[s.input.city, s.input.country].filter(Boolean).join(", ")} ·{" "}
                          {formatDate(s.createdAt)}
                        </p>
                      </div>
                      <Badge tone={tone}>{score}/100</Badge>
                    </div>

                    <p className="text-xs text-[#96938A] line-clamp-2">
                      {s.input.shortDescription}
                    </p>

                    <div className="flex items-center justify-between text-xs border-t border-[#30302A] pt-3">
                      <span className="text-[#6D6B64]">
                        Verdict:{" "}
                        <strong className="text-[#F3F0E8]">
                          {s.committee?.verdict ?? s.score?.classification ?? "—"}
                        </strong>
                      </span>
                      <Badge tone={s.status === "completed" ? "success" : "warning"}>
                        {s.status}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          selectSession(s.id);
                          router.push("/reports");
                        }}
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Open Report
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setRenamingId(s.id);
                          setRenameText(s.input.startupName || s.input.startupIdea);
                        }}
                      >
                        <Edit2 className="h-3.5 w-3.5" /> Rename
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => duplicateSessionById(s.id)}
                      >
                        <Copy className="h-3.5 w-3.5" /> Duplicate
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleExport(s.id)}
                      >
                        <Download className="h-3.5 w-3.5" /> JSON
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => deleteSessionById(s.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
