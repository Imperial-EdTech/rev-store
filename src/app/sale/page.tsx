import type { Metadata } from "next";
import { SalePage } from "@/components/sale/SaleRegistration";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";

export const metadata: Metadata = {
  title: "Christmas Sale",
  description: "20% off Rev Orion and Rev Aelia, and a free Rev Tab for the first 10 to register.",
};

export default function Sale() {
  return (
    <div style={{ background: "#fff", color: "#111113", fontFamily: "'Plus Jakarta Sans','Inter Variable',ui-sans-serif,system-ui" }}>
      <StorefrontHeader />
      <SalePage />
      <StorefrontFooter />
    </div>
  );
}
