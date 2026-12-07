"use client";

import type { ReactNode } from "react";
import { CheckoutBar } from "@/components/cart/CheckoutBar";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ThemeProvider } from "@/components/theme";
import { CartProvider } from "@/lib/cart/cart-context";
import { NavigationTracker } from "@/lib/navigation";

/** Client-side providers for the whole app. The root layout stays a Server Component. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <CartProvider>
        <NavigationTracker />
        <ScrollReveal />
        {children}
        <CheckoutBar />
      </CartProvider>
    </ThemeProvider>
  );
}
