import { AdminHeader } from "@/components/admin/admin-header";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./profile-form";

async function Loader() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.from("profile").select("*").eq("id", 1).single();
  return <ProfileForm p={data ?? {}} />;
}

export default function ProfilePage() {
  return (
    <div>
      <AdminHeader title="Profile &amp; SEO" />
      <Suspense fallback={<p>Loading…</p>}><Loader /></Suspense>
    </div>
  );
}
