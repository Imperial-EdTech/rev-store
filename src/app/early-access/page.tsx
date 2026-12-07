"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { interests, roles } from "@/lib/data";
import { waitlistLeadSchema } from "@/lib/leads/schema";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import styles from "./early-access.module.css";

// Shared with POST /api/leads: src/lib/leads/schema.ts
const schema = waitlistLeadSchema;

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

const stepFields: Array<Array<keyof FormInput>> = [
  ["fullName", "email", "phone"],
  ["organization", "role"],
  ["interests"],
  ["deviceCount", "notes"]
];

export default function EarlyAccessPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { kind: "waitlist", role: "Teacher", interests: [] }
  });
  const watchedInterests = watch("interests") ?? [];

  // The footer's "Get deal updates" form sends its email and WhatsApp number here.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const email = q.get("email");
    const phone = q.get("phone");
    if (email) setValue("email", email);
    if (phone) setValue("phone", phone);
  }, [setValue]);

  async function nextStep(event?: React.MouseEvent) {
    event?.preventDefault();
    event?.stopPropagation();
    const ok = await trigger(stepFields[step]);
    if (ok) setStep((value) => Math.min(value + 1, 3));
  }

  const [submitError, setSubmitError] = useState<string | null>(null);

  async function onSubmit(values: FormValues) {
    // Guard: only the explicit Submit button on the final step may ever
    // call this. Whatever event path got us here (click, Enter, a stray
    // bubbled submit from an animated button), if we're not on step 3 this
    // is not a real submission attempt — ignore it.
    if (step !== 3) return;

    setSubmitError(null);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setSubmitError(body?.error ?? "Something went wrong. Please try again.");
        return;
      }

      router.push("/success?type=waitlist");
    } catch {
      setSubmitError("Could not reach the server. Check your connection and try again.");
    }
  }

  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <main className={styles.main}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Tell us what you’re interested in</h1>
          <p className={styles.lead}>
            Devices, training or school technology. Tell us what you’re interested in, and we’ll reach out.
          </p>
        </div>

        <div className={styles.card}>
          <p className={styles.stepLabel}>Step {step + 1} of 4</p>
          <div aria-hidden className={styles.progress}>
            {[0, 1, 2, 3].map((i) => <span className={i <= step ? styles.on : undefined} key={i} />)}
          </div>
          <form
            noValidate
            onKeyDown={(event) => {
              // Enter never submits: only the explicit Submit button on the last step does.
              if (event.key === "Enter" && (event.target as HTMLElement).tagName !== "TEXTAREA") event.preventDefault();
            }}
            onSubmit={handleSubmit(onSubmit)}
          >
            {step === 0 && (
              <div className={styles.stack}>
                <StepTitle text="We’ll use this to follow up with you." title="Your details" />
                <Field error={errors.fullName?.message} label="Full name">
                  <input autoComplete="name" className={styles.input} placeholder="Enter full name" {...register("fullName")} />
                </Field>
                <Field error={errors.email?.message} label="Email address">
                  <input autoComplete="email" className={styles.input} placeholder="name@example.com" type="email" {...register("email")} />
                </Field>
                <Field error={errors.phone?.message} label="Phone number">
                  <input autoComplete="tel" className={styles.input} placeholder="+234..." {...register("phone")} />
                </Field>
              </div>
            )}

            {step === 1 && (
              <div className={styles.stack}>
                <StepTitle text="Help us understand where you’re coming from." title="Your role" />
                <Field error={errors.organization?.message} label="School or organisation">
                  <input className={styles.input} placeholder="School, organisation, or independent" {...register("organization")} />
                </Field>
                <Field error={errors.role?.message} label="Role">
                  <select className={styles.input} {...register("role")}>
                    {roles.map((role) => <option key={role} value={role}>{role}</option>)}
                  </select>
                </Field>
              </div>
            )}

            {step === 2 && (
              <div className={styles.stack}>
                <StepTitle text="Select every category that applies. This isn’t an application, just tell us what you’d like to know more about." title="What are you interested in?" />
                <div className={styles.choices}>
                  {interests.map((interest) => {
                    const checked = watchedInterests.includes(interest);
                    return (
                      <label className={`${styles.choice} ${checked ? styles.choiceOn : ""}`} key={interest}>
                        <input type="checkbox" value={interest} {...register("interests")} />
                        {interest}
                      </label>
                    );
                  })}
                </div>
                {errors.interests?.message && <p className={styles.error}>{errors.interests.message}</p>}
                <p className={styles.hint}>{watchedInterests.length} selected</p>
              </div>
            )}

            {step === 3 && (
              <div className={styles.stack}>
                <StepTitle text="Optional, but useful for routing your interest to the right team." title="Almost done" />
                <Field error={errors.deviceCount?.message} label="Number of devices needed">
                  <input className={styles.input} min={1} placeholder="Example: 25" type="number" {...register("deviceCount")} />
                </Field>
                <Field error={errors.notes?.message} label="Additional notes">
                  <textarea className={`${styles.input} ${styles.textarea}`} placeholder="Tell us anything useful about your needs." {...register("notes")} />
                </Field>
                <p className={styles.hint}>
                  This registers your interest only. It doesn’t commit you to a purchase or any specific program. We’ll follow up with the right next step.
                </p>
                {submitError && <p className={styles.submitError} role="alert">{submitError}</p>}
              </div>
            )}

            <div className={styles.nav}>
              <button className={styles.back} disabled={step === 0} onClick={() => setStep((v) => Math.max(v - 1, 0))} type="button">
                Back
              </button>
              {step < 3 ? (
                <button className={styles.next} onClick={nextStep} type="button">
                  Continue <ArrowRight aria-hidden size={16} />
                </button>
              ) : (
                <button className={styles.next} disabled={isSubmitting} type="submit">
                  <Check aria-hidden size={16} /> {isSubmitting ? "Submitting…" : "Submit"}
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

function StepTitle({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h2 className={styles.h2}>{title}</h2>
      <p className={styles.stepText}>{text}</p>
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
