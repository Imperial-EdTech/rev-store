"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductDetail } from "@/components/product/ProductDetail";
import { PRODUCTS, getCategory, getProduct } from "@/lib/catalog";
import styles from "./product.module.css";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const product = getProduct(params?.id ?? "");

  if (!product) {
    return (
      <div className={styles.page}>
        <StorefrontHeader />
        <div className={styles.notFound}>
          <h1>This product isn’t in the shop</h1>
          <p>It may have been removed or renamed. Everything we currently sell is in the shop.</p>
          <Link className={styles.notFoundLink} href="/products">Browse the shop</Link>
        </div>
      </div>
    );
  }

  const category = getCategory(product.category);
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <div className={styles.page}>
      <StorefrontHeader />
      <ProductDetail product={product} />

      {related.length > 0 && (
        <div className={styles.container} style={{ paddingTop: 0 }}>
          <section aria-labelledby="related-heading" className={styles.related}>
            <div className={styles.relatedHead}>
              <h2 id="related-heading">More {category.label.toLowerCase()}</h2>
              <Link href={`/products?category=${category.id}`}>See all {category.label.toLowerCase()}</Link>
            </div>
            <div className={styles.relatedGrid}>
              {related.map((p) => <ProductCard key={p.id} product={p} view="grid" />)}
            </div>
          </section>
        </div>
      )}

      <StorefrontFooter />
    </div>
  );
}
