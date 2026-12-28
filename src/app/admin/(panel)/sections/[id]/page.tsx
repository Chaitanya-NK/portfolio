import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ItemsManager } from "./items";

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
  const { data: section } = await supabase.from("sections").select("id,title,type").eq("id", id).maybeSingle();
  if (!section || section.type !== "custom") notFound();
  const { data: items } = await supabase.from("section_items").select("id,data,published").eq("section_id", id).order("sort_order");
  return (
    <div>
      <AdminHeader title={section.title} description="Items shown inside this custom section." crumbs={[{ label: "Section builder", href: "/admin/sections" }]} />
      <ItemsManager sid={id} initial={items ?? []} />
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p>Loading…</p>}><Loader params={params} /></Suspense>;
}
