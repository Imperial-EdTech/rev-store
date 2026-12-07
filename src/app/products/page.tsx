import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";

export const metadata: Metadata = {
  title: "Shop laptops, tablets, mini PCs and all-in-ones",
  description: "Rev laptops and tablets, plus mini PCs and all-in-one computers for schools, offices and homes, with local support in Nigeria.",
};

// useSearchParams needs a Suspense boundary so the route can still be prerendered.
export default function ProductsPage() {
  return (
    <div className="rv-page">
      <StorefrontHeader />
      <Suspense fallback={<div style={{ minHeight: 600 }} />}>
        <ShopView />
      </Suspense>
      <StorefrontFooter />
    </div>
  );
}
