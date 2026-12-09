import { PromoVideo } from "@/components/home/PromoVideo";
import { HomeSections } from "@/components/home/HomeSections";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";

export default function Home() {
  return (
    <div className="rv-page">
      <StorefrontHeader />
      <HomeSections />
      <StorefrontFooter />
      <PromoVideo />
    </div>
  );
}
