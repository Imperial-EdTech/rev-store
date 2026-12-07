import type { ApplicationStatus } from "@/lib/statuses";

/**
 * Financing applications received while the site offered financing. New ones
 * are no longer accepted; the records stay readable in the admin dashboard.
 */
export type FinancingApplication = {
  id: string;
  ref: string;
  status: ApplicationStatus;
  applicantType: "individual" | "partner_member" | "government_staff" | "school";
  sponsor: string | null;
  program: string;
  product: { id: string; name: string } | null;
  termMonths: number;
  monthlyAmount: number | null;
  answers: Record<string, unknown>;
  kycConsent: boolean;
  createdAt: string;
  statusChangedAt: string;
  importedFrom: string | null;
  contact: { id: string; name: string; email: string | null; phone: string | null; gender: string | null; state: string | null; lga: string | null; jobTitle: string | null };
  school: string | null;
};

export const APPLICANT_TYPE_LABEL: Record<FinancingApplication["applicantType"], string> = {
  individual: "Individual",
  partner_member: "Partner member",
  government_staff: "Government staff",
  school: "School",
};
