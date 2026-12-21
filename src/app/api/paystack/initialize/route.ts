import { NextResponse } from "next/server";
import { z } from "zod";
import { invalidRequest, readJson } from "@/lib/db";
import { getOrderByRef } from "@/lib/orders/server";
import { initializeTransaction, newReference, paystackEnabled } from "@/lib/paystack";
import { rateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({ ref: z.string().regex(/^ORD-[A-Z0-9]{6}$/) });

/**
 * POST /api/paystack/initialize { ref }: start a Paystack payment for a saved order.
 * The amount comes from the order in our database, never from the browser.
 */
export async function POST(request: Request) {
  const limited = await rateLimit(request, "payment");
  if (limited) return limited;
  if (!paystackEnabled()) return NextResponse.json({ error: "Online payment isn't available right now. Please pay by bank transfer." }, { status: 503 });

  const parsed = bodySchema.safeParse(await readJson(request));
  if (!parsed.success) return invalidRequest(parsed.error);

  const order = await getOrderByRef(parsed.data.ref);
  if (!order.ok) return NextResponse.json({ error: order.error }, { status: order.status });
  if (order.value.status !== "awaiting_payment") return NextResponse.json({ error: "This order has already been paid." }, { status: 409 });
  if (!order.value.customerEmail) return NextResponse.json({ error: "An email address is needed to pay online." }, { status: 400 });

  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || new URL(request.url).origin;
  try {
    const tx = await initializeTransaction({
      email: order.value.customerEmail,
      amountNaira: order.value.total,
      reference: newReference(order.value.ref),
      callbackUrl: `${origin}/checkout/paid`,
      orderRef: order.value.ref,
    });
    if (!tx.status) {
      console.error("paystack: initialize refused:", tx.message);
      return NextResponse.json({ error: "We couldn’t start the payment. Please try again or pay by bank transfer." }, { status: 502 });
    }
    return NextResponse.json({ url: tx.data.authorization_url });
  } catch (error) {
    console.error("paystack: initialize failed:", error);
    return NextResponse.json({ error: "We couldn’t reach Paystack. Please try again or pay by bank transfer." }, { status: 502 });
  }
}
