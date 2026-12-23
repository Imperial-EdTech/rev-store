import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guard";
import { isUuid, readJson, toResponse } from "@/lib/db";
import { setClaimStatus } from "@/lib/spin/server";
import { SPIN_STATUS } from "@/lib/statuses";

const bodySchema = z.object({ status: SPIN_STATUS.schema });

/** PATCH /api/admin/spin/[id] { status }: mark data as sent, or change a claim. Admin only. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Claim not found." }, { status: 404 });
  const parsed = bodySchema.safeParse(await readJson(request));
  if (!parsed.success) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  return toResponse(await setClaimStatus(id, parsed.data.status), (claim) => ({ claim }));
}
