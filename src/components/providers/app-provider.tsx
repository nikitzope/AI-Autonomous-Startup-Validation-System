"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  ActivityLogItem,
  AgentExecutionState,
  AgentId,
  FinancialAssumptions,
  StartupInput,
  UserPreferences,
  ValidationSession,
} from "@/types/validation";
import {
  clearAllSessions,
  deleteSession,
  duplicateSession,
  getActiveSession,
  getActivityLog,
  getSessions,
  getUserPreferences,
  importSessionFromJson,
  logActivity,
  renameSession,
  saveSession,
  saveSimulationToSession,
  saveUserPreferences,
  setActiveSessionId,
} from "@/lib/storage/local-storage";
import { createDemoSession } from "@/lib/demo/demo-data";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: "info" | "success" | "warning" | "error";
}

export interface LiveValidationState {
  isRunning: boolean;
  currentStage: number;
  stageLabel: string;
  agentStates: AgentExecutionState[];
  error: string | null;
  session: ValidationSession | null;
}

interface AppContextValue {
  hydrated: boolean;
  sessions: ValidationSession[];
  activeSession: ValidationSession | null;
  activityLog: ActivityLogItem[];
  preferences: UserPreferences;
  liveValidation: LiveValidationState;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  selectSession: (id: string) => void;
  deleteSessionById: (id: string) => void;
  renameSessionById: (id: string, newName: string) => void;
  duplicateSessionById: (id: string) => void;
  importSessionJson: (json: string) => void;
  clearHistory: () => void;
  loadDemoMode: () => void;
  exitDemoMode: () => void;
  saveSimulation: (id: string, assumptions: FinancialAssumptions) => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  startValidation: (input: StartupInput, modelOverride?: string) => Promise<void>;
  cancelValidation: () => void;
  refreshFromStorage: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [sessions, setSessions] = useState<ValidationSession[]>([]);
  const [activeSession, setActiveSession] = useState<ValidationSession | null>(null);
  const [activityLog, setActivityLog] = useState<ActivityLogItem[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({
    sidebarCollapsed: false,
    defaultCountry: "India",
    tavilySearchDepth: "basic",
    maxSourcesPerAgent: 5,
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [liveValidation, setLiveValidation] = useState<LiveValidationState>({
    isRunning: false,
    currentStage: 0,
    stageLabel: "Idle",
    agentStates: [],
    error: null,
    session: null,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshFromStorage = useCallback(() => {
    const loadedSessions = getSessions();
    setSessions(loadedSessions);
    setActiveSession(getActiveSession());
    setActivityLog(getActivityLog());
    setPreferences(getUserPreferences());
  }, []);

  // localStorage only exists in the browser, so it must be read after mount; reading it during
  // render would make the server and client HTML differ (hydration mismatch).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from browser storage after hydration
    refreshFromStorage();
    setHydrated(true);
  }, [refreshFromStorage]);

  const selectSession = useCallback(
    (id: string) => {
      setActiveSessionId(id);
      refreshFromStorage();
    },
    [refreshFromStorage]
  );

  const deleteSessionById = useCallback(
    (id: string) => {
      deleteSession(id);
      refreshFromStorage();
      pushToast({ title: "Validation deleted", tone: "info" });
    },
    [refreshFromStorage, pushToast]
  );

  const renameSessionById = useCallback(
    (id: string, newName: string) => {
      renameSession(id, newName);
      refreshFromStorage();
      pushToast({ title: "Startup renamed", tone: "success" });
    },
    [refreshFromStorage, pushToast]
  );

  const duplicateSessionById = useCallback(
    (id: string) => {
      const copy = duplicateSession(id);
      if (copy) {
        refreshFromStorage();
        pushToast({ title: "Validation duplicated", tone: "success" });
      }
    },
    [refreshFromStorage, pushToast]
  );

  const importSessionJson = useCallback(
    (json: string) => {
      try {
        const imported = importSessionFromJson(json);
        refreshFromStorage();
        pushToast({
          title: "Validation imported",
          description: imported.input.startupName || imported.input.startupIdea,
          tone: "success",
        });
      } catch (err) {
        pushToast({
          title: "Import failed",
          description: err instanceof Error ? err.message : "Invalid JSON format",
          tone: "error",
        });
      }
    },
    [refreshFromStorage, pushToast]
  );

  const clearHistory = useCallback(() => {
    clearAllSessions();
    refreshFromStorage();
    pushToast({ title: "Local history cleared", tone: "info" });
  }, [refreshFromStorage, pushToast]);

  const loadDemoMode = useCallback(() => {
    const demo = createDemoSession();
    saveSession(demo);
    logActivity({
      type: "demo_loaded",
      title: "Demo Mode Activated",
      description: "Loaded illustrative KhaanaSave (Indore) validation session.",
      sessionId: demo.id,
    });
    refreshFromStorage();
    pushToast({
      title: "Demo Mode Loaded",
      description: "Exploring pre-generated Indore Food Waste Marketplace data.",
      tone: "warning",
    });
  }, [refreshFromStorage, pushToast]);

  const exitDemoMode = useCallback(() => {
    const demo = getSessions().find((s) => s.isDemo);
    if (demo) {
      deleteSession(demo.id);
    }
    refreshFromStorage();
    router.push("/validation");
  }, [refreshFromStorage, router]);

  const saveSimulation = useCallback(
    (id: string, assumptions: FinancialAssumptions) => {
      saveSimulationToSession(id, assumptions);
      refreshFromStorage();
      pushToast({
        title: "Simulation saved",
        description: "Financial assumptions persisted to local session.",
        tone: "success",
      });
    },
    [refreshFromStorage, pushToast]
  );

  const updatePreferences = useCallback((prefs: Partial<UserPreferences>) => {
    const next = saveUserPreferences(prefs);
    setPreferences(next);
  }, []);

  const cancelValidation = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLiveValidation((prev) => ({
      ...prev,
      isRunning: false,
      stageLabel: "Cancelled",
      error: "Validation cancelled by user.",
    }));
    pushToast({ title: "Validation cancelled", tone: "warning" });
  }, [pushToast]);

  const startValidation = useCallback(
    async (input: StartupInput, modelOverride?: string) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLiveValidation({
        isRunning: true,
        currentStage: 1,
        stageLabel: "Initializing Orchestrator",
        agentStates: [],
        error: null,
        session: null,
      });

      router.push("/agents");

      try {
        const response = await fetch("/api/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input,
            model: modelOverride,
            searchDepth: preferences.tavilySearchDepth,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          const errPayload = await response.json().catch(() => ({}));
          throw new Error(
            errPayload.error || `Server returned ${response.status}`
          );
        }

        if (!response.body) {
          throw new Error("Streaming response body unavailable.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let completed = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n\n");
          buffer = lines.pop() ?? "";

          for (const chunk of lines) {
            const dataLine = chunk
              .split("\n")
              .find((l) => l.startsWith("data: "));
            if (!dataLine) continue;
            const jsonStr = dataLine.slice(6).trim();
            if (!jsonStr) continue;

            type StreamEvent = {
              type: string;
              session?: ValidationSession;
              agentId?: AgentId;
              state?: AgentExecutionState;
              stage?: number;
              label?: string;
              message?: string;
            };
            let event: StreamEvent;
            try {
              event = JSON.parse(jsonStr) as StreamEvent;
            } catch {
              // Skip a malformed chunk; it must not hide real errors sent by the server.
              continue;
            }

            if (event.type === "init" && event.session) {
              setLiveValidation((prev) => ({
                ...prev,
                session: event.session!,
                agentStates: event.session!.agentStates,
              }));
            } else if (event.type === "stage_change") {
              setLiveValidation((prev) => ({
                ...prev,
                currentStage: event.stage ?? prev.currentStage,
                stageLabel: event.label ?? prev.stageLabel,
              }));
            } else if (event.type === "agent_update" && event.agentId && event.state) {
              setLiveValidation((prev) => ({
                ...prev,
                agentStates: prev.agentStates.map((a) =>
                  a.id === event.agentId ? event.state! : a
                ),
              }));
            } else if (event.type === "complete" && event.session) {
              completed = true;
              saveSession(event.session);
              logActivity({
                type: "validation_completed",
                title: "Validation Completed",
                description: `${event.session.input.startupName || event.session.input.startupIdea} scored ${event.session.score?.overallScore ?? "-"}/100.`,
                sessionId: event.session.id,
              });
              refreshFromStorage();
              setLiveValidation((prev) => ({
                ...prev,
                isRunning: false,
                currentStage: 5,
                stageLabel: "Completed",
                session: event.session!,
                agentStates: event.session!.agentStates,
              }));
              pushToast({
                title: "Autonomous Validation Complete",
                description: `Score: ${event.session.score?.overallScore ?? 0}/100 (${event.session.score?.classification ?? ""})`,
                tone: "success",
              });
            } else if (event.type === "error") {
              // Any server-side error ends the run and is shown to the user.
              throw new Error(event.message || "Validation stream error");
            }
          }
        }

        if (!completed) {
          throw new Error("Connection to the server closed before the validation finished.");
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error ? err.message : "Failed to run validation.";
        setLiveValidation((prev) => ({
          ...prev,
          isRunning: false,
          error: message,
        }));
        pushToast({
          title: "Validation Error",
          description: message,
          tone: "error",
        });
      } finally {
        abortControllerRef.current = null;
      }
    },
    [preferences.tavilySearchDepth, pushToast, refreshFromStorage, router]
  );

  return (
    <AppContext.Provider
      value={{
        hydrated,
        sessions,
        activeSession,
        activityLog,
        preferences,
        liveValidation,
        toasts,
        dismissToast,
        pushToast,
        selectSession,
        deleteSessionById,
        renameSessionById,
        duplicateSessionById,
        importSessionJson,
        clearHistory,
        loadDemoMode,
        exitDemoMode,
        saveSimulation,
        updatePreferences,
        startValidation,
        cancelValidation,
        refreshFromStorage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
