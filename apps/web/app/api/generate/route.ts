import { NextResponse } from "next/server";
import { createGeneration, parseGenerationRequest } from "@/lib/generation";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = parseGenerationRequest(body);

  if (!parsed.data) {
    return NextResponse.json(
      { ok: false, error: "Invalid generation request", details: parsed.error },
      { status: 400 },
    );
  }

  try {
    const result = await createGeneration(parsed.data);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to generate content.";

    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
