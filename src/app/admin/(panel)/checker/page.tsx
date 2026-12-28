import { AdminHeader } from "@/components/admin/admin-header";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { contentIssues } from "@/lib/health";
import { CheckerView } from "./checker-view";

async function Loader() {
  await connection();
  const supabase = await createClient();
  return <CheckerView issues={await contentIssues(supabase)} />;
}

export default function Page() {
  return (
    <div>
      <AdminHeader title="Content checker" description="Finds missing details, SEO problems and weak spots across your whole site." />
      <Suspense fallback={<p>Loading…</p>}><Loader /></Suspense>
    </div>
  );
}
