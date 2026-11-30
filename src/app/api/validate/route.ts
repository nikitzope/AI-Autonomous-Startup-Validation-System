import { NextResponse } from "next/server";
import { StartupInputSchema } from "@/lib/ai/schemas/agent-schemas";
import { isLlmConfigured } from "@/lib/ai/groq";
import { runValidationOrchestrator } from "@/lib/ai/orchestrator/run-validation";

// A full run makes ~9 AI calls in 5 stages and streams for several minutes.
// Without this, serverless hosts (e.g. Vercel) cut the stream off at their default limit.
export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsedInput = StartupInputSchema.safeParse(body.input ?? body);
    if (!parsedInput.success) {
      return NextResponse.json(
        {
          error: "Validation input failed schema check.",
          details: parsedInput.error.flatten(),
        },
        { status: 400 }
      );
    }

    if (!isLlmConfigured()) {
      return NextResponse.json(
        {
          error:
            "No LLM API key configured in .env.local. Please provide either GEMINI_API_KEY (recommended) or GROQ_API_KEY, or use Demo Mode to explore StartAnalyze.",
        },
        { status: 400 }
      );
    }

    const modelOverride =
      typeof body.model === "string" && body.model.trim()
        ? body.model.trim()
        : undefined;
    const searchDepth =
      body.searchDepth === "advanced" ? "advanced" : "basic";

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const send = (data: unknown) => {
          try {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
            );
          } catch {
            // Stream closed
          }
        };

        // SSE comment heartbeat: during long rate-limit waits no events are sent, and clients,
        // proxies and Node's fetch drop connections that stay idle for minutes.
        const heartbeat = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(": keepalive\n\n"));
          } catch {
            clearInterval(heartbeat);
          }
        }, 15000);

        try {
          await runValidationOrchestrator({
            input: parsedInput.data,
            modelOverride,
            searchDepth,
            signal: request.signal,
            onEvent: (event) => {
              send(event);
            },
          });
        } catch (err) {
          send({
            type: "error",
            message:
              err instanceof Error
                ? err.message
                : "Orchestrator execution failed.",
          });
        } finally {
          clearInterval(heartbeat);
          try {
            controller.close();
          } catch {
            // Already closed
          }
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to start validation.",
      },
      { status: 500 }
    );
  }
}
