import { NextRequest, NextResponse } from "next/server";
import { seedDatabase } from "@/lib/seed";

export async function POST(req: NextRequest) {
  try {
    let force = false;
    let doctorsOnly = false;
    try {
      const body = await req.json();
      force = Boolean(body?.force);
      doctorsOnly = Boolean(body?.doctorsOnly);
    } catch {
      force = false;
      doctorsOnly = false;
    }

    const summary = await seedDatabase({ force, doctorsOnly });
    return NextResponse.json({ ok: true, summary });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to seed database",
      },
      { status: 500 }
    );
  }
}
