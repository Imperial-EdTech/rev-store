"use client";

import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { StoreLogo } from "@/components/StoreLogo";
import { formatNaira } from "@/lib/catalog";
import { DELIVERY_FEE } from "@/lib/orders/delivery";
import { isSaleActive } from "@/lib/sale";
import {
  claimSchema,
  PRIZES,
  PRIZES_END_TEXT,
  WHEEL,
  type ClaimResult,
  type Landing,
  type PrizeId,
  type SpinMode,
  type SpinResult,
} from "@/lib/spin/config";
import { startSnowfall } from "./snowfall";
import { Wheel, WheelSnowman } from "./Wheel";

/** The team preview can choose where the wheel lands, to see every result. */
const TRY: [Landing, string][] = [
  ["tab", "Free Rev Tab"],
  ["ship", "Free delivery"],
  ["off", "20% off"],
  ["again", "Spin again"],
  ["none", "Try again"],
];
const SPIN_MS = 5000;
const OFFLINE = "We couldn’t reach our server. Check your connection and try again.";

/** What the dialog shows. `had`: the number typed already had a prize. */
type View =
  | { step: "again" }
  | { step: "none" }
  | { step: "win"; prize: PrizeId }
  | { step: "claimed" | "had"; prize: PrizeId; won: PrizeId; code: string; used: boolean; phone: string };

async function post<T>(url: string, body: unknown): Promise<{ value: T } | { error: string }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => null);
    return res.ok && data ? { value: data as T } : { error: data?.error ?? "Something went wrong. Please try again." };
  } catch {
    return { error: OFFLINE };
  }
}

