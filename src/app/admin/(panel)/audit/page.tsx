import { AdminHeader } from "@/components/admin/admin-header";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AuditLog } from "./audit-log";

async function Loader() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(300);
  return <AuditLog logs={data ?? []} />;
}

export default function Page() {
  return (
    <div>
      <AdminHeader title="Audit log" description="Everything changed in the admin, plus sign-ins and failed sign-in attempts. Latest 300 entries." />
      <Suspense fallback={<p>Loading…</p>}><Loader /></Suspense>
    </div>
  );
}
