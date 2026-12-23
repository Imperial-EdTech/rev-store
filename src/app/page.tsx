import { PromoVideo } from "@/components/home/PromoVideo";
import { HomeSections } from "@/components/home/HomeSections";
import { LandingPage } from "@/components/landing/LandingPage";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { NEW_LANDING } from "@/lib/landing";

export default function Home() {
  return (
    <div className="rv-page">
      <StorefrontHeader />
      {NEW_LANDING ? <LandingPage /> : <HomeSections />}
      <StorefrontFooter />
      {/* The new landing page has the film in the page itself, so it needs no pop-up. */}
      {!NEW_LANDING && <PromoVideo />}
    </div>
  );
}
