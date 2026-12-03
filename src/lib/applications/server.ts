import "server-only";
import { dbFailure, getDb, notConfigured, type Result } from "@/lib/db";
import type { ApplicationStatus } from "@/lib/statuses";
import type { FinancingApplication } from "./types";

const APPLICATION_SELECT = `
  id, ref, status, applicant_type, product_id, product_name, requested_term_months, monthly_amount,
  answers, kyc_consent, created_at, status_changed_at,
  contacts ( id, full_name, email, phone, gender, state, lga, job_title ),
  financing_programs ( name ),
  sponsor:organizations!financing_applications_sponsor_organization_id_fkey ( slug, name ),
  school:organizations!financing_applications_school_organization_id_fkey ( name ),
  import_batches ( label )`;

type ApplicationRow = {
  id: string; ref: string; status: ApplicationStatus; applicant_type: FinancingApplication["applicantType"];
  product_id: string | null; product_name: string | null; requested_term_months: number;
  monthly_amount: number | string | null; answers: Record<string, unknown>; kyc_consent: boolean;
  created_at: string; status_changed_at: string;
  contacts: {
    id: string; full_name: string; email: string | null; phone: string | null; gender: string | null;
    state: string | null; lga: string | null; job_title: string | null;
  };
  financing_programs: { name: string };
  sponsor: { slug: string; name: string } | null;
  school: { name: string } | null;
  import_batches: { label: string } | null;
};

function toApplication(r: ApplicationRow): FinancingApplication {
  return {
    id: r.id,
    ref: r.ref,
    status: r.status,
    applicantType: r.applicant_type,
    sponsor: r.sponsor?.name ?? null,
    program: r.financing_programs.name,
    product: r.product_id && r.product_name ? { id: r.product_id, name: r.product_name } : null,
    termMonths: r.requested_term_months,
    monthlyAmount: r.monthly_amount === null ? null : Number(r.monthly_amount),
    answers: r.answers,
    kycConsent: r.kyc_consent,
    createdAt: r.created_at,
    statusChangedAt: r.status_changed_at,
    importedFrom: r.import_batches?.label ?? null,
    contact: {
      id: r.contacts.id, name: r.contacts.full_name, email: r.contacts.email, phone: r.contacts.phone,
      gender: r.contacts.gender, state: r.contacts.state, lga: r.contacts.lga, jobTitle: r.contacts.job_title,
    },
    school: r.school?.name ?? null,
  };
}

/** Every past application, newest first. Admin only. */
export async function listApplications(): Promise<Result<FinancingApplication[]>> {
  const db = getDb();
  if (!db) return notConfigured;
  const { data, error } = await db
    .from("financing_applications")
    .select(APPLICATION_SELECT)
    .order("created_at", { ascending: false })
    .limit(5000);
  if (error) return dbFailure("applications: list", error, "Could not load applications.");
  return { ok: true, value: (data as unknown as ApplicationRow[]).map(toApplication) };
}
