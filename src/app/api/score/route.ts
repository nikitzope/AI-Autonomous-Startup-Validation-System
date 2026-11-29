import { NextResponse } from "next/server";
import { calculateValidationScore } from "@/lib/scoring/scoring-engine";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid scoring payload." }, { status: 400 });
    }
    const score = calculateValidationScore(body);
    return NextResponse.json({ score });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scoring calculation failed." },
      { status: 500 }
    );
  }
}
