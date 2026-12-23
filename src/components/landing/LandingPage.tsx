"use client";

import { Carousel, Deals as PopularLaptops } from "@/components/home/HomeSections";
import { Support360 } from "@/components/home/SupportSections";
import { CategoryTiles } from "@/components/landing/CategoryTiles";
import { Deals } from "@/components/landing/Deals";
import { Film } from "@/components/landing/Film";
import { Gallery } from "@/components/landing/Gallery";
import { RevlockMap } from "@/components/landing/RevlockMap";
import { SaleCountdown } from "@/components/landing/SaleCountdown";
import { ShareLine } from "@/components/landing/ShareLine";
import { SnowHero } from "@/components/landing/SnowHero";
import { useFreeTabsLeft } from "@/lib/use-free-tabs";
import { useSale } from "@/lib/use-sale";

/**
 * The Christmas landing page. The snow hero, countdown, deals and film come off by themselves when the sale ends
 * (see lib/sale.ts); the everyday hero and Popular laptops take their place, and the rest stays.
 */
export function LandingPage() {
  const { active: sale, christmas } = useSale();
  const tabs = useFreeTabsLeft() !== 0;
  return (
    <main className="rv-main rv-land">
      {sale ? (
        <>
          <SnowHero freeTab={tabs} />
          <SaleCountdown />
          <Deals freeTab={tabs} />
          <Film />
        </>
      ) : (
        <>
          <Carousel christmas={false} sale={false} />
          <PopularLaptops sale={false} />
        </>
      )}
      <CategoryTiles />
      <Support360 />
      <RevlockMap />
      <Gallery snow={christmas} />
      <ShareLine />
    </main>
  );
}
