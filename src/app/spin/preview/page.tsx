import { spinMetadata, SpinPage } from "@/components/spin/SpinPage";

export const metadata = { ...spinMetadata("/spin/preview"), robots: { index: false, follow: false } };

/** For the team and management to try. Not linked from the shop or shown in search; it gives and saves nothing. */
export default function Page() {
  return <SpinPage mode="trial" />;
}
