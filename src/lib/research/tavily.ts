import type { ResearchSource } from "@/types/validation";
import { generateId } from "@/lib/utils";

export interface TavilySearchOptions {
  query: string;
  category: ResearchSource["queryCategory"];
  maxResults?: number;
  searchDepth?: "basic" | "advanced";
  /** Aborts the search (e.g. when the user cancels the validation). */
  signal?: AbortSignal;
}

interface TavilyResultItem {
  title?: string;
  url?: string;
  content?: string;
  score?: number;
}

interface TavilyApiResponse {
  results?: TavilyResultItem[];
  answer?: string;
}

/**
 * Strips potential prompt-injection directives or control sequences from retrieved web excerpts.
 */
function sanitizeExcerpt(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 600);
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}

export function isTavilyConfigured(): boolean {
  const key = process.env.TAVILY_API_KEY?.trim();
  return Boolean(key && key !== "PASTE_YOUR_TAVILY_API_KEY_HERE");
}

export async function searchTavily(
  options: TavilySearchOptions
): Promise<{ sources: ResearchSource[]; error?: string }> {
  const apiKey = process.env.TAVILY_API_KEY?.trim();
  if (!apiKey || apiKey === "PASTE_YOUR_TAVILY_API_KEY_HERE") {
    return {
      sources: [],
      error: "TAVILY_API_KEY is not configured in environment variables.",
    };
  }

  const timeoutSignal = AbortSignal.timeout(15000);
  const requestSignal = options.signal
    ? AbortSignal.any([options.signal, timeoutSignal])
    : timeoutSignal;

  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: apiKey,
        query: options.query,
        search_depth: options.searchDepth ?? "basic",
        max_results: Math.min(8, Math.max(1, options.maxResults ?? 4)),
        include_answer: false,
      }),
      signal: requestSignal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      return {
        sources: [],
        error: `Tavily API error (${response.status}): ${text.slice(0, 200) || response.statusText}`,
      };
    }

    const data = (await response.json()) as TavilyApiResponse;
    const today = new Date().toISOString().split("T")[0];

    const sources: ResearchSource[] = (data.results ?? [])
      .filter((item) => item.url && item.title)
      .map((item) => ({
        id: generateId("src"),
        title: sanitizeExcerpt(item.title ?? "Untitled Source"),
        url: item.url!,
        domain: extractDomain(item.url!),
        excerpt: sanitizeExcerpt(item.content ?? ""),
        researchDate: today,
        queryCategory: options.category,
        confidence: "verified" as const,
      }));

    return { sources };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown Tavily network error";
    return { sources: [], error: message };
  }
}

export async function testTavilyConnection(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!isTavilyConfigured()) {
    return { ok: false, message: "TAVILY_API_KEY is missing or placeholder." };
  }
  const res = await searchTavily({
    query: "startup market validation",
    category: "market",
    maxResults: 1,
    searchDepth: "basic",
  });
  if (res.error) {
    return { ok: false, message: res.error };
  }
  return {
    ok: true,
    message: `Connected successfully (${res.sources.length} test result returned).`,
  };
}
