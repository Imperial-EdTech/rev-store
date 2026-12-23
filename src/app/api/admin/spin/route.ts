import { requireAdmin } from "@/lib/auth/guard";
import { toResponse } from "@/lib/db";
import { listClaims } from "@/lib/spin/server";

/** GET /api/admin/spin: every Spin and win claim, newest first. Admin only. */
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return toResponse(await listClaims(), (claims) => ({ claims }));
}
