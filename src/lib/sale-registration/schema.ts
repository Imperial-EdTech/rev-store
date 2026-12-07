import { z } from "zod";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { emailAddress, phoneNumber } from "@/lib/validation";

/**
 * Christmas sale registration accepted by POST /api/sale/register. The form
 * validates with this same schema, so it shows the server's exact rules.
 */

export const BUYER_TYPES = [
  { id: "parent", label: "Parent" },
  { id: "teacher", label: "Teacher" },
  { id: "school_owner", label: "School owner" },
  { id: "student", label: "Student" },
  { id: "business", label: "Business" },
] as const;

/** Laptops in the sale; ids match src/lib/catalog.ts. */
export const SALE_LAPTOPS = ["orion", "aelia"] as const;

const buyerIds = BUYER_TYPES.map((b) => b.id) as [(typeof BUYER_TYPES)[number]["id"], ...(typeof BUYER_TYPES)[number]["id"][]];

export const saleRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(160),
  phone: phoneNumber,
  email: emailAddress,
  buyerType: z.enum(buyerIds, { errorMap: () => ({ message: "Select how you're buying" }) }),
  state: z.enum(NIGERIAN_STATES, { errorMap: () => ({ message: "Select your state" }) }),
  laptop: z.enum(SALE_LAPTOPS, { errorMap: () => ({ message: "Choose a laptop" }) }),
  consent: z.literal(true, { errorMap: () => ({ message: "Accept the sale terms to register" }) }),
});

export type SaleRegistration = z.infer<typeof saleRegistrationSchema>;

/** What the server tells the browser after a successful registration. */
export type SaleRegistrationResult = {
  ref: string;
  position: number;
  winsTab: boolean;
  spotsLeft: number;
};
