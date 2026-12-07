"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, ClipboardCheck, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import {
  allQuestions,
  auditSections,
  type AuditOption
} from "@/lib/audit-data";
import { roles } from "@/lib/data";
import { techAuditRequestSchema } from "@/lib/tech-audits/schema";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import styles from "./audit.module.css";

// ─── Schema ────────────────────────────────────────────────────────────────────
// Shared with POST /api/tech-audit: src/lib/tech-audits/schema.ts. Answers are
// keyed by question number; unanswered questions are simply left out of scoring.
const schema = techAuditRequestSchema;

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

const TOTAL_STEPS = allQuestions.length + 1; // 20 questions + contact step
const CONTACT_STEP = allQuestions.length; // 0-indexed

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getSectionForStep(step: number) {
  if (step >= allQuestions.length) return null;
  const question = allQuestions[step];
  return auditSections.find((s) =>
    s.questions.some((q) => q.number === question.number)
  ) ?? null;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TechAuditPage() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: "School Owner", answers: {} }
  });

  const answers = watch("answers") ?? {};
  const [submitError, setSubmitError] = useState<string | null>(null);

  function toggleOption(questionNumber: number, letter: AuditOption["letter"]) {
    const key = String(questionNumber);
    const current = (answers[key] ?? []) as AuditOption["letter"][];
    const next = current.includes(letter)
      ? current.filter((l) => l !== letter)
      : [...current, letter];
    (setValue as (path: string, value: unknown) => void)(`answers.${key}`, next);
  }

  function goNext() {
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(values: FormValues) {
    if (step !== CONTACT_STEP) return;
    setSubmitError(null);
    try {
      const res = await fetch("/api/tech-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setSubmitError(body?.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.push("/tech-audit/success");
    } catch {
      setSubmitError("Could not reach the server. Check your connection and try again.");
    }
  }

  if (!started) return <TechAuditLanding onStart={() => setStarted(true)} />;

  const isContactStep = step === CONTACT_STEP;
  const currentQuestion = isContactStep ? null : allQuestions[step];
  const currentSection = getSectionForStep(step);
  const selectedLetters = currentQuestion
    ? ((answers[String(currentQuestion.number)] ?? []) as AuditOption["letter"][])
    : [];
  const pct = Math.round(((step + 1) / TOTAL_STEPS) * 100);

  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <main className={styles.narrow}>
        <button className={styles.backLink} onClick={() => setStarted(false)} type="button">← Back</button>

        <div className={styles.card}>
          <div className={styles.progressMeta}>
            <span>
              {isContactStep
                ? "Your details"
                : `${currentSection?.title} · Question ${currentQuestion?.number} of ${allQuestions.length}`}
            </span>
            <span>{pct}%</span>
          </div>
          <div aria-hidden className={styles.bar}><span style={{ width: `${pct}%` }} /></div>

          <form
            noValidate
            onKeyDown={(e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") e.preventDefault(); }}
            onSubmit={handleSubmit(onSubmit)}
          >
            {!isContactStep && currentQuestion && currentSection && (
              <fieldset className={styles.stack} key={step}>
                <legend className={styles.h2}>{currentQuestion.number}. {currentQuestion.title}</legend>
                <p className={styles.hint}>{currentQuestion.instruction}</p>
                <div className={styles.choices}>
                  {currentQuestion.options.map((option) => {
                    const checked = selectedLetters.includes(option.letter);
                    return (
                      <label className={`${styles.choice} ${checked ? styles.choiceOn : ""}`} key={option.letter}>
                        <input
                          checked={checked}
                          onChange={() => toggleOption(currentQuestion.number, option.letter)}
                          type="checkbox"
                        />
                        <span>{option.text}</span>
                      </label>
                    );
                  })}
                </div>
                <p className={styles.hint}>Tick all that apply. You may leave this question blank and continue.</p>
              </fieldset>
            )}

            {isContactStep && (
              <div className={styles.stack}>
                <div>
                  <h2 className={styles.h2}>Where should we send your results?</h2>
                  <p className={styles.hint}>We’ll review your responses and reach out to schedule your free audit.</p>
                </div>
                <Field error={errors.schoolName?.message} label="School or organisation">
                  <input className={styles.input} placeholder="e.g. Greenfield International School" {...register("schoolName")} />
                </Field>
                <Field error={errors.contactName?.message} label="Your full name">
                  <input autoComplete="name" className={styles.input} placeholder="Enter full name" {...register("contactName")} />
                </Field>
                <div className={styles.two}>
                  <Field error={errors.email?.message} label="Email address">
                    <input autoComplete="email" className={styles.input} placeholder="name@example.com" type="email" {...register("email")} />
                  </Field>
                  <Field error={errors.phone?.message} label="Phone number">
                    <input autoComplete="tel" className={styles.input} placeholder="+234..." {...register("phone")} />
                  </Field>
                </div>
                <div className={styles.two}>
                  <Field error={errors.role?.message} label="Your role">
                    <select className={styles.input} {...register("role")}>
                      {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </Field>
                  <Field label="Roughly how many devices?">
                    <input className={styles.input} placeholder="e.g. 30, or ‘not sure’" {...register("deviceEstimate")} />
                  </Field>
                </div>
                <Field label="Anything else we should know? (optional)">
                  <textarea className={`${styles.input} ${styles.textarea}`} placeholder="Tell us anything useful about your setup." {...register("notes")} />
                </Field>
                <p className={styles.hint}>
                  Requesting an audit doesn’t commit your school to any product or programme. The audit itself is completely free.
                </p>
                {submitError && <p className={styles.submitError} role="alert">{submitError}</p>}
              </div>
            )}

            <div className={styles.nav}>
              <button className={styles.back} disabled={step === 0} onClick={goBack} type="button">Back</button>
              {step < CONTACT_STEP ? (
                <button className={styles.next} onClick={goNext} type="button">
                  Continue <ArrowRight aria-hidden size={16} />
                </button>
              ) : (
                <button className={styles.next} disabled={isSubmitting} type="submit">
                  {isSubmitting ? "Submitting…" : "Request my free audit"}
                </button>
              )}
            </div>
          </form>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}

// ─── Landing ──────────────────────────────────────────────────────────────────

function TechAuditLanding({ onStart }: { onStart: () => void }) {
  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <main className={styles.wide}>
        <section className={styles.hero}>
          <h1 className={styles.heroTitle}>Find out exactly what your school needs</h1>
          <p className={styles.lead}>
            Answer 20 questions on your classrooms, teachers, infrastructure and strategy. Our team will review your answers and tell you what to prioritise, and how Revrica can help.
          </p>
          <div className={styles.heroActions}>
            <button className={styles.btnBuyBtn} onClick={onStart} type="button">
              Start the assessment <ArrowRight aria-hidden size={16} />
            </button>
            <Link className={styles.btnGhost} href="/early-access">Join the waitlist instead</Link>
          </div>
          <p className={styles.hint}>Takes 5 to 8 minutes. No cost, no obligation.</p>
        </section>

        <section className={styles.three}>
          {[
            { icon: ClipboardCheck, title: "4 sections, 20 questions", body: "Students, teachers, infrastructure and strategy. Tick all that apply per question." },
            { icon: ShieldCheck, title: "A real audit follows", body: "Our team reviews your answers and schedules a full on-site or remote audit." },
            { icon: Sparkles, title: "No cost, no catch", body: "The audit is completely free. What you do with the recommendations is up to you." }
          ].map((item) => (
            <div className={styles.feature} key={item.title}>
              <span className={styles.featureIcon}><item.icon aria-hidden size={22} /></span>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </div>
          ))}
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
      {error ? <span className={styles.error}>{error}</span> : null}
    </label>
  );
}
