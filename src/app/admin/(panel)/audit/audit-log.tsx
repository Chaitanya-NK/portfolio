"use client";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Badge } from "@/components/kinetic/badge";
import { DataTable, type DataTableColumn } from "@/components/kinetic/data-table";
import { Select } from "@/components/kinetic/select";

type L = {
  id: number; actor: string | null; action: string; entity: string | null;
  entity_id: string | null; meta: { label?: string; changed?: string[]; email?: string; count?: number } | null;
  created_at: string;
};

const verb: Record<string, string> = {
  insert: "created", update: "updated", delete: "deleted", reorder: "reordered",
  login: "signed in", logout: "signed out", login_failed: "failed sign-in", backup: "backed up", restore: "restored",
};
const variant = (a: string) =>
  a === "delete" || a === "login_failed" ? "danger" : a === "insert" ? "success" : "neutral";

export function AuditLog({ logs }: { logs: L[] }) {
  const [entity, setEntity] = useState("all");
  const entities = useMemo(() => [...new Set(logs.map((l) => l.entity).filter(Boolean))].sort() as string[], [logs]);
  const list = useMemo(() => logs.filter((l) => entity === "all" || l.entity === entity), [logs, entity]);
  const detail = (l: L) =>
    l.meta?.label || l.meta?.email || (l.action === "reorder" ? `${l.meta?.count ?? ""} items` : "");
  const columns: DataTableColumn<L>[] = [
    { key: "created_at", header: "When", label: "When", sortable: true, width: 180, accessor: (l) => new Date(l.created_at),
      cell: (l) => <span suppressHydrationWarning className="text-neutral-500">{format(new Date(l.created_at), "dd MMM yyyy, HH:mm")}</span> },
    { key: "action", header: "Action", label: "Action", sortable: true, width: 140, accessor: (l) => verb[l.action] ?? l.action,
      cell: (l) => <Badge variant={variant(l.action)}>{verb[l.action] ?? l.action}</Badge> },
    { key: "entity", header: "Area", label: "Area", sortable: true, width: 140, accessor: (l) => l.entity ?? "" },
    { key: "detail", header: "Details", label: "Details", minWidth: 240, accessor: detail,
      cell: (l) => (
        <span className="text-neutral-600">
          {detail(l)}
          {l.meta?.changed?.length ? <span className="text-neutral-400"> · changed {l.meta.changed.join(", ")}</span> : null}
        </span>
      ) },
    { key: "actor", header: "By", label: "By", width: 90, accessor: (l) => (l.actor ? "Admin" : "System") },
  ];
  return (
    <DataTable
      data={list}
      getRowId={(l) => String(l.id)}
      columns={columns}
      searchable
      searchPlaceholder="Search activity…"
      pageSize={25}
      storageKey="admin-audit-table"
      emptyMessage="No activity yet."
      toolbar={
        <Select
          value={entity}
          onValueChange={(v) => v != null && setEntity(String(v))}
          options={[{ value: "all", label: "All areas" }, ...entities.map((e) => ({ value: e, label: e }))]}
          className="w-44"
          size="sm"
          aria-label="Filter by area"
        />
      }
    />
  );
}
