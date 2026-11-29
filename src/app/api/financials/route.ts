import { NextResponse } from "next/server";
import { FinancialAssumptionsSchema } from "@/lib/ai/schemas/agent-schemas";
import { generateAllScenarios } from "@/lib/financial/calculations";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = FinancialAssumptionsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid financial assumptions.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const scenarios = generateAllScenarios(parsed.data);
    return NextResponse.json({ scenarios });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Financial calculation failed." },
      { status: 500 }
    );
  }
}
