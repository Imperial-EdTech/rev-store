"use client";

import { Check, CheckCircle2, Copy, Lock, Mail, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { useCart } from "@/lib/cart/cart-context";
import { useCheckoutSession, type OrderSnapshot } from "@/lib/checkout/use-checkout-session";
import { displayName, formatNaira, getProduct, isMdmTracked } from "@/lib/catalog";
import { DELIVERY_FEE, DELIVERY_FEE_ID } from "@/lib/orders/delivery";
import { BANK_ACCOUNT, CONTACT, mailtoLink, whatsappLink } from "@/lib/contact";
import { buyerSchema, type Buyer, type OrderLine } from "@/lib/orders/schema";
import { NEW_LANDING } from "@/lib/landing";
import { SPIN_OPEN } from "@/lib/spin/config";
import { FREE_TAB_SPOTS } from "@/lib/sale";
import { useSale } from "@/lib/use-sale";
import { fieldErrors } from "@/lib/validation";
import styles from "./checkout.module.css";

type BuyerErrors = Partial<Record<keyof Buyer, string>>;

/** What the confirmation screen shows after the cart and saved checkout are cleared. */
type Sent = { order: OrderSnapshot; buyer: Buyer; message: string };

// ─── Helpers ──────────────────────────────────────────────────
function buildOrderMessage(order: OrderSnapshot, buyer: Buyer): string {
  const paid = BANK_ACCOUNT !== null;
  const lines = order.lines.map((l) => `• ${l.qty} × ${l.name} — ${formatNaira(l.lineTotal)}`).join("\n");
  const fulfillment =
    buyer.fulfillment === "pickup" ? `Pickup from ${CONTACT.address}` : `Delivery to: ${buyer.address.trim()}`;
  const payment = BANK_ACCOUNT
    ? `Paid to: ${BANK_ACCOUNT.bankName}, ${BANK_ACCOUNT.accountName}, ${BANK_ACCOUNT.accountNumber}`
    : "Please send me payment details.";

  return [
    paid ? "Hi Revrica! I've paid for my RevStore order." : "Hi Revrica! I'd like to place this RevStore order.",
    "",
    `Order ref: ${order.ref}`,
    "",
    lines,
    `Total: ${formatNaira(order.total)}`,
    "",
    `Name: ${buyer.name.trim()}`,
    `Phone: ${buyer.phone.trim()}`,
    `Email: ${buyer.email.trim()}`,
    `Fulfilment: ${fulfillment}`,
    "",
    payment,
    paid ? "Please confirm my order. Thank you!" : "Thank you!",
  ].join("\n");
}

// ─── Small pieces ─────────────────────────────────────────────
function CopyValue({ label, value, display }: { label: string; value: string; display?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard blocked: the value is still visible to copy by hand. */
    }
  }
  return (
    <div className={styles.copyRow}>
      <div>
        <p className={styles.copyLabel}>{label}</p>
        <p className={styles.copyValue}>{display ?? value}</p>
      </div>
      <button aria-label={`Copy ${label.toLowerCase()}`} className={styles.copyBtn} onClick={copy} type="button">
        {copied ? <Check aria-hidden size={15} /> : <Copy aria-hidden size={15} />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className={styles.field}>
      {label}
      {children}
      {error ? <span className={styles.error} role="alert">{error}</span> : hint ? <span className={styles.hint}>{hint}</span> : null}
    </label>
  );
}

// ─── Page ─────────────────────────────────────────────────────
export default function CheckoutPage() {
  const cart = useCart();
  const checkout = useCheckoutSession(cart);
  const { active: saleActive } = useSale();
  const [errors, setErrors] = useState<BuyerErrors>({});
  const [sent, setSent] = useState<Sent | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Online payment (Paystack) shows only when the server has it switched on.
  const [payEnabled, setPayEnabled] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/paystack").then((r) => r.json()).then((b) => setPayEnabled(b?.enabled === true)).catch(() => {});
  }, []);

  /** Opens Paystack's payment page for the saved order. The amount is set by the server. */
  async function payOnline() {
    if (!order) return;
    setPayError(null);
    setPaying(true);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: order.ref }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.url) {
        setPayError(body?.error ?? "We couldn’t start the payment. Please try again or pay by bank transfer.");
        setPaying(false);
        return;
      }
      window.location.href = body.url;
    } catch {
      setPayError("We couldn’t reach our server. Check your connection and try again.");
      setPaying(false);
    }
  }

  const buyer = sent?.buyer ?? checkout.buyer;
  const order = sent?.order ?? checkout.order;
  const step = sent ? 2 : order ? 1 : 0;
  const needsMdm = cart.items.some((i) => isMdmTracked(i.product.id));

  function update<K extends keyof Buyer>(key: K, value: Buyer[K]) {
    checkout.setBuyer(key, value);
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function placeOrder(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    const parsed = buyerSchema.safeParse(buyer);
    const found: BuyerErrors = parsed.success ? {} : fieldErrors<keyof Buyer>(parsed.error);
    if (needsMdm && !buyer.mdmConsent) found.mdmConsent = "Please confirm that you have read the privacy policy";
    if (!parsed.success || found.mdmConsent) {
      setErrors(found);
      // Move focus to the first field with a problem.
      const first = (["name", "phone", "email", "address", "mdmConsent"] as const).find((k) => found[k]);
      if (first) document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});

    // One key per checkout: resubmitting after "Edit details" or a refresh
    // updates the same order on the server instead of creating a duplicate.
    const clientKey = checkout.clientKey ?? crypto.randomUUID();
    checkout.update({ clientKey });
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientKey,
          buyer: parsed.data,
          items: cart.items.map((i) => ({ productId: i.product.id, qty: i.qty })),
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.order) {
        // 409: that order is already confirmed (or an item changed), so the next try starts afresh.
        if (res.status === 409) checkout.update({ clientKey: null });
        setSubmitError(body?.error ?? "We couldn’t place your order. Please try again.");
        return;
      }
      checkout.update({ order: { ref: body.order.ref, lines: body.order.items, total: body.order.total }, opened: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("We couldn’t reach our server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  /** Opening WhatsApp or email doesn't mean it was sent, so nothing is cleared yet. */
  function markOpened() {
    checkout.update({ opened: true });
  }

  /** The customer says it's sent: only now are the cart and saved checkout emptied. */
  function confirmSent() {
    if (!order) return;
    setSent({ order, buyer, message: buildOrderMessage(order, buyer) });
    cart.clear();
    checkout.reset();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const message = sent?.message ?? (order ? buildOrderMessage(order, buyer) : "");
  // Used only if saving the order fails, so the customer can still reach us.
  const fallbackMessage = [
    "Hi Revrica! I'd like to order:",
    ...cart.items.map((i) => `• ${i.qty} × ${displayName(i.product)}`),
    ...(buyer.fulfillment === "delivery" ? [`Delivery fee: ${formatNaira(DELIVERY_FEE)}`] : []),
    `Total: ${formatNaira(cart.subtotal + (buyer.fulfillment === "delivery" ? DELIVERY_FEE : 0))}`,
    `Name: ${buyer.name.trim()}`,
  ].join("\n");
  const waHref = order ? whatsappLink(message) : "#";
  const mailHref = order ? mailtoLink(`RevStore order ${order.ref}`, message) : "#";

  // ── Guards ──
  if (!checkout.ready) {
    return (
      <div className={styles.page}>
        <StorefrontHeader />
        <main aria-busy="true" className={styles.main} style={{ minHeight: 400 }} />
      </div>
    );
  }
  if (!order && cart.items.length === 0) {
    return (
      <div className={styles.page}>
        <StorefrontHeader />
        <main className={styles.main}>
          <div className={styles.empty}>
            <h1>Your cart is empty</h1>
            <p>Add a laptop from the shop to check out.</p>
            <Link className={styles.btnBuy} href="/products">Browse the shop</Link>
          </div>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  // What the summary shows: the frozen order once created, otherwise the live cart.
  // The delivery fee is kept out of the item list and shown on its own row below.
  const summaryLines: OrderLine[] = (order
    ? order.lines
    : cart.items.map((i) => ({
        productId: i.product.id,
        name: displayName(i.product),
        qty: i.qty,
        unitPrice: i.product.price ?? 0,
        lineTotal: i.lineTotal,
      }))
  ).filter((l) => l.productId !== DELIVERY_FEE_ID);
  const delivering = buyer.fulfillment === "delivery";
  // Same rule as the server: delivery adds the fee, every time. After the order is saved its own total already has it.
  const summaryTotal = order ? order.total : cart.subtotal + (delivering ? DELIVERY_FEE : 0);
  // A Spin and win prize can make delivery free; the server decides that when the order is saved.
  const deliveryFee = order?.lines.find((l) => l.productId === DELIVERY_FEE_ID)?.lineTotal ?? DELIVERY_FEE;
  const itemsTotal = summaryLines.reduce((sum, l) => sum + l.lineTotal, 0);
  const regularTotal = summaryLines.reduce((sum, l) => sum + (getProduct(l.productId)?.compareAtPrice ?? l.unitPrice) * l.qty, 0);
  const discount = Math.max(0, regularTotal - itemsTotal);
  const hasTracked = summaryLines.some((l) => isMdmTracked(l.productId));
  const hasSaleItem = discount > 0;

  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <main className={styles.main}>
        <h1 className={styles.title}>Checkout</h1>

        <div className={styles.layout}>
          <div className={styles.left}>
            {/* ── Step 1: details ── */}
            {step === 0 && (
              <form id="checkout-form" noValidate onSubmit={placeOrder} style={{ display: "contents" }}>
                <section className={styles.card}>
                  <h2 className={styles.h2}>Your details</h2>
                  <div className={styles.grid}>
                    <Field error={errors.name} label="Full name">
                      <input aria-invalid={Boolean(errors.name)} autoComplete="name" className={`${styles.input} ${errors.name ? styles.inputError : ""}`}
                        name="name" onChange={(e) => update("name", e.target.value)} value={buyer.name} />
                    </Field>
                    <Field error={errors.phone} hint="We confirm your order on this number" label="Phone number">
                      <input aria-invalid={Boolean(errors.phone)} autoComplete="tel" className={`${styles.input} ${errors.phone ? styles.inputError : ""}`}
                        inputMode="tel" name="phone" onChange={(e) => update("phone", e.target.value)} placeholder="+234" type="tel" value={buyer.phone} />
                    </Field>
                    <Field error={errors.email} label="Email">
                      <input aria-invalid={Boolean(errors.email)} autoComplete="email" className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
                        inputMode="email" name="email" onChange={(e) => update("email", e.target.value)} type="email" value={buyer.email} />
                    </Field>
                  </div>
                </section>

                <section className={styles.card}>
                  <h2 className={styles.h2}>Delivery or pickup</h2>
                  <fieldset className={styles.fieldset}>
                    <legend className={styles.srOnly}>Delivery or pickup</legend>
                    <div className={styles.choices}>
                      {([
                        ["delivery", "Deliver to me", `${formatNaira(DELIVERY_FEE)} delivery fee. We confirm the time with you on WhatsApp`],
                        ["pickup", "I’ll pick up in Ikeja", CONTACT.address],
                      ] as const).map(([value, label, sub]) => (
                        <label className={`${styles.choice} ${buyer.fulfillment === value ? styles.choiceOn : ""}`} key={value}>
                          <input checked={buyer.fulfillment === value} name="fulfillment" onChange={() => update("fulfillment", value)} type="radio" value={value} />
                          <span>
                            {label}
                            <small>{sub}</small>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {delivering && (
                    <Field error={errors.address} label="Delivery address">
                      <textarea aria-invalid={Boolean(errors.address)} autoComplete="street-address" className={`${styles.input} ${errors.address ? styles.inputError : ""}`}
                        name="address" onChange={(e) => update("address", e.target.value)} placeholder="Street, area, city and state" rows={3} value={buyer.address} />
                    </Field>
                  )}
                </section>

                <section className={styles.card}>
                  <h2 className={styles.h2}>Payment: bank transfer</h2>
                  <p className={styles.lead}>
                    After you place the order we show our account details and your order number. Send the receipt on WhatsApp so we can confirm.
                  </p>
                  {needsMdm && (
                    <div>
                      <label className={styles.consent}>
                        <input aria-invalid={Boolean(errors.mdmConsent)} checked={buyer.mdmConsent} name="mdmConsent"
                          onChange={(e) => update("mdmConsent", e.target.checked)} type="checkbox" />
                        <span>
                          I have read the{" "}
                          <Link href="/privacy" target="_blank">privacy policy</Link>.
                        </span>
                      </label>
                      {errors.mdmConsent && <span className={styles.error} role="alert">{errors.mdmConsent}</span>}
                    </div>
                  )}
                </section>

                {submitError && (
                  <div className={styles.submitError} role="alert">
                    <p>{submitError}</p>
                    <a href={whatsappLink(fallbackMessage)} rel="noopener noreferrer" target="_blank">Or send your order to us on WhatsApp</a>
                  </div>
                )}
              </form>
            )}

            {/* ── Step 2: payment ── */}
            {step === 1 && order && (
              <section className={styles.card}>
                {payEnabled && (
                  <>
                    <h2 className={styles.h2}>Pay online</h2>
                    <p className={styles.lead}>Pay <strong>{formatNaira(order.total)}</strong> with your card, a bank transfer or USSD. Your order is confirmed as soon as the payment goes through.</p>
                    <button className={styles.btnPay} disabled={paying} onClick={payOnline} type="button">
                      <Lock aria-hidden size={17} />
                      {paying ? "Opening Paystack…" : `Pay ${formatNaira(order.total)} securely`}
                    </button>
                    <small className={styles.payNote}>Secure payment by Paystack. We never see your card details.</small>
                    {payError && <div className={styles.submitError} role="alert"><p>{payError}</p></div>}
                    <hr className={styles.rule} />
                  </>
                )}
                <h2 className={styles.h2}>{payEnabled ? "Or pay by bank transfer" : "Pay by bank transfer"}</h2>
                {BANK_ACCOUNT ? (
                  <>
                    <p className={styles.lead}>
                      Transfer exactly <strong>{formatNaira(order.total)}</strong> and use your order reference as the transfer narration.
                      Then send us your receipt on WhatsApp.
                    </p>
                    <div className={styles.bank}>
                      <CopyValue display={formatNaira(order.total)} label="Amount" value={String(order.total)} />
                      <CopyValue label="Bank" value={BANK_ACCOUNT.bankName} />
                      <CopyValue label="Account name" value={BANK_ACCOUNT.accountName} />
                      <CopyValue label="Account number" value={BANK_ACCOUNT.accountNumber} />
                      <CopyValue label="Narration (order reference)" value={order.ref} />
                    </div>
                  </>
                ) : (
                  <>
                    <p className={styles.lead}>
                      Send your order to us on WhatsApp. Our team will reply with the account to pay into and confirm availability.
                      Keep your order reference handy.
                    </p>
                    <div className={styles.bank}>
                      <CopyValue label="Order reference" value={order.ref} />
                      <CopyValue display={formatNaira(order.total)} label="Amount" value={String(order.total)} />
                    </div>
                  </>
                )}

                <div className={styles.sendRow}>
                  <a className={styles.btnWa} href={waHref} onClick={markOpened} rel="noopener noreferrer" target="_blank">
                    <MessageCircle aria-hidden size={18} />
                    {BANK_ACCOUNT ? "I’ve paid, send the receipt on WhatsApp" : "Send order on WhatsApp"}
                  </a>
                  <a className={styles.btnGhost} href={mailHref} onClick={markOpened}>
                    <Mail aria-hidden size={16} /> Send by email instead
                  </a>
                </div>

                {checkout.opened && (
                  <div className={styles.sentCheck} role="status">
                    <p><strong>Did your message send?</strong> We can only process your order once we receive it.</p>
                    <button className={styles.btnDark} onClick={confirmSent} type="button">
                      <Check aria-hidden size={16} /> Yes, I’ve sent it
                    </button>
                    <small>Not yet? Use a button above to try again. Your cart is still saved.</small>
                  </div>
                )}

                <button className={styles.linkBtn} onClick={() => checkout.update({ order: null, opened: false })} type="button">
                  ← Edit details
                </button>
              </section>
            )}

            {/* ── Step 3: sent ── */}
            {step === 2 && order && (
              <section className={`${styles.card} ${styles.done}`}>
                <CheckCircle2 aria-hidden color="#146C43" size={44} />
                <h2 className={styles.h2}>Order {order.ref} sent</h2>
                <p className={styles.lead}>
                  Thank you. Once your message reaches us, our team will reply to confirm your order
                  {buyer.fulfillment === "delivery" ? " and delivery" : " and pickup"}.
                </p>
                <p className={styles.lead}>
                  Didn’t send? <a href={waHref} rel="noopener noreferrer" style={{ color: "#9E2430", textDecoration: "underline" }} target="_blank">Open WhatsApp again</a>{" "}
                  or <a href={mailHref} style={{ color: "#9E2430", textDecoration: "underline" }}>send by email</a>.
                </p>
                <Link className={styles.btnBuy} href="/products">Back to the shop</Link>
              </section>
            )}
          </div>

          <aside aria-labelledby="co-summary" className={styles.summary}>
            <h2 className={styles.h2} id="co-summary">Order summary</h2>
            {summaryLines.map((l) => {
              const p = getProduct(l.productId);
              return (
                <div className={styles.item} key={l.productId}>
                  <span className={styles.thumb}>
                    {p?.image && <Image alt="" height={48} src={p.image} style={{ width: "auto", height: "auto", maxWidth: 68, maxHeight: 48 }} width={68} />}
                  </span>
                  <span className={styles.itemText}>
                    <strong style={{ fontWeight: 600 }}>{l.name}</strong>
                    <small>{isMdmTracked(l.productId) ? "Office and MDM · " : ""}Qty {l.qty}</small>
                    {step === 0 && <Link href="/cart">Change</Link>}
                  </span>
                  {!hasSaleItem && <span className={styles.itemAmount}>{formatNaira(l.lineTotal)}</span>}
                </div>
              );
            })}
            {hasSaleItem && (
              <>
                <div className={styles.row}><span>Regular price</span><span>{formatNaira(regularTotal)}</span></div>
                <div className={`${styles.row} ${styles.save}`}><span>Christmas discount</span><span>-{formatNaira(discount)}</span></div>
              </>
            )}
            <div className={styles.row}>
              <span>{delivering ? "Delivery" : "Pickup"}</span>
              <span>{!delivering ? "Free" : deliveryFee === 0 ? "Free, your prize" : formatNaira(deliveryFee)}</span>
            </div>
            <div className={styles.totalRow}>
              <strong>Total</strong>
              <strong className={styles.total}>{formatNaira(summaryTotal)}</strong>
            </div>

            {saleActive && hasSaleItem && hasTracked && (
              <p className={styles.note}>
                {NEW_LANDING
                  ? `The first ${FREE_TAB_SPOTS} people to buy get a free Rev Tab. Your place is set when your payment is confirmed.`
                  : `If you registered among the first ${FREE_TAB_SPOTS}, use the same phone number to claim your Rev Tab.`}
              </p>
            )}
            {SPIN_OPEN && step === 0 && (
              <p className={styles.note}>Won on Spin and win? Use the same phone number and we take your prize off when you place the order.</p>
            )}
            {order && <p className={styles.ref}>Order reference <strong>{order.ref}</strong></p>}

            {step === 0 && (
              <>
                <button className={styles.place} disabled={submitting} form="checkout-form" type="submit">
                  {submitting ? "Placing order…" : "Place order"}
                </button>
                <a className={styles.alt} href={whatsappLink(fallbackMessage)} rel="noopener noreferrer" target="_blank">
                  Prefer to order on WhatsApp?
                </a>
              </>
            )}
          </aside>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
