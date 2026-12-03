import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guard";
import { isUuid, toResponse } from "@/lib/db";
import { deleteCommunityItem } from "@/lib/revlearn/server";

/** DELETE: remove one reply. Admin only. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Reply not found." }, { status: 404 });
  return toResponse(await deleteCommunityItem("comment", id), () => ({ ok: true }));
}
