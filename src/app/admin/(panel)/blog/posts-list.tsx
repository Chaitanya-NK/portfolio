"use client";
import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Button } from "@/components/kinetic/button";
import { Badge } from "@/components/kinetic/badge";
import { DataTable, type DataTableColumn } from "@/components/kinetic/data-table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/kinetic/dialog";
import { toast } from "@/components/kinetic/toast";
import { deletePost } from "./actions";

type P = {
  id: string; title: string; slug: string; status: string; publish_at: string | null;
  published_at: string | null; updated_at: string; tags: string[]; reading_minutes: number;
};

const statusOf = (p: P) =>
  p.status === "published" && p.publish_at && new Date(p.publish_at) > new Date() ? "Scheduled" : p.status === "published" ? "Published" : "Draft";

export function PostsList({ initial }: { initial: P[] }) {
  const [posts, setPosts] = useState(initial);
  const [del, setDel] = useState<P | null>(null);
  const columns: DataTableColumn<P>[] = [
    { key: "title", header: "Title", label: "Title", sortable: true, minWidth: 220, lockPin: true,
      cell: (p) => <Link href={`/admin/blog/${p.id}`} className="font-medium hover:underline">{p.title}</Link> },
    { key: "status", header: "Status", label: "Status", sortable: true, width: 120, accessor: statusOf,
      cell: (p) => <Badge variant={statusOf(p) === "Published" ? "solid" : "neutral"}>{statusOf(p)}</Badge> },
    { key: "updated_at", header: "Updated", label: "Updated", sortable: true, width: 170, accessor: (p) => new Date(p.updated_at),
      cell: (p) => <span suppressHydrationWarning className="text-neutral-500">{format(new Date(p.updated_at), "dd MMM yyyy, HH:mm")}</span> },
    { key: "reading_minutes", header: "Read", label: "Reading time", sortable: true, width: 90, align: "right",
      cell: (p) => <span className="text-neutral-500">{p.reading_minutes} min</span> },
    { key: "tags", header: "Tags", label: "Tags", accessor: (p) => p.tags.join(" "), hidden: true,
      cell: (p) => <span className="text-neutral-500">{p.tags.join(", ")}</span> },
    { key: "actions", header: "", label: "Actions", width: 150, align: "right", hideable: false,
      cell: (p) => (
        <div className="flex justify-end gap-1">
          <Link href={`/admin/blog/${p.id}`} className="inline-flex h-8 items-center rounded-[9px] border border-border-strong px-3 text-xs font-medium hover:bg-surface-raised">Edit</Link>
          <Button variant="ghost" size="sm" onClick={() => setDel(p)}>Delete</Button>
        </div>
      ) },
  ];
  return (
    <div className="flex max-w-none flex-col gap-3">
      <div className="flex justify-end">
        <Link href="/admin/blog/new" className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white">+ New post</Link>
      </div>
      <DataTable
        data={posts}
        getRowId={(p) => p.id}
        columns={columns}
        searchable
        searchPlaceholder="Search posts…"
        pageSize={10}
        storageKey="admin-posts-table"
        emptyMessage="No posts yet. Write your first one."
      />
      <Dialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete this post?</DialogTitle></DialogHeader>
          <p className="text-sm text-neutral-600">“{del?.title}” will be removed permanently.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDel(null)} size="sm">Cancel</Button>
            <Button variant="destructive" onClick={async () => {
              const d = del!; setDel(null);
              const r = await deletePost(d.id);
              if (!r.ok) return toast.error(r.error ?? "Failed");
              setPosts((l) => l.filter((x) => x.id !== d.id));
              toast.success("Deleted");
            }} size="sm">Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