export function SpinGame({ mode }: { mode: SpinMode }) {
  const trial = mode === "trial";
  const [angle, setAngle] = useState(0);
  const [ms, setMs] = useState(0);
  const [stage, setStage] = useState<"" | "busy" | "spin" | "won">("");
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const snow = useRef<ReturnType<typeof startSnowfall> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    snow.current = startSnowfall(canvas.current!);
    return () => {
      snow.current?.stop();
      clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    const d = dialog.current!;
    if (view && !d.open) d.showModal();
    if (!view && d.open) d.close();
    if (view) {
      d.scrollTop = 0;
      d.querySelector("h2")?.focus();
    }
  }, [view]);

  async function spin(prize?: Landing) {
    if (stage === "busy" || stage === "spin") return;
    setView(null);
    setError("");
    setStage("busy");
    const result = await post<SpinResult>("/api/spin", trial ? { trial, prize } : {});
    if ("error" in result) {
      setStage("");
      setError(result.error);
      return;
    }
    const { landing, claimed } = result.value;
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : SPIN_MS;
    const spots = WHEEL.flatMap((w, i) => (w === landing ? [i] : []));
    const spot = spots[Math.floor(Math.random() * spots.length)];
    setMs(time);
    setAngle((a) => Math.ceil(a / 360) * 360 + (time ? 2160 : 0) + 360 - spot * 45 + Math.random() * 30 - 15);
    setStage("spin");
    timer.current = setTimeout(() => {
      setStage("won");
      if (ring.current) snow.current?.burst(ring.current);
      setView(land(landing, claimed));
    }, time + 350);
  }

  const playing = stage === "busy" || stage === "spin";
  const open = mode === "open" || trial;

  return (
    <>
      <section className={`sp-stage ${stage === "spin" ? "sp-spinning" : stage === "won" ? "sp-won" : ""}`}>
        <svg aria-hidden className="sp-hills" preserveAspectRatio="none" viewBox="0 0 1440 300">
          <defs>
            <linearGradient id="sp-ground" x2="0" y2="1">
              <stop offset="0" stopColor="var(--sp-snowtop)" />
              <stop offset=".75" stopColor="var(--sp-bg)" />
            </linearGradient>
          </defs>
          <path d="M0 120C240 20 420 90 700 70S1180 0 1440 60V300H0Z" fill="var(--sp-hill)" />
          <path d="M0 170C260 100 520 150 780 130S1240 90 1440 130V300H0Z" fill="url(#sp-ground)" />
        </svg>
        <canvas aria-hidden className="sp-flakes" ref={canvas} />

        <div className="sp-in">
          <header className="sp-head">
            <StoreLogo compact onDark />
            <Link href="/">Visit the shop</Link>
          </header>
          <main className="sp-play">
            <div className="sp-say">
              <h1>This Christmas, spin and win</h1>
              <p>A free Rev Tab, free delivery or 20% off a Rev laptop. One tap and the wheel decides.</p>
            </div>
            <div className="sp-ring" ref={ring}>
              <Wheel angle={angle} ms={ms} />
              <WheelSnowman />
            </div>
            <div className="sp-act">
              {open ? (
                <button className="sp-btn sp-btn-light" disabled={playing} onClick={() => spin()} type="button">
                  {playing ? "Good luck…" : "Spin the wheel"}
                </button>
              ) : (
                <Link className="sp-btn sp-btn-light" href="/">
                  See Rev laptops
                </Link>
              )}
              <p aria-live="polite" className={error ? "sp-oops" : undefined}>
                {error ||
                  (mode === "ended"
                    ? "The game has ended. Thank you for playing."
                    : trial
                      ? "Team preview. Prizes are not real and nothing is saved."
                      : "One prize per phone number.")}
              </p>
            </div>
          </main>
        </div>

        <dialog
          aria-labelledby="sp-title"
          className="sp-dialog"
          onClick={(e) => e.target === e.currentTarget && setView(null)}
          onClose={() => {
            setView(null);
            setStage((s) => (s === "won" ? "" : s));
          }}
          ref={dialog}
        >
          {view && (
            <>
              <button aria-label="Close" className="sp-x" onClick={() => setView(null)} type="button">
                <X aria-hidden size={20} />
              </button>
              {view.step === "again" ? (
                <>
                  <Art landing="again" />
                  <div className="sp-body">
                    <h2 id="sp-title" tabIndex={-1}>
                      You get another spin
                    </h2>
                    <p>Not a prize yet, but this one is on us.</p>
                    <button className="sp-btn" onClick={() => spin()} type="button">
                      Spin again
                    </button>
                  </div>
                </>
              ) : view.step === "none" ? (
                <>
                  <Art landing="none" />
                  <div className="sp-body">
                    <h2 id="sp-title" tabIndex={-1}>
                      Not this time
                    </h2>
                    <p>Come back and try again tomorrow. The wheel is here until 5 January.</p>
                    <Link className="sp-btn" href="/#deals">
                      See the Christmas deals
                    </Link>
                  </div>
                </>
              ) : view.step === "win" ? (
                <Claim key={view.prize} onDone={setView} prize={view.prize} trial={trial} />
              ) : (
                <Prize view={view} onOther={() => setView({ step: "win", prize: view.won })} trial={trial} />
              )}
            </>
          )}
        </dialog>
      </section>
      {trial && (
        <div className="sp-pick sp-in">
          <span>For the team: choose a result to see</span>
          {TRY.map(([landing, label]) => (
            <button disabled={playing} key={landing} onClick={() => spin(landing)} type="button">
              {label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function land(landing: Landing, claimed?: ClaimResult): View {
  if (landing === "again" || landing === "none") return landing === "again" ? { step: "again" } : { step: "none" };
  if (!claimed) return { step: "win", prize: landing };
  return { step: "claimed", prize: landing, won: landing, code: claimed.code, used: false, phone: "" };
}

function Art({ landing }: { landing: Landing }) {
  const words = landing === "again" || landing === "none";
  return (
    <div className={`sp-art ${landing === "ship" || landing === "again" ? "sp-green" : ""}`}>
      {words ? (
        <b>{landing === "again" ? "Again!" : "So close"}</b>
      ) : (
        <Image
          alt=""
          height={landing === "off" ? 225 : 270}
          src={landing === "off" ? "/design/hero-orion.webp" : "/landing/rev-tab-back.webp"}
          width={landing === "off" ? 300 : 180}
        />
      )}
    </div>
  );
}

/** The form that ties the prize to a phone number. */
function Claim({ prize, trial, onDone }: { prize: PrizeId; trial: boolean; onDone: (v: View) => void }) {
  const p = PRIZES[prize];
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<{ on: "phone" | "form"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const phoneInput = useRef<HTMLInputElement>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const parsed = claimSchema.safeParse({ phone });
    if (!parsed.success) {
      setError({ on: "phone", text: `${parsed.error.issues[0].message}.` });
      phoneInput.current?.focus();
      return;
    }
    setError(null);
    setSaving(true);
    const result = await post<ClaimResult>("/api/spin/claim", { ...parsed.data, ...(trial ? { trial, prize } : {}) });
    setSaving(false);
    if ("error" in result) return setError({ on: "form", text: result.error });
    const r = result.value;
    onDone({ step: r.new ? "claimed" : "had", prize: r.prize, won: prize, code: r.code, used: r.status !== "claimed", phone });
  }

  return (
    <>
      <Art landing={prize} />
      <div className="sp-body">
        <h2 id="sp-title" tabIndex={-1}>
          You’ve won {p.name}
        </h2>
        <p>
          {prize === "tab"
            ? "Enter your phone number to claim it. We will call you on it."
            : "Enter your phone number to claim it. Use the same number when you order."}
        </p>
        <form noValidate onSubmit={submit}>
          <label>
            Phone number
            <input
              aria-describedby={error ? "sp-err" : undefined}
              aria-invalid={error?.on === "phone"}
              autoComplete="tel"
              inputMode="tel"
              onChange={(e) => {
                setPhone(e.target.value);
                setError(null);
              }}
              placeholder="0801 234 5678"
              ref={phoneInput}
              type="tel"
              value={phone}
            />
          </label>
          {error && (
            <p className="sp-err" id="sp-err" role="alert">
              {error.text}
            </p>
          )}
          <button className="sp-btn" disabled={saving}>
            {saving ? "Saving…" : "Claim my prize"}
          </button>
          <p className="sp-small">We only use your number for this prize and your order.</p>
        </form>
      </div>
    </>
  );
}

function Prize({ view, trial, onOther }: { view: Extract<View, { step: "claimed" | "had" }>; trial: boolean; onOther: () => void }) {
  const p = PRIZES[view.prize];
  const sale = isSaleActive();
  const had = view.step === "had";
  const shop = view.prize === "off" ? "/#deals" : "/products";

  let title = `Your ${{ tab: "Rev Tab", ship: "free delivery", off: "20% off" }[view.prize]} is saved`;
  let text = "";
  if (had) {
    title = "This number already has a prize";
    text = `It won ${p.name}. It is one prize per phone number, ${view.used ? "and that one has been used" : "so that one is still yours"}.`;
  } else if (view.prize === "tab") {
    text = `We will call you${view.phone ? ` on ${view.phone}` : ""} to arrange how you get it. Keep your prize code.`;
  } else if (view.prize === "ship") {
    text = `Order with the same phone number and we take the ${formatNaira(DELIVERY_FEE)} delivery fee off. Use it by ${PRIZES_END_TEXT}.`;
  } else {
    text = sale
      ? `Rev laptops are 20% off for everyone until 5 January. Your prize keeps that price for you until ${PRIZES_END_TEXT}. Order with the same phone number.`
      : `Order a Rev Orion or Rev Aelia with the same phone number by ${PRIZES_END_TEXT} and we take 20% off one laptop.`;
  }

  const share = () => {
    const words = `I just won ${p.name} from Revrica. This Christmas, spin and win! ${window.location.origin}/spin`;
    window.open(`https://wa.me/?text=${encodeURIComponent(words)}`, "_blank", "noopener");
  };

  return (
    <>
      <Art landing={view.prize} />
      <div className="sp-body">
        <h2 id="sp-title" tabIndex={-1}>
          {title}
        </h2>
        <p>{text}</p>
        {trial && <p className="sp-small">Team preview: nothing was saved.</p>}
        {!had && (
          <div className="sp-code">
            <span>Your prize code</span>
            <strong>{view.code}</strong>
          </div>
        )}
        <Link className="sp-btn" href={shop}>
          Shop now
        </Link>
        {had ? (
          <button className="sp-btn sp-btn-line" onClick={onOther} type="button">
            Try another number
          </button>
        ) : (
          <button className="sp-btn sp-btn-line" onClick={share} type="button">
            Tell a friend on WhatsApp
          </button>
        )}
      </div>
    </>
  );
}
