import { NextResponse } from "next/server";
import { invalidRequest, readJson } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { claimSchema, PRIZES, PRIZE_IDS, type ClaimResult } from "@/lib/spin/config";
import { claimPrize, readSpin, sealSpin, SPIN_COOKIE, spinMode } from "@/lib/spin/server";

/** POST /api/spin/claim { phone, network? }: claims this device's prize. Public. A trial saves nothing. */
export async function POST(request: Request) {
  const limited = await rateLimit(request, "spinClaim");
  if (limited) return limited;
  const mode = spinMode();
  if (mode === "soon") return NextResponse.json({ error: "The game opens soon." }, { status: 403 });

  const body = await readJson(request);
  const parsed = claimSchema.safeParse(body);
  if (!parsed.success) return invalidRequest(parsed.error);
  const { phone, network } = parsed.data;

  if (mode === "trial") {
    const prize = PRIZE_IDS.find((p) => p === (body as { prize?: string }).prize) ?? "d200";
    return NextResponse.json({ new: true, prize, code: "REV-TRIAL", status: "claimed" } satisfies ClaimResult);
  }

  // A prize won just before the game ended can still be claimed.
  const spin = readSpin(request);
  if (!spin || spin.landing === "again") return NextResponse.json({ error: "Spin the wheel first." }, { status: 409 });
  const data = PRIZES[spin.landing].data;
  if (data && !network) return NextResponse.json({ error: "Choose your network." }, { status: 400 });

  const result = await claimPrize(spin, phone, data ? network : undefined);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  const response = NextResponse.json(result.value);
  if (result.value.new) {
    response.cookies.set(SPIN_COOKIE, sealSpin({ ...spin, claimed: result.value })!, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/spin", maxAge: 60 * 86_400,
    });
  }
  return response;
}
