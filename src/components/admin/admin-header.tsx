"use client";

import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { RevricaLogo } from "@/components/brand";
import { signOutAdmin } from "@/lib/admin-fetch";

/**
 * Top bar for every /admin screen. Same maroon bar and logo as the storefront
 * header, without the shop navigation (search, categories, Apply Now) that
 * means nothing here.
 */
export function AdminHeader({ signOut = true }: { signOut?: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[#2e0608]/95 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center gap-3">
        <RevricaLogo />
        <span className="hidden h-6 w-px bg-white/15 sm:block" />
        <span className="hidden rounded-full bg-rev-orange/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-rev-orange sm:inline-block">
          Admin
        </span>

        <div className="ml-auto flex items-center gap-2">
          <Link
            className="focus-ring hidden h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-bold text-white/70 transition hover:border-white/35 hover:text-white sm:inline-flex"
            href="/"
            target="_blank"
          >
            View site <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          {signOut && (
            <button
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-bold text-white/70 transition hover:border-white/35 hover:text-white"
              onClick={signOutAdmin}
              type="button"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
