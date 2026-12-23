import { NextResponse } from "next/server";
import { readJson } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { LANDINGS, type SpinResult } from "@/lib/spin/config";
import { newSpin, readSpin, sealSpin, SPIN_COOKIE, SPIN_COOKIE_OPTIONS, spinMode, standing, trialLanding } from "@/lib/spin/server";

/** POST /api/spin: spins the wheel. Public. { trial: true, prize? } is the team preview, which never gives or saves anything. */
export async function POST(request: Request) {
  const limited = await rateLimit(request, "spin");
  if (limited) return limited;

  const body = (await readJson(request)) as { trial?: boolean; prize?: string } | null;
  if (body?.trial) return NextResponse.json({ landing: LANDINGS.find((l) => l === body.prize) ?? trialLanding() } satisfies SpinResult);

  const mode = spinMode();
  if (mode === "closed") return NextResponse.json({ error: "The game is not open." }, { status: 403 });
  if (mode === "ended") return NextResponse.json({ error: "The game has ended. Thank you for playing." }, { status: 410 });

  const last = readSpin(request);
  const kept = standing(last);
  if (kept) return NextResponse.json({ landing: kept.landing, claimed: kept.claimed } satisfies SpinResult);

  const spin = await newSpin(last);
  if (!spin.ok) return NextResponse.json({ error: spin.error }, { status: spin.status });
  const sealed = sealSpin(spin.value);
  if (!sealed) return NextResponse.json({ error: "The wheel isn't ready. Please try again later." }, { status: 503 });
  const response = NextResponse.json({ landing: spin.value.landing } satisfies SpinResult);
  response.cookies.set(SPIN_COOKIE, sealed, SPIN_COOKIE_OPTIONS);
  return response;
}
