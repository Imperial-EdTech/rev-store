import { NextResponse } from "next/server";
import { paystackEnabled } from "@/lib/paystack";

/** GET /api/paystack: whether online payment is switched on (checkout shows the button only then). */
export async function GET() {
  return NextResponse.json({ enabled: paystackEnabled() });
}
