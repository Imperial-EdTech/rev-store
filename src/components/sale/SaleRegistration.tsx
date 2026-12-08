"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState, type FormEvent } from "react";
import { formatNaira, getProduct } from "@/lib/catalog";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { FREE_TAB_SPOTS } from "@/lib/sale";
import { BUYER_TYPES, SALE_LAPTOPS, saleRegistrationSchema, type SaleRegistrationResult } from "@/lib/sale-registration/schema";
import { fieldErrors } from "@/lib/validation";
import { useSale } from "@/lib/use-sale";
import styles from "./sale.module.css";

type FieldKey = "fullName" | "phone" | "email" | "buyerType" | "state" | "laptop" | "consent";

/** Free tablets left, from the server; null until it answers (or if it can't). */
function useSpotsLeft(refreshKey: unknown) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/sale/spots", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d && typeof d.spotsLeft === "number") setLeft(d.spotsLeft);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);
  return left;
}

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <span className={styles.error} id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function RegistrationForm() {
  const uid = useId();
  const [values, setValues] = useState({
    fullName: "", phone: "", email: "", buyerType: "parent", state: "Lagos", laptop: "orion", consent: false,
  });
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<SaleRegistrationResult | null>(null);
  const spotsLeft = useSpotsLeft(done);

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const id = (k: string) => `${uid}-${k}`;
  const invalid = (k: FieldKey) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `${id(k)}-error` } : {});

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    const parsed = saleRegistrationSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors<FieldKey>(parsed.error));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/sale/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(typeof body.error === "string" ? body.error : "Something went wrong. Please try again.");
        return;
      }
      setDone(body as SaleRegistrationResult);
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const taken = spotsLeft === null ? 0 : FREE_TAB_SPOTS - spotsLeft;

  if (done) {
    return (
      <div className={styles.card} role="status">
        <div className={styles.done}>
          <h2 className={styles.title} style={{ fontSize: 24 }}>
            {done.winsTab ? "You're in the first 10!" : "You're registered"}
          </h2>
          <p style={{ margin: 0, lineHeight: 1.6 }}>
            {done.winsTab
              ? `You're number ${done.position}, so a free Rev Tab is reserved for you. We'll confirm on WhatsApp.`
              : `You're number ${done.position}. The 10 free tablets are taken, but the 20% sale price is yours until the sale ends.`}
          </p>
          <p className={styles.ref}>Your reference: {done.ref}</p>
          <Link className={styles.btnBuy} href="/products/orion" style={{ alignSelf: "flex-start" }}>
            Shop the sale
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className={styles.card} noValidate onSubmit={onSubmit}>
      <div className={styles.cardHead}>
        <h2 className={styles.title} style={{ fontSize: 24 }}>Register</h2>
        {spotsLeft !== null && (
          <span className={styles.count}>
            {spotsLeft === 0 ? "All tablets claimed" : `${spotsLeft} of ${FREE_TAB_SPOTS} tablets left`}
          </span>
        )}
      </div>
      <div aria-hidden className={styles.bar}>
        {Array.from({ length: FREE_TAB_SPOTS }, (_, i) => (
          <span className={`${styles.seg} ${i < taken ? styles.segTaken : ""}`} key={i} />
        ))}
      </div>

      <Field error={errors.fullName} id={id("name")} label="Full name">
        <input autoComplete="name" className={`${styles.input} ${errors.fullName ? styles.inputError : ""}`} id={id("name")}
          onChange={(e) => set("fullName", e.target.value)} type="text" value={values.fullName} {...invalid("fullName")} />
      </Field>
      <Field error={errors.phone} id={id("phone")} label="Phone number on WhatsApp">
        <input autoComplete="tel" className={`${styles.input} ${errors.phone ? styles.inputError : ""}`} id={id("phone")} inputMode="tel"
          onChange={(e) => set("phone", e.target.value)} placeholder="0801 234 5678" type="tel" value={values.phone} {...invalid("phone")} />
      </Field>
      <Field error={errors.email} id={id("email")} label="Email">
        <input autoComplete="email" className={`${styles.input} ${errors.email ? styles.inputError : ""}`} id={id("email")}
          onChange={(e) => set("email", e.target.value)} type="email" value={values.email} {...invalid("email")} />
      </Field>
      <div className={styles.two}>
        <Field error={errors.buyerType} id={id("buyer")} label="I'm buying as a">
          <select className={styles.input} id={id("buyer")} onChange={(e) => set("buyerType", e.target.value)} value={values.buyerType}>
            {BUYER_TYPES.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </Field>
        <Field error={errors.state} id={id("state")} label="State">
          <select className={styles.input} id={id("state")} onChange={(e) => set("state", e.target.value)} value={values.state}>
            {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Which laptop?</legend>
        <div className={styles.two} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
          {SALE_LAPTOPS.map((lap) => {
            const p = getProduct(lap)!;
            const on = values.laptop === lap;
            return (
              <label className={`${styles.choice} ${on ? styles.choiceOn : ""}`} key={lap}>
                <input checked={on} name="laptop" onChange={() => set("laptop", lap)} type="radio" value={lap} />{" "}
                {p.name.replace("Rev ", "")}
                <br />
                <strong>{formatNaira(p.price!)}</strong>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div>
        <label className={styles.consent}>
          <input checked={values.consent} onChange={(e) => set("consent", e.target.checked)} style={{ marginTop: 4 }} type="checkbox" {...invalid("consent")} />
          <span>I accept the sale terms. You may contact me about this registration.</span>
        </label>
        {errors.consent && <span className={styles.error} id={`${id("consent")}-error`} role="alert">{errors.consent}</span>}
      </div>
      {formError && <p className={styles.formError} role="alert" style={{ margin: 0 }}>{formError}</p>}
      <button className={styles.submit} disabled={busy} type="submit">
        {busy ? "Registering…" : "Register for the sale"}
      </button>
    </form>
  );
}

export function SalePage() {
  const { active, ready, left } = useSale();
  const orion = getProduct("orion")!;
  const aelia = getProduct("aelia")!;

  if (!active) {
    return (
      <div className={styles.ended}>
        <h1 className={styles.title} style={{ fontSize: 36 }}>The Christmas Sale has ended</h1>
        <p style={{ margin: 0, lineHeight: 1.7, color: "#3F3835" }}>
          Thank you to everyone who registered. Rev laptops are still available at their regular prices.
        </p>
        <Link className={styles.btnBuy} href="/products">Shop all devices</Link>
      </div>
    );
  }

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <p style={{ margin: 0, fontWeight: 700, color: "#F3C46B" }}>Revrica Christmas Sale</p>
            <h1 className={`${styles.title} ${styles.h1}`}>The first {FREE_TAB_SPOTS} to register get a Rev Tab, free</h1>
            <p style={{ margin: 0, color: "#EBD8D5", lineHeight: "28px", fontSize: 17 }}>
              And Rev Orion and Rev Aelia are 20% off until Tuesday, 22 December.
            </p>
            <p style={{ margin: 0, fontSize: 18 }}>
              <strong style={{ fontWeight: 800 }}>
                {ready ? left.days : "--"} days, {ready ? left.hours : "--"} hours
              </strong>{" "}
              <span style={{ color: "#EBD8D5" }}>left</span>
            </p>
            <div className={styles.tabRow}>
              <Image alt="Rev Tab 10 inch, back view" height={330} src="/devices/rev_tablet.png"
                style={{ width: 220, height: 330, objectFit: "contain", transform: "rotate(-6deg)" }} width={220} />
              <ul className={styles.tabSpecs}>
                <li><strong style={{ color: "#fff" }}>Rev Tab 10″</strong></li>
                <li>10.1″ IPS display</li>
                <li>Android 13 with Play Store</li>
                <li>Up to 10 hours of battery</li>
                <li>1 year warranty, local support</li>
              </ul>
            </div>
          </div>
          <RegistrationForm />
        </div>
      </section>

      <main className={styles.main}>
        <section className={styles.row}>
          <div className={styles.rowHead}><h2 className={`${styles.title} ${styles.h2}`}>What happens next</h2></div>
          <ol className={styles.rowBody}>
            <li><strong>You register.</strong> We note the time, so places are first come, first served.</li>
            <li><strong>We confirm on WhatsApp.</strong> You&apos;ll know whether you are among the first {FREE_TAB_SPOTS}.</li>
            <li><strong>You buy at the sale price.</strong> Pay by bank transfer before the sale closes.</li>
          </ol>
        </section>

        <section className={styles.products}>
          {[orion, aelia].map((p) => (
            <Link className={styles.product} href={`/products/${p.id}`} key={p.id}>
              <span className={styles.productImg}>
                <Image alt={p.name} height={160} src={p.image!} style={{ width: 220, height: "auto", display: "block" }} width={220} />
              </span>
              <span style={{ flex: "1 1 200px", display: "flex", flexDirection: "column", gap: 4 }}>
                <strong className={styles.title} style={{ fontSize: 19, fontWeight: 600 }}>{p.name}</strong>
                <span>
                  <strong style={{ fontSize: 22 }}>{formatNaira(p.price!)}</strong>{" "}
                  {p.compareAtPrice && <s style={{ color: "#5F5755" }}>{formatNaira(p.compareAtPrice)}</s>}
                </span>
                <span style={{ color: "#9E2430", fontWeight: 600, fontSize: 14 }}>View laptop →</span>
              </span>
            </Link>
          ))}
        </section>

        <section className={styles.row}>
          <div className={styles.rowHead}><h2 className={`${styles.title} ${styles.h2}`}>Sale terms</h2></div>
          <ul className={styles.rowBody} style={{ color: "#3F3835", lineHeight: "32px" }}>
            <li>20% off applies to Rev Orion 12″ and Rev Aelia 14″.</li>
            <li>One free Rev Tab per person, for the first {FREE_TAB_SPOTS} valid registrations.</li>
            <li>The sale ends on 22 December 2026.</li>
          </ul>
        </section>
      </main>
    </>
  );
}
