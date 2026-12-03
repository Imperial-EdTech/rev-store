"use client";

import { motion } from "framer-motion";
import { CheckCircle2, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { WHATSAPP_NUMBER } from "@/lib/contact";

/** Confirmation after joining the early-access waitlist. */
const STEPS = [
  "We review what you're interested in.",
  "When it's available, we contact you on WhatsApp or email.",
];

const fadeUp = (delay: number) => ({
  animate: { opacity: 1, y: 0 },
  initial: { opacity: 0, y: 12 },
  transition: { duration: 0.5, delay },
});

function SuccessContent() {
  return (
    <section className="container-x relative z-10 text-center">
      <motion.div
        animate={{ scale: 1, opacity: 1 }}
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-rev-orange"
        initial={{ scale: 0.6, opacity: 0 }}
        transition={{ duration: 0.5, ease: "backOut" }}
      >
        <CheckCircle2 className="h-10 w-10 text-white" />
      </motion.div>

      <motion.h1 className="text-balance mx-auto mt-8 max-w-2xl font-display text-4xl font-extrabold text-white md:text-6xl" {...fadeUp(0.1)}>
        You&apos;re on the list!
      </motion.h1>

      <motion.p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-white/65" {...fadeUp(0.18)}>
        Thanks for registering your interest. We&apos;ll be in touch as soon as what you picked is available, and we&apos;ll only contact you about that.
      </motion.p>

      <motion.div className="mx-auto mt-8 max-w-md rounded-2xl border border-white/12 bg-white/[0.06] px-6 py-5 text-left" {...fadeUp(0.26)}>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-rev-orange">What happens next</p>
        <ul className="mt-4 flex flex-col gap-3">
          {STEPS.map((step, i) => (
            <li className="flex items-start gap-3" key={step}>
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rev-orange/20 text-[11px] font-extrabold text-rev-orange">
                {i + 1}
              </span>
              <span className="text-sm leading-6 text-white/65">{step}</span>
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.div className="mt-9 flex flex-wrap items-center justify-center gap-4" {...fadeUp(0.3)}>
        <Link href="/">
          <Button variant="ghost">Back to RevStore</Button>
        </Link>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Button>
            <MessageCircle className="h-4 w-4" /> Chat with us on WhatsApp
          </Button>
        </a>
      </motion.div>

    </section>
  );
}

export default function SuccessPage() {
  return (
    <>
      <StorefrontHeader />
      <main className="maroon-glow relative flex min-h-screen items-center py-16">
        <div className="noise-overlay" />
        <SuccessContent />
      </main>
      <StorefrontFooter />
    </>
  );
}
