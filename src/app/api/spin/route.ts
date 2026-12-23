import { NextResponse } from "next/server";
import { readJson } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { PRIZE_IDS, type Landing, type SpinResult } from "@/lib/spin/config";
import { newSpin, pickLanding, readSpin, sealSpin, SPIN_COOKIE, spinMode } from "@/lib/spin/server";

/** POST /api/spin: spins the wheel. Public. In a trial, { prize } chooses where it lands. */
export async function POST(request: Request) {
  const limited = await rateLimit(request, "spin");
  if (limited) return limited;
  const mode = spinMode();
  if (mode === "soon") return NextResponse.json({ error: "The game opens soon." }, { status: 403 });
  if (mode === "ended") return NextResponse.json({ error: "The game has ended. Thank you for playing." }, { status: 410 });

  if (mode === "trial") {
    const body = (await readJson(request)) as { prize?: Landing } | null;
    const asked = [...PRIZE_IDS, "again" as const].find((p) => p === body?.prize);
    if (asked) return NextResponse.json({ landing: asked } satisfies SpinResult);
  } else {
    // This device already has a prize: the wheel lands on it again.
    const last = readSpin(request);
    if (last && last.landing !== "again") return NextResponse.json({ landing: last.landing, claimed: last.claimed } satisfies SpinResult);
  }

  const picked = await pickLanding(mode, readSpin(request)?.landing === "again");
  if (!picked.ok) return NextResponse.json({ error: picked.error }, { status: picked.status });
  const response = NextResponse.json({ landing: picked.value } satisfies SpinResult);
  if (mode === "open") {
    const sealed = sealSpin(newSpin(picked.value));
    if (!sealed) return NextResponse.json({ error: "The wheel isn't ready. Please try again later." }, { status: 503 });
    response.cookies.set(SPIN_COOKIE, sealed, COOKIE);
  }
  return response;
}

const COOKIE = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/spin", maxAge: 60 * 86_400 } as const;
