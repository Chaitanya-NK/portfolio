import { AdminHeader } from "@/components/admin/admin-header";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { SignatureBuilder } from "./signature-builder";

async function Loader() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.from("profile").select("full_name,headline,email,phone,avatar_url,resume_url,socials,theme").eq("id", 1).maybeSingle();
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  return <SignatureBuilder p={data ?? {}} site={site.startsWith("https://") ? site : ""} />;
}

export default function Page() {
  return (
    <div>
      <AdminHeader title="Email signature" description="Build a signature from your profile, then paste it into Gmail or Outlook." />
      <Suspense fallback={<p>Loading…</p>}><Loader /></Suspense>
    </div>
  );
}
