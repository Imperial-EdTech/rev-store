import { NextResponse } from "next/server";
import { invalidRequest, readJson } from "@/lib/db";
import { leadRequestSchema } from "@/lib/leads/schema";
import { submitLead } from "@/lib/leads/server";
import { rateLimit } from "@/lib/rate-limit";

/** POST /api/leads: early-access waitlist and school enquiries. Public. */
export async function POST(request: Request) {
  const limited = await rateLimit(request, "lead");
  if (limited) return limited;

  const parsed = leadRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return invalidRequest(parsed.error);
  const result = await submitLead(parsed.data);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true }, { status: 201 });
}
