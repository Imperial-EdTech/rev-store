import Link from "next/link";
import { RevricaLogo } from "@/components/brand";

/** Header for the admin screens. */
export function AdminHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-maroon-deep">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <RevricaLogo />
        <Link className="text-sm font-bold text-white/60 transition hover:text-white" href="/products">
          View the shop
        </Link>
      </div>
    </header>
  );
}
