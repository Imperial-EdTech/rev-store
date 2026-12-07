"use client";

import { Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import type { Comment, Post } from "@/lib/revlearn/types";
import { EmptyState, ErrorState, LoadingState, Panel, StatCard, Table, exportToExcel, formatDate, useAdminList } from "./kit";

/** Deletes a post or reply; resolves to true once it's gone. */
async function destroy(url: string): Promise<boolean> {
  try {
    const res = await adminFetch(url, { method: "DELETE" });
    if (res.ok || res.status === 404) return true;
    window.alert((await res.json().catch(() => null))?.error ?? "Could not delete it.");
  } catch {
    window.alert("Could not reach the server.");
  }
  return false;
}

/** A post's replies, loaded when opened. */
function Replies({ postId, onRemoved }: { postId: string; onRemoved: () => void }) {
  const { load, reload, setData } = useAdminList<Comment>(`/api/revlearn/posts/${postId}`, "comments");

  async function remove(c: Comment) {
    if (!window.confirm(`Permanently delete this reply by ${c.authorName}?`)) return;
    if (!(await destroy(`/api/revlearn/comments/${c.id}`))) return;
    setData((list) => list.filter((x) => x.id !== c.id));
    onRemoved();
  }

  if (load.state === "loading") return <p className="mt-2 text-xs text-slate-body">Loading replies…</p>;
  if (load.state === "error") {
    return <button className="mt-2 text-xs font-bold text-rev-orangeDeep underline" onClick={reload} type="button">{load.error} Try again</button>;
  }
  return (
    <ul className="mt-3 space-y-2 border-l-2 border-black/8 pl-3">
      {load.data.map((c) => (
        <li className="flex items-start justify-between gap-3 text-xs" key={c.id}>
          <p className="text-slate-body"><strong className="text-slate-ink">{c.authorName}:</strong> <span className="whitespace-pre-wrap break-words">{c.content}</span></p>
          <button aria-label={`Delete reply by ${c.authorName}`} className="text-slate-body/60 hover:text-red-600" onClick={() => remove(c)} type="button">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Admin → Community: RevLearn posts and replies, for removing spam or abuse. */
export function CommunityView() {
  const { load, reload, setData } = useAdminList<Post>("/api/revlearn/posts", "posts");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const posts = load.state === "ready" ? load.data : [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => !q || [p.content, p.authorName, p.authorSchool].join(" ").toLowerCase().includes(q));
  }, [posts, query]);

  async function remove(p: Post) {
    if (!window.confirm(`Permanently delete this post by ${p.authorName} and its replies? This can't be undone.`)) return;
    if (await destroy(`/api/revlearn/posts/${p.id}`)) setData((list) => list.filter((x) => x.id !== p.id));
  }

  if (load.state === "loading") return <LoadingState label="Loading posts…" />;
  if (load.state === "error") return <ErrorState message={load.error} onRetry={reload} />;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Posts" sub="The newest 100" value={posts.length} />
        <StatCard label="Replies" value={posts.reduce((n, p) => n + (p.commentCount ?? 0), 0)} />
      </div>
      <Panel
        canExport={filtered.length > 0}
        onExport={() => exportToExcel(filtered.map((p) => ({
          Date: formatDate(p.createdAt), Author: p.authorName, School: p.authorSchool ?? "", Post: p.content,
          Likes: p.likes, Replies: p.commentCount ?? 0,
        })), "Posts", "revlearn-posts")}
        onQuery={setQuery}
        onRefresh={reload}
        placeholder="Author, school, words…"
        query={query}
      >
        {posts.length === 0 ? (
          <EmptyState body="RevLearn community posts appear here." title="No posts yet" />
        ) : filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-body">No posts match this search.</p>
        ) : (
          <Table headings={["Author", "Post", "Actions"]} minWidth={760}>
            {filtered.map((p) => (
              <tr className="border-t border-black/5 align-top" key={p.id}>
                <td className="w-[200px] px-5 py-4">
                  <p className="font-bold text-slate-ink">{p.authorName}</p>
                  {p.authorSchool && <p className="text-xs text-slate-body">{p.authorSchool}</p>}
                  <p className="mt-1 text-xs text-slate-body/60">{formatDate(p.createdAt)}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="whitespace-pre-wrap break-words text-slate-ink">{p.content}</p>
                  {(p.commentCount ?? 0) > 0 && (
                    <button aria-expanded={open === p.id} className="mt-2 text-xs font-bold text-rev-orangeDeep" onClick={() => setOpen(open === p.id ? null : p.id)} type="button">
                      {open === p.id ? "Hide replies" : `Show replies (${p.commentCount})`}
                    </button>
                  )}
                  {open === p.id && (
                    <Replies
                      onRemoved={() => setData((list) => list.map((x) => (x.id === p.id ? { ...x, commentCount: (x.commentCount ?? 1) - 1 } : x)))}
                      postId={p.id}
                    />
                  )}
                </td>
                <td className="w-[110px] px-5 py-4">
                  <button className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600" onClick={() => remove(p)} type="button">
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Panel>
    </div>
  );
}
