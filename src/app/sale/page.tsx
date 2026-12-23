import type { Metadata } from "next";
import { SaleOffer } from "@/components/sale/SaleOffer";
import { SalePage } from "@/components/sale/SaleRegistration";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { NEW_LANDING } from "@/lib/landing";

export const metadata: Metadata = {
  title: "Christmas Sale",
  description: `20% off Rev Orion and Rev Aelia, and a free Rev Tab for the first 10 to ${NEW_LANDING ? "buy" : "register"}.`,
};

export default function Sale() {
  return (
    <div style={{ background: "#fff", color: "#111113", fontFamily: "'Plus Jakarta Sans','Inter Variable',ui-sans-serif,system-ui" }}>
      <StorefrontHeader />
      {NEW_LANDING ? <SaleOffer /> : <SalePage />}
      <StorefrontFooter />
    </div>
  );
}
