import { NextResponse } from "next/server";
import { freeTabsLeft } from "@/lib/sale-registration/server";

/** GET /api/sale/spots: how many free Rev Tabs are left. Public, never cached. */
export const dynamic = "force-dynamic";

export async function GET() {
  const result = await freeTabsLeft();
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ spotsLeft: result.value }, { headers: { "Cache-Control": "no-store" } });
}
