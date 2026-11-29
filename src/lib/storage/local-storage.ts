import type {
  ActivityLogItem,
  FinancialAssumptions,
  UserPreferences,
  ValidationSession,
} from "@/types/validation";
import { generateId } from "@/lib/utils";

const SESSIONS_KEY = "startanalyze_sessions_v1";
const ACTIVE_SESSION_KEY = "startanalyze_active_session_v1";
const ACTIVITY_KEY = "startanalyze_activity_v1";
const PREFS_KEY = "startanalyze_prefs_v1";

// In-memory fallback when localStorage is unavailable (e.g. SSR or restricted browser storage)
let memorySessions: ValidationSession[] = [];
let memoryActiveId: string | null = null;
let memoryActivity: ActivityLogItem[] = [];
let memoryPrefs: UserPreferences = {
  sidebarCollapsed: false,
  defaultCountry: "India",
  tavilySearchDepth: "basic",
  maxSourcesPerAgent: 5,
};

function isStorageAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const testKey = "__sa_storage_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function getSessions(): ValidationSession[] {
  if (!isStorageAvailable()) return memorySessions;
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return memorySessions;
  }
}

function persistSessions(sessions: ValidationSession[]): void {
  memorySessions = sessions;
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Graceful fallback already updated in memorySessions
  }
}

export function saveSession(session: ValidationSession): void {
  const existing = getSessions();
  const idx = existing.findIndex((s) => s.id === session.id);
  const updated =
    idx >= 0
      ? existing.map((s) => (s.id === session.id ? session : s))
      : [session, ...existing];
  persistSessions(updated);
  setActiveSessionId(session.id);
}

export function getSessionById(id: string): ValidationSession | null {
  const sessions = getSessions();
  return sessions.find((s) => s.id === id) ?? null;
}

export function deleteSession(id: string): void {
  const filtered = getSessions().filter((s) => s.id !== id);
  persistSessions(filtered);
  if (getActiveSessionId() === id) {
    setActiveSessionId(filtered[0]?.id ?? null);
  }
  logActivity({
    type: "session_deleted",
    title: "Validation Deleted",
    description: `Removed validation session ${id} from local history.`,
  });
}

export function renameSession(id: string, newName: string): void {
  const trimmed = newName.trim();
  if (!trimmed) return;
  const updated = getSessions().map((s) =>
    s.id === id
      ? {
          ...s,
          updatedAt: new Date().toISOString(),
          input: { ...s.input, startupName: trimmed },
        }
      : s
  );
  persistSessions(updated);
}

export function duplicateSession(id: string): ValidationSession | null {
  const original = getSessionById(id);
  if (!original) return null;
  const now = new Date().toISOString();
  const copy: ValidationSession = {
    ...original,
    id: generateId("val"),
    createdAt: now,
    updatedAt: now,
    input: {
      ...original.input,
      startupName: `${original.input.startupName || "Startup"} (Copy)`,
    },
  };
  saveSession(copy);
  logActivity({
    type: "startup_saved",
    title: "Validation Duplicated",
    description: `Created a copy of ${original.input.startupName || "startup validation"}.`,
    sessionId: copy.id,
  });
  return copy;
}

export function saveSimulationToSession(
  id: string,
  assumptions: FinancialAssumptions
): void {
  const updated = getSessions().map((s) =>
    s.id === id
      ? {
          ...s,
          updatedAt: new Date().toISOString(),
          savedSimulation: assumptions,
        }
      : s
  );
  persistSessions(updated);
  logActivity({
    type: "simulation_updated",
    title: "Financial Simulation Saved",
    description: "Updated financial model assumptions in local session.",
    sessionId: id,
  });
}

export function clearAllSessions(): void {
  persistSessions([]);
  setActiveSessionId(null);
  memoryActivity = [];
  if (isStorageAvailable()) {
    try {
      window.localStorage.removeItem(ACTIVITY_KEY);
    } catch {
      // ignore
    }
  }
}

export function exportSessionAsJson(session: ValidationSession): string {
  return JSON.stringify(session, null, 2);
}

export function importSessionFromJson(jsonString: string): ValidationSession {
  const parsed = JSON.parse(jsonString) as ValidationSession;
  if (!parsed || typeof parsed !== "object" || !parsed.input || !parsed.input.startupIdea) {
    throw new Error("Invalid StartAnalyze JSON file: missing required startup input fields.");
  }
  const imported: ValidationSession = {
    ...parsed,
    id: generateId("val"),
    updatedAt: new Date().toISOString(),
    schemaVersion: parsed.schemaVersion ?? 1,
  };
  saveSession(imported);
  logActivity({
    type: "startup_saved",
    title: "Validation Imported",
    description: `Imported ${imported.input.startupName || imported.input.startupIdea} from JSON.`,
    sessionId: imported.id,
  });
  return imported;
}

export function getActiveSessionId(): string | null {
  if (!isStorageAvailable()) return memoryActiveId;
  try {
    return window.localStorage.getItem(ACTIVE_SESSION_KEY);
  } catch {
    return memoryActiveId;
  }
}

export function setActiveSessionId(id: string | null): void {
  memoryActiveId = id;
  if (!isStorageAvailable()) return;
  try {
    if (id) {
      window.localStorage.setItem(ACTIVE_SESSION_KEY, id);
    } else {
      window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export function getActiveSession(): ValidationSession | null {
  const sessions = getSessions();
  if (sessions.length === 0) return null;
  const activeId = getActiveSessionId();
  if (activeId) {
    const found = sessions.find((s) => s.id === activeId);
    if (found) return found;
  }
  return sessions[0];
}

export function getActivityLog(): ActivityLogItem[] {
  if (!isStorageAvailable()) return memoryActivity;
  try {
    const raw = window.localStorage.getItem(ACTIVITY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return memoryActivity;
  }
}

export function logActivity(
  item: Omit<ActivityLogItem, "id" | "timestamp">
): void {
  const entry: ActivityLogItem = {
    ...item,
    id: generateId("act"),
    timestamp: new Date().toISOString(),
  };
  const next = [entry, ...getActivityLog()].slice(0, 50);
  memoryActivity = next;
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function getUserPreferences(): UserPreferences {
  if (!isStorageAvailable()) return memoryPrefs;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return memoryPrefs;
    return { ...memoryPrefs, ...JSON.parse(raw) };
  } catch {
    return memoryPrefs;
  }
}

export function saveUserPreferences(prefs: Partial<UserPreferences>): UserPreferences {
  const next = { ...getUserPreferences(), ...prefs };
  memoryPrefs = next;
  if (!isStorageAvailable()) return next;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
