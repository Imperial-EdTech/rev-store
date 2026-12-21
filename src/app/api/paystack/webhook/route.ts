import { NextResponse } from "next/server";
import { settle, validSignature } from "@/lib/paystack";

/**
 * POST /api/paystack/webhook: Paystack tells us a payment went through, even if the customer closed the tab.
 * Only requests signed with our secret key are accepted.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!process.env.PAYSTACK_SECRET_KEY || !validSignature(raw, request.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  if (event.event === "charge.success" && typeof event.data?.reference === "string") {
    try {
      await settle(event.data.reference);
    } catch (error) {
      // A non-200 makes Paystack retry later.
      console.error("paystack: webhook settle failed:", error);
      return NextResponse.json({ error: "Try again." }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
