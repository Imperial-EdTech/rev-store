import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { paystackEnabled, settle } from "@/lib/paystack";

/** GET /api/paystack/verify?reference=…: the page Paystack sends the customer back to asks this. */
export async function GET(request: Request) {
  const limited = await rateLimit(request, "payment");
  if (limited) return limited;
  const reference = new URL(request.url).searchParams.get("reference") ?? "";
  if (!paystackEnabled() || !/^ORD-[A-Z0-9]{6}\.[a-z0-9]{1,12}$/.test(reference)) {
    return NextResponse.json({ state: "unknown" }, { status: 400 });
  }
  try {
    const { state, orderRef } = await settle(reference);
    return NextResponse.json({ state, orderRef });
  } catch (error) {
    console.error("paystack: verify failed:", error);
    return NextResponse.json({ state: "pending" });
  }
}
