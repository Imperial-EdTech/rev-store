import { NextResponse } from "next/server";
import { invalidRequest, readJson } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { claimSchema, PRIZE_IDS, type ClaimResult } from "@/lib/spin/config";
import { claimPrize, readSpin, sealSpin, SPIN_COOKIE, SPIN_COOKIE_OPTIONS, spinMode } from "@/lib/spin/server";

/** POST /api/spin/claim { phone }: claims this device's prize. Public. { trial: true, prize } saves nothing. */
export async function POST(request: Request) {
  const limited = await rateLimit(request, "spinClaim");
  if (limited) return limited;

  const body = await readJson(request);
  const parsed = claimSchema.safeParse(body);
  if (!parsed.success) return invalidRequest(parsed.error);

  const { trial, prize } = body as { trial?: boolean; prize?: string };
  if (trial) {
    const shown = PRIZE_IDS.find((p) => p === prize) ?? "ship";
    return NextResponse.json({ new: true, prize: shown, code: "REV-SAMPLE", status: "claimed" } satisfies ClaimResult);
  }
  if (spinMode() === "closed") return NextResponse.json({ error: "The game is not open." }, { status: 403 });

  // A prize won just before the game ended can still be claimed.
  const spin = readSpin(request);
  if (!spin || spin.landing === "again" || spin.landing === "none") return NextResponse.json({ error: "Spin the wheel first." }, { status: 409 });

  const result = await claimPrize(spin, parsed.data.phone);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  const response = NextResponse.json(result.value);
  if (result.value.new) response.cookies.set(SPIN_COOKIE, sealSpin({ ...spin, claimed: result.value })!, SPIN_COOKIE_OPTIONS);
  return response;
}
