import { notFound } from "next/navigation";
import { spinMetadata, SpinPage } from "@/components/spin/SpinPage";
import { spinMode } from "@/lib/spin/server";

export const metadata = spinMetadata("/spin");

/** Checked again every few minutes, so the game closes by itself after the last day. */
export const revalidate = 300;

/** The public game. Not found until SPIN_OPEN is true in lib/spin/config.ts. */
export default function Page() {
  const mode = spinMode();
  if (mode === "closed") notFound();
  return <SpinPage mode={mode} />;
}
