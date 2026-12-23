"use client";

import { useMemo, useState } from "react";
import { PRIZES, type SpinClaim, type SpinClaimStatus } from "@/lib/spin/config";
import { SPIN_STATUS } from "@/lib/statuses";
import {
  ContactCell, EmptyState, ErrorState, FilterPill, LoadingState, Panel, StatCard, StatusSelect, Table,
  exportToExcel, formatDate, patchStatus, useAdminList,
} from "./kit";

type Filter = "all" | "to_give" | SpinClaimStatus;
const toGive = (c: SpinClaim) => c.prize === "tab" && c.status === "claimed";
const matches = (c: SpinClaim, f: Filter) => f === "all" || (f === "to_give" ? toGive(c) : c.status === f);

/** Admin → Spin and win: who won what, which Rev Tabs still have to be given, and which prizes were used on an order. */
export function SpinView() {
  const { load, reload, setData } = useAdminList<SpinClaim>("/api/admin/spin", "claims");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const claims = load.state === "ready" ? load.data : [];

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "").replace(/^0/, "");
    return claims.filter(
      (c) =>
        matches(c, filter) &&
        (!q || [c.code, PRIZES[c.prize].name, c.orderRef].join(" ").toLowerCase().includes(q) || (digits.length > 2 && c.phone?.includes(digits))),
    );
  }, [claims, query, filter]);

  async function update(id: string, next: SpinClaimStatus) {
    const body = await patchStatus(`/api/admin/spin/${id}`, next);
    if (!body?.claim) return false;
    setData((list) => list.map((c) => (c.id === id ? (body.claim as SpinClaim) : c)));
    return true;
  }

  if (load.state === "loading") return <LoadingState label="Loading claims…" />;
  if (load.state === "error") return <ErrorState message={load.error} onRetry={reload} />;

  const count = (f: Filter) => claims.filter((c) => matches(c, f)).length;
  const filters: { value: Filter; label: string }[] = [{ value: "all", label: "All" }, { value: "to_give", label: "Rev Tabs to give" }, ...SPIN_STATUS.list];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Prizes claimed" value={claims.length - count("held")} />
        <StatCard label="Rev Tabs to give" sub="Call them, then mark it as given" value={count("to_give")} />
        <StatCard label="Used on an order" sub="Free delivery and 20% off" value={count("used")} />
      </div>
      <Panel
        canExport={shown.length > 0}
        filters={filters.map((f) => (
          <FilterPill active={filter === f.value} key={f.value} onClick={() => setFilter(f.value)}>
            {f.label} <span className="opacity-60">{count(f.value)}</span>
          </FilterPill>
        ))}
        onExport={() =>
          exportToExcel(
            shown.map((c) => ({
              Date: formatDate(c.createdAt), Phone: c.phone ?? "", Prize: PRIZES[c.prize].name,
              Code: c.code, Status: SPIN_STATUS.label(c.status), Order: c.orderRef ?? "",
            })),
            "Spin and win",
            "revstore-spin-and-win",
          )
        }
        onQuery={setQuery}
        onRefresh={reload}
        placeholder="Phone, code, prize, order…"
        query={query}
      >
        {claims.length === 0 ? (
          <EmptyState body="Prizes appear here as soon as someone claims one on the Spin and win page." title="No claims yet" />
        ) : shown.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-body">No claims match this filter.</p>
        ) : (
          <Table headings={["Won", "Phone", "Prize", "Order", "Status"]} minWidth={820}>
            {shown.map((c) => (
              <tr className="border-t border-black/5 align-top hover:bg-black/[0.012]" key={c.id}>
                <td className="px-5 py-4">
                  <p className="font-mono text-[13px] font-bold text-slate-ink">{c.code}</p>
                  <p className="mt-1 text-xs text-slate-body/60">{formatDate(c.createdAt)}</p>
                </td>
                <td className="px-5 py-4">
                  {c.phone ? <ContactCell name="Winner" phone={c.phone} /> : "Not given yet"}
                </td>
                <td className="px-5 py-4 font-bold text-slate-ink">{PRIZES[c.prize].name}</td>
                <td className="px-5 py-4 font-mono text-[13px] text-slate-ink">{c.orderRef ?? "Not yet"}</td>
                <td className="w-[200px] px-5 py-4">
                  <StatusSelect changedAt={c.statusChangedAt} label={`Status for ${c.code}`} onChange={(next) => update(c.id, next)} options={SPIN_STATUS.list} tone={SPIN_STATUS.tone} value={c.status} />
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Panel>
    </div>
  );
}
