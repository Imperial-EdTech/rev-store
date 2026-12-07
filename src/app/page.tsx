import { HomeSections } from "@/components/home/HomeSections";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";

export default function Home() {
  return (
    <div style={{ background: "#F5F3F1", color: "#171313", fontFamily: "'Plus Jakarta Sans','Inter Variable',ui-sans-serif,system-ui" }}>
      <StorefrontHeader />
      <HomeSections />
      <div style={{ marginTop: 48 }}>
        <StorefrontFooter />
      </div>
    </div>
  );
}
