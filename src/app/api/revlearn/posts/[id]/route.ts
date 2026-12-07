import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guard";
import { isUuid, toResponse } from "@/lib/db";
import { deleteCommunityItem, getPost } from "@/lib/revlearn/server";

/** GET: one post with its comments. Public. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Post not found." }, { status: 404 });
  return toResponse(await getPost(id), (value) => value);
}

/** DELETE: remove a post and its replies. Admin only. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Post not found." }, { status: 404 });
  return toResponse(await deleteCommunityItem("post", id), () => ({ ok: true }));
}
