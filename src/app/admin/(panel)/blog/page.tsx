import { AdminHeader } from "@/components/admin/admin-header";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PostsList } from "./posts-list";

async function Loader() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase
    .from("posts")
    .select("id,title,slug,status,publish_at,published_at,updated_at,tags,reading_minutes")
    .order("updated_at", { ascending: false });
  return <PostsList initial={data ?? []} />;
}

export default function Page() {
  return (
    <div>
      <AdminHeader title="Blog posts" description="Write, schedule and publish posts for the Blog section." />
      <Suspense fallback={<p>Loading…</p>}><Loader /></Suspense>
    </div>
  );
}
