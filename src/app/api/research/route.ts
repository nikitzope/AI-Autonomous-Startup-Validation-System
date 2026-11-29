import { NextResponse } from "next/server";
import { z } from "zod";
import { searchTavily } from "@/lib/research/tavily";

const ResearchRequestSchema = z.object({
  query: z.string().min(3).max(300),
  category: z
    .enum(["market", "competitor", "customer", "technology", "regulatory"])
    .default("market"),
  maxResults: z.number().int().min(1).max(8).default(4),
  searchDepth: z.enum(["basic", "advanced"]).default("basic"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = ResearchRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid research parameters.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await searchTavily(parsed.data);
    if (result.error && result.sources.length === 0) {
      return NextResponse.json({ error: result.error, sources: [] }, { status: 502 });
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Research endpoint failed." },
      { status: 500 }
    );
  }
}
