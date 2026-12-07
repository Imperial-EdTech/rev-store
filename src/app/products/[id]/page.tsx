"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { ProductDetail } from "@/components/product/ProductDetail";
import { StoreCard } from "@/components/shop/StoreCard";
import { PRODUCTS, getCategory, getProduct } from "@/lib/catalog";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const product = getProduct(params?.id ?? "");

  if (!product) {
    return (
      <div className="rv-page">
        <StorefrontHeader />
        <main className="rv-wrap" style={{ padding: "96px 48px", display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
          <h1 style={{ fontSize: 36 }}>This product isn’t in the shop</h1>
          <p className="rv-muted">It may have been removed or renamed. Everything we currently sell is in the shop.</p>
          <Link className="rv-btn" href="/products">Browse the shop</Link>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  const category = getCategory(product.category);
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <div className="rv-page">
      <StorefrontHeader />
      <ProductDetail product={product} />
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="rv-wrap" style={{ paddingBottom: 80, display: "flex", flexDirection: "column", gap: 28 }}>
          <div className="rv-sec-head">
            <h2 className="rv-h2" id="related-heading">More Rev {category.label.toLowerCase().replace("pcs", "PCs")}</h2>
            <Link className="rv-link" href={`/products?category=${category.id}`}>See all {category.label.toLowerCase()}</Link>
          </div>
          <div className="rv-grid4">
            {related.map((p) => <StoreCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
      <StorefrontFooter />
    </div>
  );
}
