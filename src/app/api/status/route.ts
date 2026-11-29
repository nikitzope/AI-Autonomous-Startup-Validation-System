import { NextResponse } from "next/server";
import {
  getActiveLlmModel,
  getActiveLlmProvider,
  isGeminiConfigured,
  isGroqConfigured,
  isLlmConfigured,
  testGeminiConnection,
  testGroqConnection,
} from "@/lib/ai/groq";
import { isTavilyConfigured, testTavilyConnection } from "@/lib/research/tavily";

export async function GET() {
  const provider = getActiveLlmProvider();
  return NextResponse.json({
    activeProvider: provider,
    llmConfigured: isLlmConfigured(),
    geminiConfigured: isGeminiConfigured(),
    groqConfigured: isGroqConfigured(),
    tavilyConfigured: isTavilyConfigured(),
    defaultModel: getActiveLlmModel(),
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      model?: string;
      testTarget?: "all" | "gemini" | "groq" | "tavily" | "llm";
    };

    const target = body.testTarget ?? "all";
    const provider = getActiveLlmProvider();

    const [gemini, groq, tavily] = await Promise.all([
      target === "all" || target === "gemini" || (target === "llm" && provider === "gemini")
        ? testGeminiConnection(body.model)
        : Promise.resolve(null),
      target === "all" || target === "groq" || (target === "llm" && provider === "groq")
        ? testGroqConnection(body.model)
        : Promise.resolve(null),
      target === "all" || target === "tavily"
        ? testTavilyConnection()
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      activeProvider: provider,
      gemini,
      groq,
      tavily,
      testedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to test API connections",
      },
      { status: 500 }
    );
  }
}
