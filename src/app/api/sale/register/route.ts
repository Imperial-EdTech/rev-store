import { NextResponse } from "next/server";
import { invalidRequest, readJson } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { saleRegistrationSchema } from "@/lib/sale-registration/schema";
import { registerForSale } from "@/lib/sale-registration/server";

/** POST /api/sale/register: Christmas sale registration. Public. */
export async function POST(request: Request) {
  const limited = await rateLimit(request, "saleRegistration");
  if (limited) return limited;

  const parsed = saleRegistrationSchema.safeParse(await readJson(request));
  if (!parsed.success) return invalidRequest(parsed.error);
  const result = await registerForSale(parsed.data);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, ...result.value }, { status: 201 });
}
