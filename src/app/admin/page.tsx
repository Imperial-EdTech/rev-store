"use client";

import { Award, ClipboardCheck, Gift, GraduationCap, MessageSquare, ShoppingBag, Users, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { ApplicationsView } from "@/components/admin/applications-view";
import { CommunityView } from "@/components/admin/community-view";
import { LeadsView } from "@/components/admin/leads-view";
import { NominationsView } from "@/components/admin/nominations-view";
import { OrdersView } from "@/components/admin/orders-view";
import { SpinView } from "@/components/admin/spin-view";
import { SPIN_OPEN } from "@/lib/spin/config";
import { TechAuditView } from "@/components/tech-audit-view";

const ALL_TABS = [
  { id: "orders", label: "Orders", Icon: ShoppingBag, View: OrdersView },
  { id: "spin", label: "Spin and win", Icon: Gift, View: SpinView },
  { id: "applications", label: "Applications", Icon: GraduationCap, View: ApplicationsView },
  { id: "leads", label: "Leads", Icon: Users, View: LeadsView },
  { id: "tech-audit", label: "Tech Audit", Icon: ClipboardCheck, View: TechAuditView },
  { id: "nominations", label: "Nominations", Icon: Award, View: NominationsView },
  { id: "community", label: "Community", Icon: MessageSquare, View: CommunityView },
] as const satisfies readonly { id: string; label: string; Icon: LucideIcon; View: () => ReactNode }[];
type Tab = (typeof ALL_TABS)[number]["id"];
/** Spin and win has nothing to show until the game is open. */
const TABS = ALL_TABS.filter((t) => t.id !== "spin" || SPIN_OPEN);

const isTab = (v: string): v is Tab => TABS.some((t) => t.id === v);

/**
 * Admin dashboard. Access is enforced on the server: middleware redirects
 * signed-out visitors to /admin/login, and every admin API checks the session.
 */
export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("orders");
  // Tabs already opened stay mounted (hidden), so switching back is instant and keeps filters/search.
  const [opened, setOpened] = useState<Set<Tab>>(() => new Set(["orders"]));

  function select(next: Tab) {
    setTab(next);
    setOpened((s) => (s.has(next) ? s : new Set(s).add(next)));
    window.history.replaceState(null, "", `#${next}`);
  }

  // Open the tab named in the URL (#leads), so a refresh or shared link lands in the same place.
  useEffect(() => {
    const fromHash = window.location.hash.slice(1);
    if (isTab(fromHash) && fromHash !== "orders") select(fromHash);
  }, []);

  return (
    <>
      <AdminHeader />
      <main className="maroon-glow relative min-h-screen pb-16 pt-10">
        <div className="noise-overlay" />
        <div className="container-x relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-rev-orange">Revrica Admin</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-white md:text-5xl">Dashboard</h1>
          <p className="mt-2 text-sm text-white/55">
            Orders, leads, tech audits, teacher nominations, community posts and past financing applications in one place.
          </p>

          <div
            className="-mx-6 mt-7 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
          >
            <div className="inline-flex gap-1 rounded-2xl border border-white/12 bg-white/5 p-1.5">
              {TABS.map(({ id, label, Icon }) => (
                <button
                  aria-controls={`panel-${id}`}
                  aria-selected={tab === id}
                  className={`focus-ring inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
                    tab === id ? "bg-rev-orange text-white shadow-sm" : "text-white/60 hover:bg-white/5 hover:text-white"
                  }`}
                  id={`tab-${id}`}
                  key={id}
                  onClick={() => select(id)}
                  role="tab"
                  type="button"
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            {TABS.map(({ id, View }) =>
              opened.has(id) ? (
                <div aria-labelledby={`tab-${id}`} hidden={tab !== id} id={`panel-${id}`} key={id} role="tabpanel">
                  <View />
                </div>
              ) : null,
            )}
          </div>
        </div>
      </main>
    </>
  );
}
