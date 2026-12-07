"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  EmptyState, ErrorState, LoadingState, Panel, StatCard, Table, formatDate, useAdminList
} from "@/components/admin/kit";
import { auditSections } from "@/lib/audit-data";
import {
  aggregateProductFrequencies,
  aggregateSectionGaps,
  scoreAudit,
  sectionPriority
} from "@/lib/audit-scoring";
import { roles } from "@/lib/data";
import type { TechAuditRequest } from "@/lib/tech-audits/schema";

// Product categories for colour grouping in the bar chart
const PRODUCT_COLORS: Record<string, string> = {
  "School Management Systems": "bg-maroon",
  "LMS": "bg-maroon",
  "E-Boards": "bg-rev-orange",
  "Tablets / Laptops": "bg-rev-orange",
  "Teacher Laptop Ownership Programme": "bg-amber-500",
  "Rev Micro-Cloud Server": "bg-amber-500",
  "Mobile Device Management (MDM)": "bg-slate-600",
  "STEM / Robotics Labs": "bg-emerald-600",
  "Digital Learning Content": "bg-sky-600",
  "Capacity Development": "bg-purple-600"
};

function productColor(product: string) {
  return PRODUCT_COLORS[product] ?? "bg-stone-500";
}

export function TechAuditView() {
  const { load, reload } = useAdminList<TechAuditRequest>("/api/admin/tech-audit", "requests");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const requests = useMemo(() => (load.state === "ready" ? load.data : []), [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((r) => {
      const matchQ = [r.schoolName, r.contactName, r.email, r.phone]
        .join(" ").toLowerCase().includes(q);
      const matchR = roleFilter === "All" || r.role === roleFilter;
      return matchQ && matchR;
    });
  }, [query, roleFilter, requests]);

  // Aggregate analytics
  const allAnswers = useMemo(() => requests.map((r) => r.answers), [requests]);
  const productFreqs = useMemo(() => aggregateProductFrequencies(allAnswers), [allAnswers]);
  const sectionGapAvgs = useMemo(() => aggregateSectionGaps(allAnswers), [allAnswers]);
  const top10Products = productFreqs.slice(0, 10);

  async function exportExcel() {
    const XLSX = await import("xlsx");

    // Sheet 1: submissions
    const submissionRows = filtered.map((r) => ({
      School: r.schoolName,
      Contact: r.contactName,
      Email: r.email,
      Phone: r.phone,
      Role: r.role,
      "Device Estimate": r.deviceEstimate ?? "",
      "Top Product 1": r.topProducts[0] ?? "",
      "Top Product 2": r.topProducts[1] ?? "",
      "Top Product 3": r.topProducts[2] ?? "",
      Notes: r.notes ?? "",
      Date: new Date(r.createdAt).toLocaleString()
    }));

    // Sheet 2: per-school section gaps
    const gapRows = filtered.map((r) => {
      const score = scoreAudit(r.answers);
      const row: Record<string, string | number> = {
        School: r.schoolName,
        Email: r.email
      };
      for (const gap of score.sectionGaps) {
        row[`${gap.sectionTitle} — Gap Score`] = gap.gapScore;
      }
      return row;
    });

    // Sheet 3: aggregate product frequencies
    const freqRows = productFreqs.map((f) => ({
      Product: f.product,
      "Schools Triggering": f.count,
      "% of Submissions": f.pct
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(submissionRows), "Submissions");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(gapRows), "Section Gaps");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(freqRows), "Product Frequencies");

    const stamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `revrica-tech-audit-${stamp}.xlsx`);
  }

  // ── States ──────────────────────────────────────────────────────────────────

  if (load.state === "loading") return <LoadingState label="Loading tech audit requests…" />;
  if (load.state === "error") return <ErrorState message={load.error} onRetry={reload} />;

  if (requests.length === 0) {
    return (
      <div className="rounded-2xl border border-black/8 bg-white shadow-sm">
        <EmptyState
          body="Once schools complete the assessment at /tech-audit, their responses will appear here."
          title="No tech audit submissions yet"
        />
      </div>
    );
  }

  // ── Dashboard ────────────────────────────────────────────────────────────────

  const gapsByWorst = [...sectionGapAvgs].sort((a, b) => b.avgGapScore - a.avgGapScore);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total submissions" value={requests.length} />
        <StatCard label="Most triggered product" value={top10Products[0]?.product ?? "—"} />
        <StatCard label="Section with most gaps" value={gapsByWorst[0]?.sectionTitle.split(" ")[0] ?? "—"} />
        <StatCard label="Unique products triggered" value={new Set(requests.flatMap((r) => r.topProducts)).size} />
      </div>

      {/* Product frequencies + Section gaps */}
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Most triggered products */}
        <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold text-slate-ink">
            Most Triggered Products
          </h2>
          <p className="mt-1 text-sm text-slate-body/70">
            How many schools' answers point to each product
          </p>
          <div className="mt-5 space-y-3">
            {top10Products.map((f) => (
              <div key={f.product}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium text-slate-ink">{f.product}</span>
                  <span className="text-slate-body/60">{f.count} schools ({f.pct}%)</span>
                </div>
                <div className="h-2.5 rounded-full bg-black/6">
                  <div
                    className={`h-full rounded-full ${productColor(f.product)}`}
                    style={{ width: `${f.pct}%` }}
                  />
                </div>
              </div>
            ))}
            {productFreqs.length > 10 && (
              <p className="text-xs text-slate-body/40 pt-2">
                +{productFreqs.length - 10} more products triggered across submissions
              </p>
            )}
          </div>
        </div>

        {/* Section gap averages */}
        <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold text-slate-ink">Section Gap Averages</h2>
          <p className="mt-1 text-sm text-slate-body/70">
            Average gap score per section across all schools (higher = more gaps)
          </p>
          <div className="mt-5 space-y-4">
            {gapsByWorst.map((s) => {
                const priority = sectionPriority(s.avgGapScore);
                const section = auditSections.find((sec) => sec.id === s.sectionId);
                return (
                  <div key={s.sectionId}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-ink">
                        {section ? `${section.letter}. ` : ""}{s.sectionTitle}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                        style={{ color: priority.color, backgroundColor: `${priority.color}18` }}
                      >
                        {priority.label}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-black/6">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${s.avgGapScore}%`,
                          backgroundColor: priority.color
                        }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-body/40">
                      Avg gap score: {s.avgGapScore}%
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Role breakdown */}
      <div className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold text-slate-ink">Role Breakdown</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {["Teacher", "School Owner", "School Administrator", "Parent", "Education Professional", "Other"].map(
            (name) => {
              const count = requests.filter((r) => r.role === name).length;
              const pct = requests.length ? (count / requests.length) * 100 : 0;
              return (
                <div key={name}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-slate-body">{name}</span>
                    <span className="font-bold text-slate-ink">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-black/6">
                    <div className="h-full rounded-full bg-maroon" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            }
          )}
        </div>
      </div>

      <Panel
        canExport={filtered.length > 0}
        filters={
          <select
            aria-label="Filter by role"
            className="focus-ring h-9 rounded-full border border-black/12 bg-white px-3 text-xs font-bold text-slate-body"
            onChange={(e) => setRoleFilter(e.target.value)}
            value={roleFilter}
          >
            {["All", ...roles].map((r) => <option key={r} value={r}>{r === "All" ? "All roles" : r}</option>)}
          </select>
        }
        onExport={exportExcel}
        onQuery={setQuery}
        onRefresh={reload}
        placeholder="School, contact, email…"
        query={query}
      >
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-body">No submissions match this filter.</p>
        ) : (
          <Table headings={["School", "Contact", "Role", "Top recommendations", "Date", "Report"]} minWidth={980}>
            {filtered.map((item) => (
              <tr className="border-t border-black/5 align-top hover:bg-black/[0.012]" key={item.id}>
                <td className="px-5 py-4 font-bold text-slate-ink">{item.schoolName}</td>
                <td className="px-5 py-4">
                  <p className="font-bold text-slate-ink">{item.contactName}</p>
                  <a className="mt-0.5 block text-xs text-slate-body hover:text-rev-orange" href={`mailto:${item.email}`}>{item.email}</a>
                  {item.phone && <a className="mt-0.5 block text-xs text-slate-body hover:text-rev-orange" href={`tel:${item.phone}`}>{item.phone}</a>}
                </td>
                <td className="px-5 py-4 text-slate-ink">{item.role}</td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(item.topProducts ?? []).slice(0, 3).map((p) => (
                      <span className="inline-block rounded-full bg-rev-orange/10 px-2.5 py-1 text-[11px] font-bold text-rev-orange" key={p}>
                        {p}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4 text-xs text-slate-body">{formatDate(item.createdAt, false)}</td>
                <td className="px-5 py-4">
                  <Link
                    className="inline-flex items-center gap-1.5 rounded-full border border-rev-orange/30 px-3 py-1.5 text-xs font-bold text-rev-orange transition hover:bg-rev-orange hover:text-white"
                    href={`/admin/tech-audit/${item.id}`}
                    target="_blank"
                  >
                    View <ExternalLink className="h-3 w-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Panel>
    </div>
  );
}
